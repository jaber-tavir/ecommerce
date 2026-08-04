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
import Swal from "sweetalert2";

export default function Home() {
	const [orders, setOrders] = useState([]);
	const [loading, setLoading] = useState(true);
	const [search, setSearch] = useState("");
	const [startDB, setStartDB] = useState("");
	const [endDB, setEndDB] = useState("");
	const [filterTrigger, setFilterTrigger] = useState(0);
	const [paymentStatus, setPaymentStatus] = useState<string | null>(null);
	const [deliveryStatus, setDeliveryStatus] = useState<string | null>(null);
	const [assignStatus, setAssignStatus] = useState<string | null>(null);

	const [currentPage, setCurrentPage] = useState(1);
	const [rowsPerPage, setRowsPerPage] = useState(10);
	const [totalRows, setTotalRows] = useState(0);
	const [loadingButtons, setLoadingButtons] = useState<{ [key: string]: boolean }>({});

	// Update Modal state
	const [showUpdateModal, setShowUpdateModal] = useState(false);
	const [selectedOrder, setSelectedOrder] = useState<any>(null);
	const [modalQuantity, setModalQuantity] = useState("");
	const [modalStatus, setModalStatus] = useState("received");
	const [modalNotes, setModalNotes] = useState("");

	// Rating Modal state
	const [showRatingModal, setShowRatingModal] = useState(false);
	const [selectedRider, setSelectedRider] = useState<any>(null);
	const [selectedOrderId, setSelectedOrderId] = useState<any>(null);
	const [rating, setRating] = useState(0);
	const [ratingComment, setRatingComment] = useState("");
	const [hoverRating, setHoverRating] = useState(0);

	const columns = [
		{
			label: "#",
			key: "index",
			tdClassName: "footable-first-visible text-center",
			thClassName: "text-center",
		},
		{ label: "Order Code", key: "code" },
		{ label: "Seller", key: "seller" },
		{ label: "Phone", key: "phone" },
		{ label: "Warehouse", key: "warehouse" },
		{ label: "Qty", key: "qty" },
		{ label: "Rider Received Qty", key: "received_qty" },
		{
			label: "Rider Name",
			key: "rider_name"
		},
		{
			label: "Rider Status",
			key: "status",
			tdClassName: "text-center"
		}
	];

	const router = useRouter();
	const searchParams = useSearchParams();

	const handleUpdateClick = (order: any) => {
		setSelectedOrder(order);
		setModalQuantity(order.qty || "");
		setModalStatus("received");
		setModalNotes("");
		setShowUpdateModal(true);
	};

	const handleUpdateModalSubmit = async () => {
		if (!selectedOrder) return;

		try {
			const response = await fetch(
				`${process.env.NEXT_PUBLIC_API_URL}/rider-assigns/${selectedOrder.id}/update-status`,
				{
					method: "PUT",
					headers: {
						"Content-Type": "application/json",
						Authorization: `Bearer ${getCookie("token")}`,
					},
					body: JSON.stringify({
						quantity: parseInt(modalQuantity),
						status: modalStatus,
						notes: modalNotes,
					}),
				}
			);

			if (!response.ok) throw new Error(`HTTP ${response.status}`);

			const result = await response.json();

			toast.success("Order updated successfully!");

			setFilterTrigger(prev => prev + 1);
			setShowUpdateModal(false);
			setSelectedOrder(null);
			setModalQuantity("");
			setModalStatus("received");
			setModalNotes("");

		} catch (error) {
			console.error("Update failed:", error);
			toast.error("Failed to update order");
		}
	};

	// Rating functions
	const handleRateClick = (id: string, row: any) => {
		const orderRow = orders.find(order => order.id === id);
		setSelectedRider(orderRow?.row?.rider?.id);
		setSelectedOrderId(id);
		setRating(row.rating || 0);
		setRatingComment(row.rating_comment || "");
		setShowRatingModal(true);
		// console.log('row is', orderRow?.row?.rider?.id)
	};

	const handleRatingSubmit = async () => {
		if (!selectedRider) return;

		try {
			const response = await fetch(
				`${process.env.NEXT_PUBLIC_API_URL}/rider_ratings`,
				{
					method: "POST",
					headers: {
						"Content-Type": "application/json",
						Authorization: `Bearer ${getCookie("token")}`,
					},
					body: JSON.stringify({
						rider_id: selectedRider,
						order_id: selectedOrderId,
						rating: rating,
						comment: ratingComment,
						rating_from: "seller",
					}),
				}
			);

			const result = await response.json();

			if (!response.ok) {
				toast.error(result.message || result.error || "Something went wrong");
				return;
			}


			toast.success(result.message || "Rating submitted successfully");

			setFilterTrigger(prev => prev + 1);
			setShowRatingModal(false);
			setSelectedRider(null);
			setRating(0);
			setRatingComment("");

		} catch (error) {
			console.error("Rating failed:", error);
			toast.error("Server error. Please try again later.");
		}
	};


	// Render stars for rating
	const renderStars = (ratingValue: number) => {
		const stars = [];
		for (let i = 1; i <= 5; i++) {
			stars.push(
				<i
					key={i}
					className={`las la-star fs-4 ${i <= (hoverRating || ratingValue) ? "text-warning" : "text-muted"}`}
					style={{ cursor: "pointer", transition: "all 0.2s" }}
					onClick={() => setRating(i)}
					onMouseEnter={() => setHoverRating(i)}
					onMouseLeave={() => setHoverRating(0)}
				/>
			);
		}
		return stars;
	};


	const showOrderInfo = (id: string, row: any) => {
		const orderRow = orders.find(order => order.id === id);
		console.log('row is', orderRow?.row.order_id,)
		router.push(`/seller/orders-reviews/view/${orderRow?.row.order_id}`);
	};
	const actions = [
		{
			icon: "las la-star",
			className: "btn btn-sm btn-info rounded-circle me-2",
			onClick: (id: string, row: any) => handleRateClick(id, row),
			title: "Rate Rider",
			condition: (row: any) => row.rider_id,
		},
		{
			icon: "las la-eye",
			className: "btn btn-sm btn-outline-primary rounded-circle",
			onClick: (id: string, row: any) => showOrderInfo(id, row),
			title: "View Details",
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

	const filter_by_delivery_status_option = [
		{ value: "pending", label: "Pending" },
		{ value: "processing", label: "Processing" },
		{ value: "in_courier", label: "In Courier" },
		{ value: "delivered", label: "Delivered" },
		{ value: "cancelled", label: "Cancelled" },
	];

	const deliveryStatusParam = 'pickup';

	useEffect(() => {
		const controller = new AbortController();
		const delayId = setTimeout(() => {
			fetchOrders(controller);
		}, 700);

		return () => {
			clearTimeout(delayId);
			controller.abort();
		};
	}, [
		currentPage,
		rowsPerPage,
		search,
		deliveryStatus,
		paymentStatus,
		assignStatus,
		startDB,
		endDB,
		filterTrigger,
	]);

	const fetchOrders = async (controller: AbortController) => {
		try {
			setLoading(true);

			const apiUrl = `${process.env.NEXT_PUBLIC_API_URL}/rider-assigns/seller/pickup-list`;

			const queryParams = new URLSearchParams({
				search: search,
				page: currentPage.toString(),
				per_page: rowsPerPage.toString(),
				delivery_status: deliveryStatus || "",
				payment_status: paymentStatus || "",
				assign_status: assignStatus || "rider_assigned",
				start_date: startDB,
				end_date: endDB,
			}).toString();

			const res = await fetch(
				`${apiUrl}?${queryParams}`,
				{
					headers: {
						"Content-Type": "application/json",
						Authorization: `Bearer ${getCookie("token")}`,
					},
					signal: controller.signal,
				}
			);

			if (!res.ok) throw new Error(`HTTP ${res.status}`);

			const json = await res.json();

			const transformed = json.data.map((d: any, i: number) => ({
				index: (currentPage - 1) * rowsPerPage + i + 1,
				id: d.id,
				row: d,
				code: d?.order?.code,
				seller: d?.seller?.name,
				phone: d?.seller?.phone,
				warehouse: d?.user_warehouse?.title,
				qty: d?.quantity,
				received_qty: d?.pickup_qty,
				rider_name: d?.rider?.full_name || "N/A",
				rider_id: d?.rider?.id,
				rating: d?.rating,
				rating_comment: d?.rating_comment,
				rider_rating: d?.rider_rating,
				status: d?.pickup_status
					? `<span class="badge badge-success">${d.pickup_status.charAt(0).toUpperCase() + d.pickup_status.slice(1).replace(/_/g, ' ')}</span>`
					: `<span class="badge badge-danger">Not Assigned</span>`,
			}));

			setOrders(transformed);
			setTotalRows(json.total);
		} catch (err: any) {
			if (err.name !== "AbortError") {
				toast.error("Failed to fetch orders");
			}
		} finally {
			setLoading(false);
		}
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

	return (
		<>
			{/* Update Order Modal */}
			{showUpdateModal && (
				<div className="modal fade show" style={{ display: "block", backgroundColor: "rgba(0,0,0,0.5)" }}>
					<div className="modal-dialog modal-dialog-centered">
						<div className="modal-content">
							<div className="modal-header">
								<h5 className="modal-title">Update Order Status</h5>
								<button
									type="button"
									className="btn-close"
									onClick={() => setShowUpdateModal(false)}
								></button>
							</div>
							<div className="modal-body">
								<div className="mb-3">
									<label className="form-label">Order Code: <strong>{selectedOrder?.code}</strong></label>
								</div>
								<div className="mb-3">
									<label className="form-label">Quantity *</label>
									<input
										type="number"
										className="form-control"
										value={modalQuantity}
										onChange={(e) => setModalQuantity(e.target.value)}
										min="1"
										required
									/>
								</div>
								<div className="mb-3">
									<label className="form-label">Status *</label>
									<select
										className="form-select"
										value={modalStatus}
										onChange={(e) => setModalStatus(e.target.value)}
									>
										<option value="received">Received</option>
										<option value="cancel">Cancel</option>
									</select>
								</div>
								<div className="mb-3">
									<label className="form-label">Notes</label>
									<textarea
										className="form-control"
										rows={3}
										value={modalNotes}
										onChange={(e) => setModalNotes(e.target.value)}
										placeholder="Enter any notes..."
									/>
								</div>
							</div>
							<div className="modal-footer">
								<button
									type="button"
									className="btn btn-secondary"
									onClick={() => setShowUpdateModal(false)}
								>
									Cancel
								</button>
								<button
									type="button"
									className="btn btn-primary"
									onClick={handleUpdateModalSubmit}
									disabled={!modalQuantity}
								>
									Update
								</button>
							</div>
						</div>
					</div>
				</div>
			)}

			{/* Rating Modal */}
			{showRatingModal && (
				<div className="modal fade show" style={{ display: "block", backgroundColor: "rgba(0,0,0,0.5)" }}>
					<div className="modal-dialog modal-dialog-centered">
						<div className="modal-content">
							<div className="modal-header">
								<h5 className="modal-title">Rate Rider</h5>
								<button
									type="button"
									className="btn-close"
									onClick={() => setShowRatingModal(false)}
								></button>
							</div>
							<div className="modal-body">

								<div className="mb-4">
									<label className="form-label mb-2">Rating *</label>
									<div
										className="d-flex align-items-center gap-2"
										onMouseLeave={() => setHoverRating(0)}
									>
										{renderStars(rating)}
										<span className="ms-2 text-muted">({rating} out of 5)</span>
									</div>
								</div>
								<div className="mb-3">
									<label className="form-label">Comments</label>
									<textarea
										className="form-control"
										rows={3}
										value={ratingComment}
										onChange={(e) => setRatingComment(e.target.value)}
										placeholder="Share your experience with this rider..."
									/>
								</div>
							</div>
							<div className="modal-footer">
								<button
									type="button"
									className="btn btn-secondary"
									onClick={() => setShowRatingModal(false)}
								>
									Cancel
								</button>
								<button
									type="button"
									className="btn btn-primary"
									onClick={handleRatingSubmit}
									disabled={rating === 0}
								>
									Submit Rating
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
							<h5 className='mb-0 fw-semibold'>Pickup List</h5>
							<small className='text-muted'>{totalRows} total orders</small>
						</div>
					</div>
				</div>

				<div className='card-body p-0'>
					<div className='p-3'>
						<div className='d-flex flex-column gap-3 mb-3'>
							{/* First Row - Status Filters */}
							<div className='d-flex flex-column flex-md-row gap-3'>
								{!deliveryStatusParam && (
									<div className='flex-fill'>
										<Select
											options={filter_by_delivery_status_option}
											isClearable
											placeholder='Filter by Delivery Status'
											value={
												deliveryStatus
													? {
														value: deliveryStatus,
														label:
															deliveryStatus.charAt(0).toUpperCase() +
															deliveryStatus.slice(1),
													}
													: null
											}
											onChange={(selected) =>
												setDeliveryStatus(selected ? selected.value : null)
											}
										/>
									</div>
								)}

								<div className='flex-fill'>
									<Select
										options={[
											{ value: "rider_assigned", label: "Rider Assigned" },
											{ value: "received", label: "Received" },
											{ value: "cancel", label: "Cancel" },
										]}
										isClearable
										placeholder='Filter by Assignment Status'
										value={
											assignStatus
												? {
													value: assignStatus,
													label: assignStatus === "rider_assigned"
														? "Rider Assigned"
														: assignStatus.charAt(0).toUpperCase() + assignStatus.slice(1),
												}
												: null
										}
										onChange={(selected) =>
											setAssignStatus(selected ? selected.value : null)
										}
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
										className='form-control ps-5 border rounded-pill bg-light'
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
								className='table table-hover'
							/>
						)}
					</div>
				</div>
			</div>
		</>
	);
}