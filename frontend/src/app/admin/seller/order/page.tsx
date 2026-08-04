"use client";
import { useState, useEffect } from "react";
import { DateRange, Range, RangeKeyDict } from "react-date-range";
import "react-date-range/dist/styles.css";
import "react-date-range/dist/theme/default.css";
import OrdersTable from "@/components/OrdersTable";
import { getCookie } from "cookies-next";
import { toast } from "react-toastify";
import Invoice from "@/components/Invoice";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";
import PermissionGuard from "@/components/partials/PermissionGuard";

export default function Home() {
	const [orders, setOrders] = useState([]);
	const [loading, setLoading] = useState(true);
	const [search, setSearch] = useState("");
	const [startDB, setStartDB] = useState("");
	const [endDB, setEndDB] = useState("");
	const [filterTrigger, setFilterTrigger] = useState(0);
	const [currentPage, setCurrentPage] = useState(1);
	const [rowsPerPage, setRowsPerPage] = useState(10);
	const [totalRows, setTotalRows] = useState(0);
	const columns = [
		{
			label: "#",
			key: "index",
			tdClassName: "footable-first-visible text-center",
			thClassName: "text-center",
		},
		{ label: "Order Code", key: "code" },
		{ label: "Customer", key: "customer" },
		{ label: "Seller", key: "seller" },
		{ label: "Amount", key: "amount" },
		{
			label: "Delivery Status",
			key: "delivery",
			tdClassName: "text-capitalize",
		},
		{ label: "Payment Method", key: "paymentMethod" },
		{ label: "Payment Status", key: "paymentStatus" },
	];
	const router = useRouter();

	const handleDelete = async (id: any) => {
		const result = await Swal.fire({
			title: "Are you sure?",
			text: "This action cannot be undone.",
			icon: "warning",
			showCancelButton: true,
			confirmButtonText: "Yes, delete it!",
			cancelButtonText: "Cancel",
		});

		if (result.isConfirmed) {
			setLoading(true);
			try {
				const res = await fetch(
					`${process.env.NEXT_PUBLIC_API_URL}/orders/${id}`,
					{
						method: "DELETE",
						headers: {
							"Content-Type": "application/json",
							Authorization: `Bearer ${getCookie("token")}`,
						},
					},
				);

				if (!res.ok) throw new Error(`Failed to delete: ${res.status}`);
				const data = await res.json();
				toast.success(data.message);
				setFilterTrigger((prev) => prev + 1);
			} catch {
				setLoading(false);
				toast.error("Something went wrong");
			} finally {
				setLoading(false);
			}
		}
	};

	const actions = [
		{
			icon: "las la-eye",
			className: "btn btn-sm btn-outline-primary rounded-circle me-2",
			onClick: (id: string) => router.push(`/admin/order/view/${id}`),
			title: "View",
		},
		{
			icon: "las la-download",
			className: "btn btn-sm btn-outline-info rounded-circle me-2",
			// onClick: (code: string, title: string) => downloadInvoice(code, "Download Invoice"),
			component: (id: string) => <Invoice id={id} />,
			title: "Download Invoice",
		},
		{
			icon: "las la-trash",
			className: "btn btn-sm btn-outline-danger rounded-circle",
			onClick: (id: string) => handleDelete(id),
			title: "Delete",
		},
	];

	const initialRange: Range[] = [
		{ startDate: undefined, endDate: undefined, key: "selection" },
	];

	const [range, setRange] = useState<Range[]>(initialRange);
	const [open, setOpen] = useState(false);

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

	useEffect(() => {
		const controller = new AbortController();
		setLoading(true);

		const timeoutId = setTimeout(async () => {
			try {
				const res = await fetch(
					`${process.env.NEXT_PUBLIC_API_URL
					}/orders/all-seller/data?search=${encodeURIComponent(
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
					const sellerNames = [
						...new Set(
							(d.order_details || [])
								.map((od: any) => od?.seller?.shop?.name ?? "Inhouse Order")
						),
					];
					const formatType = (paymentType: string) => {
						return paymentType
							.split("_")
							.map((word) => word.charAt(0).toUpperCase() + word.slice(1))
							.join(" ");
					};
					return {
						index: (currentPage - 1) * rowsPerPage + i + 1,
						id: d.id,
						code: d.code,
						customer: d?.customer?.name,
						seller: sellerNames.join(", "),
						amount: d?.grand_total,
						delivery: formatType(d?.delivery_status),
						paymentMethod: d?.payment_type
							? (d?.payment_type)
								.split("_")
								.map((w: any) => w[0].toUpperCase() + w.slice(1))
								.join(" ")
							: "",
						paymentStatus:
							d?.payment_status == "unpaid"
								? `<span class="badge badge-inline badge-danger">Un-Paid</span>`
								: `<span class="badge badge-inline badge-success">Paid</span>`,
					};
				});

				setOrders(transformed);
				setTotalRows(json.total);
			} catch (err: any) {
				if (err.name !== "AbortError") {
					toast.error("Failed to fetch seller requests");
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
	return (
		<PermissionGuard permission="view_seller_orders">

		<div className='card border-0 shadow-sm rounded-3 overflow-hidden mb-3'>
			<div
				className='card-header bg-white py-2 d-flex flex-wrap align-items-center justify-content-between'
				style={{ borderBottom: "1px solid #e9ecef" }}>
				<div className='d-flex align-items-center'>
					<div className='bg-info bg-opacity-10 p-2 rounded-circle me-2'></div>
					<div>
						<h5 className='mb-0 fw-semibold'>All Seller Orders</h5>
						<small className='text-muted'>{totalRows} total orders</small>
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
									placeholder='Type Order code'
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
							<div className='text-muted small'>Loading seller orders...</div>
						</div>
					) : (
						<OrdersTable
							loading={loading}
							columns={columns}
							data={orders}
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
		</PermissionGuard>

	);
}
