"use client";
import { useState, useEffect } from "react";
import Select from "react-select";
import { DateRange, Range, RangeKeyDict } from "react-date-range";
import "react-date-range/dist/styles.css";
import "react-date-range/dist/theme/default.css";
import OrdersTable from "@/components/OrdersTable";
import { getCookie } from "cookies-next";
import { toast } from "react-toastify";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import PermissionGuard from "@/components/partials/PermissionGuard";

interface Rider {
	id: string;
	full_name: string;
}

export default function Home() {
	const [orders, setOrders] = useState<any[]>([]);
	const [loading, setLoading] = useState(true);
	const [search, setSearch] = useState("");
	const [riders, setRiders] = useState<Rider[]>([]);
	const [riderId, setRiderId] = useState("");
	const [selectRiderId, setSelecteRiderId] = useState("");
	const [startDB, setStartDB] = useState("");
	const [endDB, setEndDB] = useState("");
	const [filterTrigger, setFilterTrigger] = useState(0);
	const [receciveStatus] = useState<string | null>(null);
	const [assignStatus, setAssignStatus] = useState("pending");
	const [deliveryStatus] = useState<string | null>(null);

	const [orderDetails, setOrderDetails] = useState<any[]>([]);
	const [currentPage, setCurrentPage] = useState(1);
	const [rowsPerPage, setRowsPerPage] = useState(10);
	const [totalRows, setTotalRows] = useState(0);
	const [loadingButtons] = useState<{
		[key: string]: boolean;
	}>({});
	const [isSavingRider, setIsSavingRider] = useState(false);
	const [editingOrderDetailsId, setEditingOrderDetailsId] = useState<
		string | null
	>(null);
	const [selectData, setSelectData] = useState<any[]>([]);
	const [selectedOrders, setSelectedOrders] = useState<string[]>([]);
	const [bulkAssignRiderId, setBulkAssignRiderId] = useState("");
	const [showBulkAssignModal, setShowBulkAssignModal] = useState(false);
	const [isBulkAssigning, setIsBulkAssigning] = useState(false);

	const columns = [
		{
			label: "#",
			key: "index",
			tdClassName: "footable-first-visible text-center",
			thClassName: "text-center",
		},
		{ label: "Order Code", key: "code" },
		{ label: "Customer", key: "customer" },
		{ label: "Amount", key: "amount" },
		{ label: "Qty", key: "qty" },
		{
			label: "Delivery Status",
			key: "delivery",
			tdClassName: "text-capitalize",
		},
		{ label: "Payment Method", key: "paymentMethod" },
		{ label: "Payment Status", key: "paymentStatus" },
		{
			label: "Rider Name",
			key: "riderName",
		},
	];

	const router = useRouter();
	const searchParams = useSearchParams();

	const actions = [
		{
			icon: "las la-edit",
			className: "btn btn-sm btn-outline-warning rounded-circle me-2",
			onClick: (id: string, row: any) => {
				handleEditRider(id, row.riderId, row.code);
			},
			title: "Edit",
		},

		{
			icon: "las la-eye",
			className: "btn btn-sm btn-outline-primary rounded-circle me-2",
			onClick: (id: string) => router.push(`/admin/order/view/${id}`),
			title: "View",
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

	const DELIVERY_STATUS_MAP = {
		rider_assigned: "Rider Assigned",
		in_courier: "In Courier",
		// picked_up: "Picked Up",
		// on_the_way: "On The Way",
		delivered: "Delivered",
		cancelled: "Cancelled",
		reassigned: "Reassigned",
	};

	// Fetch riders
	useEffect(() => {
		const fetchRiders = async () => {
			try {
				const res = await fetch(
					`${process.env.NEXT_PUBLIC_API_URL}/orders/riders`,
					{
						method: "GET",
						headers: {
							"Content-Type": "application/json",
							Authorization: `Bearer ${getCookie("token")}`,
						},
					},
				);

				if (!res.ok) throw new Error(`Failed to fetch riders: ${res.status}`);

				const json = await res.json();

				if (json && Array.isArray(json)) {
					setRiders(json);
				} else {
					setRiders([]);
				}
			} catch {
				setRiders([]);
			}
		};

		fetchRiders();
	}, []);

	useEffect(() => {
		const controller = new AbortController();
		setLoading(true);

		const timeoutId = setTimeout(async () => {
			try {
				let apiUrl = `${process.env.NEXT_PUBLIC_API_URL}/orders/delivery`;

				const params = {
					search: search || "",
					page: currentPage.toString(),
					per_page: rowsPerPage.toString(),
					delivery_status: assignStatus || "pending",
					rececive_status: receciveStatus || "",
					rider_id: riderId || "",
					start_date: startDB || "",
					end_date: endDB || "",
					assign_status: "",
				};

				const queryString = Object.entries(params)
					.filter(([_, value]) => value !== "")
					.map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
					.join("&");

				const finalUrl = queryString ? `${apiUrl}?${queryString}` : apiUrl;

				const res = await fetch(finalUrl, {
					method: "GET",
					headers: {
						"Content-Type": "application/json",
						Authorization: `Bearer ${getCookie("token")}`,
					},
					signal: controller.signal,
				});

				if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);

				const json = await res.json();

				setOrderDetails(json.data);

				const transformed = json.data.map((d: any, i: number) => {
					return {
						index: (currentPage - 1) * rowsPerPage + i + 1,
						id: d?.id,
						order_details_id: d?.id,
						code: d?.code,
						customer: d?.customer?.name,
						amount: d?.grand_total,
						qty: d?.order_details?.length,
						delivery:
							DELIVERY_STATUS_MAP[d?.delivery_status] ||
							d?.delivery_status ||
							"N/A",
						paymentMethod: d?.payment_type
							? d.payment_type
									.split("_")
									.map((w: string) => w.charAt(0).toUpperCase() + w.slice(1))
									.join(" ")
							: "",
						paymentStatus:
							d?.payment_status === "unpaid"
								? `<span class="badge badge-inline badge-danger">Un-Paid</span>`
								: `<span class="badge badge-inline badge-success">Paid</span>`,

						riderName: d?.assign_delivery_rider?.rider?.id ? (
							<>
								<Link
									href={`/admin/riders/view/${d.assign_delivery_rider.rider.id}`}>
									<span className='text-blue-600 hover:underline'>
										{d.assign_delivery_rider.rider.full_name}
									</span>
								</Link>
								<br />
								<span>{d.assign_delivery_rider?.rider?.mobile}</span>
							</>
						) : d?.assign_delivery_rider?.rider?.full_name ? (
							<span>{d.assign_delivery_rider.rider.full_name}</span>
						) : (
							"Not Assigned"
						),

						riderId: d?.rider?.id || "",
					};
				});

				setOrders(transformed);
				setTotalRows(json.total || transformed.length);
			} catch (err: any) {
				if (err.name !== "AbortError") {
					toast.error(err?.message || "Failed to fetch orders");
				}
			} finally {
				setLoading(false);
			}
		}, 700);

		return () => {
			clearTimeout(timeoutId);
			controller.abort();
		};
	}, [
		currentPage,
		rowsPerPage,
		endDB,
		startDB,
		filterTrigger,
		searchParams,
		search,
		deliveryStatus,
		receciveStatus,
		riderId,
		assignStatus,
	]);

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

	// Create rider options safely
	const riderOptions = [
		{ value: "", label: "All Riders" },
		...(Array.isArray(riders)
			? riders.map((rider: Rider) => ({
					value: rider.id,
					label: rider.full_name,
				}))
			: []),
	];

	const handleEditRider = (
		id: string,
		_currentRiderId: string,
		_orderCode: string,
	) => {
		const result = (orderDetails ?? [])
			.map((item: any) => (item.id === id ? item : null))
			.filter(Boolean);

		if (result) {
			setSelectData(result);
		}

		setEditingOrderDetailsId(id);
	};

	// Handle save rider
	const handleAdminStatus = async () => {
		if (!selectRiderId) {
			toast.error("Please select a rider");
			return;
		}

		if (!editingOrderDetailsId) {
			toast.error("Order ID not found");
			return;
		}

		setIsSavingRider(true);
		try {
			const res = await fetch(
				`${process.env.NEXT_PUBLIC_API_URL}/assign-delivery-riders`,
				{
					method: "POST",
					headers: {
						"Content-Type": "application/json",
						Authorization: `Bearer ${getCookie("token")}`,
					},
					body: JSON.stringify({
						rider_id: selectRiderId,
						order_id: [editingOrderDetailsId],
					}),
				},
			);

			const data = await res.json();

			if (!res.ok) {
				throw new Error(
					data.error || data.message || `Failed to update rider: ${res.status}`,
				);
			}

			toast.success(data.message || "Rider assigned successfully");

			// Refresh orders data
			setFilterTrigger((prev) => prev + 1);
			setEditingOrderDetailsId(null);
			setSelecteRiderId("");
			setRiderId("");
		} catch (error: any) {
			// Error message show করা
			toast.error(error.message || "Failed to update rider");
		} finally {
			setIsSavingRider(false);
			setRiderId("");
		}
	};

	// Handle bulk assign rider
	const handleBulkAssign = async () => {
		if (!bulkAssignRiderId) {
			toast.error("Please select a rider");
			return;
		}

		if (selectedOrders.length === 0) {
			toast.error("No orders selected");
			return;
		}

		setIsBulkAssigning(true);
		try {
			const res = await fetch(
				`${process.env.NEXT_PUBLIC_API_URL}/assign-delivery-riders`,
				{
					method: "POST",
					headers: {
						"Content-Type": "application/json",
						Authorization: `Bearer ${getCookie("token")}`,
					},
					body: JSON.stringify({
						rider_id: bulkAssignRiderId,
						order_id: selectedOrders,
					}),
				},
			);

			const data = await res.json();

			if (!res.ok) {
				throw new Error(
					data.error || data.message || `Failed to assign rider: ${res.status}`,
				);
			}

			toast.success(data.message || "Riders assigned successfully");

			// Refresh orders data
			setFilterTrigger((prev) => prev + 1);
			setSelectedOrders([]);
			setShowBulkAssignModal(false);
			setBulkAssignRiderId("");
			setRiderId("");
		} catch (error: any) {
			toast.error(error.message || "Failed to assign riders");
		} finally {
			setIsBulkAssigning(false);
			setRiderId("");
		}
	};

	const formatLabel = (value) => {
		const map = {
			rider_assigned: "Rider Assigned",
			pending: "Not Assign",
			// picked_up: "Picked Up",
			// on_the_way: "On the Way",
			delivered: "Delivered",
			cancelled: "Cancelled",
		};

		return map[value] || value;
	};

	return (
	<PermissionGuard permission="view_in_courier_orders">
		<>
			{/* Modal for Editing Rider */}

			{editingOrderDetailsId && (
				<div
					className='modal fade show d-block'
					style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
					tabIndex={-1}>
					<div className='modal-dialog modal-dialog-centered'>
						<div className='modal-content'>
							<div className='modal-header'>
								<h5 className='modal-title'>Assign Rider</h5>
								<button
									type='button'
									className='btn-close'
									onClick={() => {
										setEditingOrderDetailsId(null);
									}}></button>
							</div>
							<div className='modal-body'>
								<div className='mb-3'>
									<p className='form-label'>
										Order Code: {selectData[0]?.code}{" "}
									</p>
									<p className='form-label'>
										Customer Name: {selectData[0]?.customer?.name}{" "}
									</p>

									<p className='form-label'>
										Rider Name:{" "}
										{selectData[0]?.assign_delivery_rider?.rider?.full_name ||
											"Not Assign"}{" "}
									</p>
									<p className='form-label'>
										Order Qty: {selectData[0]?.order_details.length}{" "}
									</p>
								</div>
								<div className='mb-3'>
									<label className='form-label'>Select Rider</label>
									<Select
										options={riderOptions}
										isClearable
										placeholder='Select Rider'
										value={
											riderOptions.find(
												(option) => option.value === selectRiderId,
											) || null
										}
										onChange={(selected) =>
											setSelecteRiderId(selected ? selected.value : "")
										}
										maxMenuHeight={200}
									/>
								</div>
							</div>
							<div className='modal-footer'>
								<button
									type='button'
									className='btn btn-secondary'
									onClick={() => {
										setEditingOrderDetailsId(null);
									}}>
									Cancel
								</button>
								<button
									type='button'
									className='btn btn-primary'
									onClick={handleAdminStatus}
									disabled={isSavingRider}>
									{isSavingRider ? (
										<>
											<span className='spinner-border spinner-border-sm me-2'></span>
											Saving...
										</>
									) : (
										"Save Changes"
									)}
								</button>
							</div>
						</div>
					</div>
				</div>
			)}

			{/* Bulk Assign Modal */}
			{showBulkAssignModal && (
				<div
					className='modal fade show d-block'
					style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
					tabIndex={-1}>
					<div className='modal-dialog modal-dialog-centered'>
						<div className='modal-content'>
							<div className='modal-header'>
								<h5 className='modal-title'>Bulk Assign Rider</h5>
								<button
									type='button'
									className='btn-close'
									onClick={() => {
										setShowBulkAssignModal(false);
										setBulkAssignRiderId("");
									}}></button>
							</div>
							<div className='modal-body'>
								<div className='mb-3'>
									<p className='form-label'>
										Selected Orders: {selectedOrders.length}
									</p>
									<label className='form-label'>Select Rider</label>
									<Select
										options={riderOptions}
										isClearable
										placeholder='Select Rider'
										value={
											riderOptions.find(
												(option) => option.value === bulkAssignRiderId,
											) || null
										}
										onChange={(selected) =>
											setBulkAssignRiderId(selected ? selected.value : "")
										}
										maxMenuHeight={200}
									/>
								</div>
							</div>
							<div className='modal-footer'>
								<button
									type='button'
									className='btn btn-secondary'
									onClick={() => {
										setShowBulkAssignModal(false);
										setBulkAssignRiderId("");
									}}>
									Cancel
								</button>
								<button
									type='button'
									className='btn btn-primary'
									onClick={handleBulkAssign}
									disabled={isBulkAssigning || !bulkAssignRiderId}>
									{isBulkAssigning ? (
										<>
											<span className='spinner-border spinner-border-sm me-2'></span>
											Assigning...
										</>
									) : (
										"Assign Rider"
									)}
								</button>
							</div>
						</div>
					</div>
				</div>
			)}

			<div className='card border-0 shadow-sm rounded-3 mb-3'>
				<div
					className='card-header bg-white py-2 d-flex flex-wrap align-items-center justify-content-between'
					style={{ borderBottom: "1px solid #e9ecef" }}>
					<div className='d-flex align-items-center'>
						<div className='bg-primary bg-opacity-10 p-2 rounded-circle me-2'></div>
						<div>
							<h5 className='mb-0 fw-semibold'>All Pickup Orders</h5>
							<small className='text-muted'>{totalRows} total orders</small>
						</div>
					</div>
				</div>

				<div className='card-body p-0'>
					<div className='p-3'>
						<div className='d-flex flex-column gap-3 mb-3'>
							{/* First Row - Status Filters */}
							<div className='d-flex flex-column flex-md-row gap-3'>
								<div className='flex-fill'>
									<Select
										options={[
											{ value: "rider_assigned", label: "Rider Assigned" },
											{ value: "pending", label: "Not Assign" },
											// { value: "picked_up", label: "Picked Up" },
											// { value: "on_the_way", label: "On the Way" },
											{ value: "delivered", label: "Delivered" },
											{ value: "cancelled", label: "Cancelled" },
										]}
										isClearable
										placeholder='Filter by assigned or not assigned'
										value={
											assignStatus
												? {
														value: assignStatus,
														label: formatLabel(assignStatus),
													}
												: null
										}
										onChange={(selected) =>
											setAssignStatus(selected ? selected.value : null)
										}
									/>
								</div>

								<div className='flex-fill'>
									<Select
										options={riderOptions}
										isClearable
										placeholder='Filter by Rider'
										value={
											riderOptions.find((option) => option.value === riderId) ||
											null
										}
										onChange={(selected) =>
											setRiderId(selected ? selected.value : "")
										}
										maxMenuHeight={200}
									/>
								</div>
							</div>

							{/* Second Row - Date Filter, Search and Filter Button */}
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
										readOnly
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

								{/* Search Input */}
								<div className='flex-fill'>
									<input
										type='text'
										className='form-control'
										placeholder='Search orders...'
										value={search}
										onChange={(e) => setSearch(e.target.value)}
									/>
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

						{/* Bulk Assign Button */}
						{selectedOrders.length > 0 && (
							<div className='d-flex justify-content-end mb-3'>
								<button
									type='button'
									className='btn btn-success'
									onClick={() => setShowBulkAssignModal(true)}>
									Assign Selected Orders to Rider ({selectedOrders.length})
								</button>
							</div>
						)}

						{loading ? (
							<div className='text-center py-4'>
								<div
									className='spinner-border text-primary mb-2'
									role='status'
									style={{ width: "2rem", height: "2rem" }}>
									<span className='visually-hidden'>Loading...</span>
								</div>
								<div className='text-muted small'>Loading your orders...</div>
							</div>
						) : (
							<OrdersTable
								loading={loading}
								loadingButtons={loadingButtons}
								columns={columns}
								data={orders}
								actions={actions}
								currentPage={currentPage}
								rowsPerPage={rowsPerPage}
								totalRows={totalRows}
								onPageChange={setCurrentPage}
								onRowsPerPageChange={setRowsPerPage}
								selectable={true}
								selectedRows={selectedOrders}
								onSelectionChange={setSelectedOrders}
								className='table table-hover'
							/>
						)}
					</div>
				</div>
			</div>
		</>
	</PermissionGuard>	);
}