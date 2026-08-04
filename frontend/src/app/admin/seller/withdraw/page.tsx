"use client";
import { useState, useEffect } from "react";
import { DateRange, Range, RangeKeyDict } from "react-date-range";
import "react-date-range/dist/styles.css";
import "react-date-range/dist/theme/default.css";
import OrdersTable from "@/components/OrdersTable";
import { getCookie } from "cookies-next";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
import PermissionGuard from "@/components/partials/PermissionGuard";
export default function Home() {
	const router = useRouter();
	const [withdraws, setWithdraws] = useState([]);
	const [loading, setLoading] = useState(true);
	const [search, setSearch] = useState("");
	const [startDB, setStartDB] = useState("");
	const [endDB, setEndDB] = useState("");
	const [filterTrigger, setFilterTrigger] = useState(0);
	const [currentPage, setCurrentPage] = useState(1);
	const [rowsPerPage, setRowsPerPage] = useState(10);
	const [totalRows, setTotalRows] = useState(0);
	const initialRange: Range[] = [
		{ startDate: undefined, endDate: undefined, key: "selection" },
	];
	const [range, setRange] = useState<Range[]>(initialRange);
	const [open, setOpen] = useState(false);
	const [modelOpen, setModelOpen] = useState(false);
	const [withdraw, setWithdraw] = useState(0);
	const [account, setAccount] = useState(null);
	const [withdrawDetails, setWithdrawDetails] = useState(null);
	const [note, setNote] = useState("");

	const formatDate = (date: Date | null) =>
		date
			? date.toLocaleDateString("en-GB", {
				day: "2-digit",
				month: "short",
				year: "numeric",
			})
			: "";

	const handleReset = () => {
		setRange([{ startDate: undefined, endDate: undefined, key: "selection" }]);
		setOpen(false);
	};

	const filterButton = () => {
		if (
			range?.[0]?.startDate?.toDateString() &&
			range?.[0]?.endDate?.toDateString()
		) {
			const s = range[0].startDate;
			const e = range[0].endDate;

			const mysqlStartDate = `${s.getFullYear()}-${String(
				s.getMonth() + 1,
			).padStart(2, "0")}-${String(s.getDate()).padStart(2, "0")} 00:00:00`;
			const mysqlEndDate = `${e.getFullYear()}-${String(
				e.getMonth() + 1,
			).padStart(2, "0")}-${String(e.getDate()).padStart(2, "0")} 23:59:59`;

			setStartDB(mysqlStartDate);
			setEndDB(mysqlEndDate);
		} else {
			setStartDB("");
			setEndDB("");
		}
		setCurrentPage(1);
		setFilterTrigger((prev) => prev + 1);
	};

	const columns = [
		{
			label: "#",
			key: "index",
			tdClassName: "footable-first-visible text-center",
			thClassName: "text-center",
		},
		{ label: "Seller", key: "seller" },
		{ label: "Request Date", key: "request_date" },
		{ label: "Amount", key: "amount" },
		{ label: "Status", key: "status" },
	];

	const actions = [
		{
			icon: "las la-money-bill",
			className: "btn btn-sm btn-outline-warning rounded-circle me-2",
			onClick: (id) => loadWithdraw(id),
			title: "Payment",
		},
		{
			icon: "las la-eye",
			className: "btn btn-sm btn-outline-info rounded-circle me-2",
			onClick: (id) =>  router.push(`/admin/seller/withdraw/history/${id}`),
			title: "View",
		},
		// {
		// 	icon: "las la-trash",
		// 	className: "btn btn-sm btn-outline-danger rounded-circle",
		// 	onClick: (id) => handleDelete(id),
		// 	title: "Delete",
		// },
	];

	const loadWithdraw = async (id) => {
		try {
			const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/seller-withdraw/${id}`, {
				method: "GET",
				headers: {
					Authorization: `Bearer ${getCookie("token")}`,
				},
			});
			const data = await res.json();
			if (!res.ok) throw new Error(data.message || "Something went wrong");
			setAccount(data?.bank_details || null);
			setWithdrawDetails(data?.data || null);
			setModelOpen(true);
			setWithdraw(id);
		} catch (err) {
			setModelOpen(false);
			toast.error(err.message || "Something went wrong");
		}

	};

	const handleSubmit = async (e) => {
		e.preventDefault();
		setLoading(true);
		try {
			const formData = new FormData();
			// Example: append fields if needed
			formData.append("id", withdraw.toString());
			formData.append("txn_code", note);
			formData.append("payment_details", JSON.stringify(account));
			const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/seller-withdraw/payment`, {
				method: "POST",
				body: formData,
				headers: {
					Authorization: `Bearer ${getCookie("token")}`,
				},
			});
			const data = await res.json();
			if (!res.ok) throw new Error(data.message || "Something went wrong");
			toast.success(data?.message || "Success");
			setModelOpen(false);
			setFilterTrigger((prev) => prev + 1);
		} catch (err) {
			setModelOpen(false);
			toast.error(err.message || "Something went wrong");
		}
		finally {
			setLoading(false);
		}
	}


	useEffect(() => {
		const controller = new AbortController();
		setLoading(true);

		const timeoutId = setTimeout(async () => {
			try {
				const res = await fetch(
					`${process.env.NEXT_PUBLIC_API_URL
					}/seller-withdraw?search=${encodeURIComponent(
						search,
					)}&page=${currentPage}&per_page=${rowsPerPage}&start_date=${startDB}&end_date=${endDB}`,
					{
						method: "GET",
						headers: {
							"Content-Type": "application/json",
							Authorization: `Bearer ${getCookie("token")}`,
						},
						signal: controller.signal,
					},
				);

				if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);

				const json = await res.json();

				const transformed = json.data.map((d: any, i: number) => {
					const date = new Date(d.created_at);
					const formattedDate = date.toLocaleDateString("en-GB");

					return {
						index: (currentPage - 1) * rowsPerPage + i + 1,
						id: d.id,
						seller: d?.user?.name || "Unknown Seller",
						request_date: formattedDate,
						amount: `${d.amount}`,
						status: `<span class="badge badge-inline badge-danger">Pending</span>`,
					};
				});

				setWithdraws(transformed);
				setTotalRows(json.total);
			} catch (err: any) {
				if (err.name !== "AbortError") {
					toast.error("Failed to fetch withdraw requests");
				}
			} finally {
				setLoading(false);
			}
		}, 300);

		return () => {
			clearTimeout(timeoutId);
			controller.abort();
		};
	}, [currentPage, rowsPerPage, endDB, startDB, filterTrigger]);

	return (
		<PermissionGuard permission="withdraw_pending_list">
			<div className='card border-0 shadow-sm rounded-3 overflow-hidden mb-3'>
				<div
					className='card-header bg-white py-2 d-flex flex-wrap align-items-center justify-content-between'
					style={{ borderBottom: "1px solid #e9ecef" }}>
					<div className='d-flex align-items-center'>
						<div className='bg-warning bg-opacity-10 p-2 rounded-circle me-2'></div>
						<div>
							<h5 className='mb-0 fw-semibold'>All Seller Withdraws</h5>
							<small className='text-muted'>{totalRows} total withdraws</small>
						</div>
					</div>
				</div>

				<div className='card-body p-0'>
					<div className='p-3'>
						<div className='d-flex flex-column gap-3 mb-3'>
							<div className='d-flex flex-column flex-md-row gap-3'>
								<div className='flex-fill position-relative'>
									<input
										type='text'
										className='aiz-date-range form-control'
										placeholder='Filter by date'
										onClick={() => setOpen(!open)}
										value={
											range[0].startDate && range[0].endDate
												? `${formatDate(range[0].startDate)} - ${formatDate(
													range[0].endDate,
												)}`
												: ""
										}
										style={{ width: "100%", padding: "8px", cursor: "pointer" }}
									/>
									{open && (
										<div style={{ position: "absolute", zIndex: 10 }}>
											<DateRange
												editableDateInputs={true}
												moveRangeOnFirstSelection={false}
												ranges={range}
												maxDate={new Date()}
												onChange={(ranges: RangeKeyDict) => {
													setRange([ranges.selection]);
												}}
											/>
											<div className='d-flex justify-content-end bg-white pb-1'>
												<button
													type='button'
													className='btn-sm btn-info me-1'
													onClick={() => setOpen(false)}>
													Close
												</button>
												<button
													type='button'
													className='btn-sm btn-danger me-1'
													onClick={handleReset}>
													Reset
												</button>
											</div>
										</div>
									)}
								</div>
								<div className='flex-fill position-relative'>
									<i className='las la-search position-absolute top-50 start-0 translate-middle-y ms-3 text-muted fs-5'></i>
									<input
										type='text'
										className='form-control ps-5 border-lg'
										value={search}
										onChange={(e) => setSearch(e.target.value)}
										placeholder='Search withdraws'
									/>
									{search && (
										<button
											className='btn btn-sm position-absolute top-50 end-0 translate-middle-y me-3 p-1 rounded-circle bg-white text-muted'
											type='button'
											onClick={() => setSearch("")}>
											<i className='las la-times'></i>
										</button>
									)}
								</div>
								<div className='flex-shrink-0'>
									<button
										type='button'
										onClick={filterButton}
										className='btn btn-primary w-100 w-md-auto px-4'>
										Filter
									</button>
								</div>
							</div>
						</div>

						{loading ? (
							<div className='text-center py-4'>
								<div
									className='spinner-border text-primary mb-2'
									role='status'
									style={{ width: "2rem", height: "2rem" }}>
									<span className='visually-hidden'>Loading...</span>
								</div>
								<div className='text-muted small'>Loading withdraws...</div>
							</div>
						) : (
							<OrdersTable
								loading={loading}
								columns={columns}
								data={withdraws}
								actions={actions}
								currentPage={currentPage}
								rowsPerPage={rowsPerPage}
								totalRows={totalRows}
								onPageChange={setCurrentPage}
								onRowsPerPageChange={setRowsPerPage}
								className='table table-hover'
							/>
						)}
					</div>
				</div>
			</div>

			{modelOpen && (
				<div className="overlay" style={{ zIndex: "999", width: "100vw", height: "100vh" }}>
					<div className="modal d-block" id="request_modal" role="dialog">
						<div className="modal-dialog modal-dialog-centered" role="document">
							<form onSubmit={handleSubmit}>
								<div className="modal-content">
									<div className="modal-header">
										<h5 className="modal-title h6">Pay to seller</h5>
										<button type="button" className="close" onClick={() => setModelOpen(false)} data-dismiss="modal">
										</button>
									</div>
									<div className="modal-body">
										<table className="table table-striped table-bordered">
											<tbody>
												<tr>
													<td>Due to seller</td>
													<td>{withdrawDetails?.amount || 0}</td>
												</tr>
												<tr>
												</tr>
												{withdrawDetails ? (
													<>
														<tr>
															<td>Bank Name</td>
															<td>{account?.bank_name}</td>
														</tr>
														<tr>
															<td>Bank Account Name</td>
															<td>{account?.account_holder_name}</td>
														</tr>
														<tr>
															<td>Bank Account Number</td>
															<td>{account?.account_no}</td>
														</tr>
														<tr>
															<td>Bank Routing Number</td>
															<td>{account?.routing_no}</td>
														</tr>
													</>
												) : (
													<tr>
														<td colSpan={2}>  ⚠️ We couldn’t locate your bank account information. </td>

													</tr>
												)}

											</tbody>
										</table>
										<div className="form-group row">
											<label className="col-sm-3 col-from-label">Requested Amount</label>
											<div className="col-sm-9">
												<input type="text" readOnly name="amount" id="amount" value={withdrawDetails?.amount || 0}
													className="form-control" />
											</div>
										</div>

										{/* <div className="form-group row">
											<label className="col-sm-3 col-from-label">Payment method</label>
											<div className="col-sm-9">
												<select name="payment_option" id="payment_option" className="form-control demo-select2-placeholder"
													required>
													<option value="">Select Payment Method</option>
													<option value="cash">Cash</option>
													<option value="bank_payment">Bank Payment</option>
												</select>
											</div>
										</div> */}

										<div className="form-group row" id="txn_div">
											<label className="col-md-3 col-from-label">Txn Code</label>
											<div className="col-md-9">
												<input type="text" name="txn_code" id="txn_code" value={note} onChange={(e) => setNote(e.target.value)} className="form-control" />
											</div>
										</div>

									</div>
									<div className="modal-footer">
										{withdrawDetails && withdrawDetails?.amount > 0 && (
											<button type="submit" className="btn btn-primary">
												{loading ? (
													<>
														<span className='spinner-border spinner-border-sm me-2'></span>
														Processing...
													</>
												) : (
													<>
														Pay
													</>
												)}
											</button>
										)}

										<button type="button" className="btn btn-light" onClick={() => setModelOpen(false)}>Cancel</button>
									</div>
								</div>
							</form>
						</div>
					</div>
				</div>
			)}
		</PermissionGuard>
	);
}
