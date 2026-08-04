"use client";
import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { getCookie } from "cookies-next";
import { toast } from "react-toastify";
import AvatarImage from "@/components/AvatarImage";
import Link from "next/link";
import SelectField from "@/components/SelectField";

interface FormType {
	type: string | null;
	tracking: string | null;
	delivery_status?: string | null;
	payment_status?: string | null;
}

export default function OrderView() {
	const [order, setOrder] = useState<any>(null);
	const [pickupRequest, setPickupRequest] = useState<any>(null);
	const [loading, setLoading] = useState(true);
	const [submitting, setSubmitting] = useState(false);
	const [rider, setRider] = useState<any>(null);
	const [isEditRider, setIsEditRider] = useState(false);
	const [hasPickupRequest, setHasPickupRequest] = useState(false);

	const [editingPickupId, setEditingPickupId] = useState<number | null>(null);
	const [tempRiderAssignments, setTempRiderAssignments] = useState<{ [key: number]: string }>({});

	const params = useParams();
	const router = useRouter();
	const orderId = params.id;
	const [form, setForm] = useState<FormType>({
		type: "",
		tracking: "",
		delivery_status: "",
		payment_status: "",
	});

	const [riderForm, setRiderForm] = useState({
		rider_id: "",
		order_id: Number(orderId),
		rider_assign_id: "",
	});

	const [riderAssignments, setRiderAssignments] = useState<{ [key: number]: string }>({});

	useEffect(() => {
		const fetchOrder = async () => {
			try {
				const res = await fetch(
					`${process.env.NEXT_PUBLIC_API_URL}/orders/${orderId}`,
					{
						method: "GET",
						headers: {
							"Content-Type": "application/json",
							Authorization: `Bearer ${getCookie("token")}`,
						},
					}
				);

				if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
				const json = await res.json();

				setOrder(json?.order)
				setPickupRequest(json?.values)
				setForm((prev) => ({
					...prev,
					payment_status: json.order?.payment_status || "",
					delivery_status: json.order?.delivery_status || "",
					tracking: json.order?.tracking_code || "",
				}));

				const tempPickupRequest = json?.values;
				
				const hasPending = tempPickupRequest?.some(
					(item: any) => item.rider_assign_status === 0 && item.delivery_type === 'pickup'
				);
				console.log(hasPending,tempPickupRequest)
				setHasPickupRequest(!!hasPending);
			} catch (err: any) {
				toast.error("Failed to fetch order details");
				console.error(err);
			} finally {
				setLoading(false);
			}
		};

		if (orderId) {
			fetchOrder();
		}
	}, [orderId, submitting]);

	useEffect(() => {
		const fetchRider = async () => {
			try {
				const res = await fetch(
					`${process.env.NEXT_PUBLIC_API_URL}/riders/all-rider`,
					{
						method: "GET",
						headers: {
							"Content-Type": "application/json",
							Authorization: `Bearer ${getCookie("token")}`,
						},
					}
				);

				if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
				const json = await res.json();
				setRider(json.data);

			} catch (err: any) {
				toast.error("Failed to fetch order details");
				console.error(err);
			} finally {
				setLoading(false);
			}
		};


		fetchRider();

	}, [orderId]);


	const riderOptions = rider?.map((r) => ({
		value: r.id,
		label: `${r.full_name} (${r.warehouse?.title})`,
	}));

	// useEffect(() => {
	// 	const hasPending = pickupRequest?.some(
	// 		(item: any) => item.rider_assign_status === 0 && item.rider_assign_status === 'pickup'
	// 	);

	// 	setHasPickupRequest(!!hasPending);
	// }, [pickupRequest]);


	const formatDate = (timestamp: number, isTimestamp = true) => {
		if (isTimestamp) {
			return new Date(timestamp * 1000).toLocaleDateString("en-GB", {
				day: "2-digit",
				month: "short",
				year: "numeric",
				hour: "2-digit",
				minute: "2-digit",
			});
		}
		return new Date(timestamp).toLocaleDateString("en-GB", {
			day: "2-digit",
			month: "short",
			year: "numeric",
			hour: "2-digit",
			minute: "2-digit",
		});

	};

	const parseShippingAddress = (addressJson: string) => {
		try {
			return JSON.parse(addressJson);
		} catch {
			return {};
		}
	};

	const formatPaymentType = (paymentType: string) => {
		return paymentType
			.split("_")
			.map((word) => word.charAt(0).toUpperCase() + word.slice(1))
			.join(" ");
	};

	const getStatusBadge = (status: string, type: "payment" | "delivery") => {
		if (type === "payment") {
			return status === "paid"
				? "badge badge-success"
				: "badge badge-danger";
		} else {
			const statusColors: { [key: string]: string } = {
				pending: "badge badge-warning",
				return: "badge badge-info",
				processing: "badge badge-primary",
				in_courier: "badge badge-secondary",
				delivered: "badge badge-success",
				cancelled: "badge badge-danger",
			};

			return statusColors[status] || "badge badge-secondary";
		}
	};

	const handleRiderChange = (pickupId: number, selectedOption: any) => {
		setRiderAssignments(prev => ({
			...prev,
			[pickupId]: selectedOption ? selectedOption.value : null
		}));
	};

	const handleMultipleRiderSubmit = async (e: React.FormEvent) => {
		e.preventDefault();

		// Filter only pickup requests with delivery_type
		const validPickupRequests = pickupRequest?.filter(
			(value: any) => value?.delivery_type
		) || [];

		if (validPickupRequests.length === 0) {
			toast.error("No valid pickup requests found");
			return;
		}

		// Check if all required fields are filled
		const missingAssignments = [];
		const assignmentsToSubmit = [];

		validPickupRequests.forEach((pickup: any) => {
			const riderId = riderAssignments[pickup.id];

			if (!riderId) {
				missingAssignments.push(`Pickup ID: ${pickup.id} - ${pickup.user_warehouse?.title || "Unknown"}`);
			} else {
				assignmentsToSubmit.push({
					pickup_request_id: pickup.id,
					rider_id: riderId,
					order_id: Number(orderId),
					seller_id: pickup.seller?.id,
					// warehouse_id: pickup.user_warehouse?.id,
				});
			}
		});

		// If any assignment is missing
		if (missingAssignments.length > 0) {
			toast.error(`Please select rider for all pickup requests`);
			return;
		}

		setSubmitting(true);

		try {
			// Send all assignments in one API call
			const res = await fetch(
				`${process.env.NEXT_PUBLIC_API_URL}/rider-assigns/bulk`,
				{
					method: "POST",
					headers: {
						"Content-Type": "application/json",
						Authorization: `Bearer ${getCookie("token")}`,
					},
					body: JSON.stringify({
						assignments: assignmentsToSubmit
					}),
				}
			);

			const data = await res.json();

			if (!res.ok) {
				throw new Error(data.error || data.message || "Something went wrong");
			}

			toast.success(`${assignmentsToSubmit.length} rider(s) assigned successfully`);

			// Clear assignments after successful submission
			setRiderAssignments({});

			// Refresh data
			setSubmitting(true);

			setTimeout(() => {
				setSubmitting(false);
			}, 1000);

		} catch (err: any) {
			toast.error(err?.message || "Request failed");
			console.error("Request failed:", err);
		} finally {
			setSubmitting(false);
		}
	};

	const handleRiderSubmit = async (e: React.FormEvent) => {
		e.preventDefault();

		if (!riderForm.rider_id) {
			toast.error("Please select rider");
			return;
		}

		setSubmitting(true);

		try {
			const res = await fetch(
				`${process.env.NEXT_PUBLIC_API_URL}/rider-assigns`,
				{
					method: "POST",
					headers: {
						"Content-Type": "application/json",
						Authorization: `Bearer ${getCookie("token")}`,
					},
					body: JSON.stringify({
						rider_id: riderForm.rider_id,
						order_id: riderForm.order_id,
						rider_assign_id: riderForm.rider_assign_id,
					}),
				}
			);

			const data = await res.json();

			if (!res.ok) {
				throw new Error(data.error || data.message || "Something went wrong");
			}

			toast.success(data.message || "Rider assigned successfully");

			setIsEditRider(false);

		} catch (err: any) {
			toast.error(err?.message || "Request failed");
			console.error("Request failed:", err);
		} finally {
			setSubmitting(false);
		}
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setSubmitting(true);
		const formData = new FormData();
		formData.append("type", form.type ?? "");
		formData.append("tracking", form.tracking ?? "");
		formData.append("delivery_status", form.delivery_status ?? "");
		formData.append("payment_status", form.payment_status ?? "");

		try {
			const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/orders/${orderId}`, {
				method: "PUT",
				body: formData,
				headers: {
					Authorization: `Bearer ${getCookie("token")}`,
				},
			});

			const data = await res.json();
			if (!res.ok) {
				// res.ok is true for 200–299
				throw new Error(`${data.message}`);
			}
			if (res.status === 200 || res.status === 201) {
				setSubmitting(false);
				toast.success(data.message);
			}
		} catch (err) {
			toast.error(err.message);
			console.error("Request failed:", err.message);
		}
		finally {
			setSubmitting(false);
		}
	};

	if (loading) {
		return (
			<div className='text-center py-5'>
				<div
					className='spinner-border text-primary mb-2'
					role='status'
					style={{ width: "2rem", height: "2rem" }}>
					<span className='visually-hidden'>Loading...</span>
				</div>
				<div className='text-muted small'>Loading order details...</div>
			</div>
		);
	}

	if (!order) {
		return (
			<div className='text-center py-5'>
				<h5 className='text-muted'>Order not found</h5>
			</div>
		);
	}

	const handleChange = (
		e: React.ChangeEvent<
			HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
		>,
	) => {
		const { name, value } = e.target as HTMLInputElement;
		setForm({ ...form, [name]: value });
	};

	const shippingAddress = parseShippingAddress(order.shipping_address);

	





	const handleEditClick = (pickupId: number) => {
		// Current rider assignment কে temporary assignments এ সেট করুন
		const currentRider = riderAssignments[pickupId];
		setTempRiderAssignments(prev => ({
			...prev,
			[pickupId]: currentRider || ''
		}));
		setEditingPickupId(pickupId);
	};

	// Cancel এডিট ফাংশন
	const handleCancelEdit = (pickupId: number) => {
		setEditingPickupId(null);
		setTempRiderAssignments(prev => {
			const newState = { ...prev };
			delete newState[pickupId];
			return newState;
		});
	};

	// Temporary assignment পরিবর্তনের ফাংশন
	const handleTempRiderChange = (pickupId: number, selectedOption: any) => {
		setTempRiderAssignments(prev => ({
			...prev,
			[pickupId]: selectedOption ? selectedOption.value : null
		}));
	};

	// Save এডিট ফাংশন
	const handleSaveEdit = async (pickupId: number) => {
		const selectedRiderId = tempRiderAssignments[pickupId];

		if (!selectedRiderId) {
			toast.error("Please select a rider");
			return;
		}

		setSubmitting(true);

		try {
			// Get the pickup request data
			const pickupData = pickupRequest?.find((p: any) => p.id === pickupId);

			if (!pickupData) {
				throw new Error("Pickup request not found");
			}

			const res = await fetch(
				`${process.env.NEXT_PUBLIC_API_URL}/rider-assigns/update`,
				{
					method: "POST",
					headers: {
						"Content-Type": "application/json",
						Authorization: `Bearer ${getCookie("token")}`,
					},
					body: JSON.stringify({
						pickup_request_id: pickupId,
						rider_id: selectedRiderId,
						order_id: Number(orderId),
						seller_id: pickupData?.seller?.id,
					}),
				}
			);

			const data = await res.json();

			if (!res.ok) {
				throw new Error(data.error || data.message || "Something went wrong");
			}

			// Main assignments এ যোগ করুন
			setRiderAssignments(prev => ({
				...prev,
				[pickupId]: selectedRiderId
			}));

			// এডিট মোড বন্ধ করুন এবং temporary assignment ক্লিয়ার করুন
			setEditingPickupId(null);
			setTempRiderAssignments(prev => {
				const newState = { ...prev };
				delete newState[pickupId];
				return newState;
			});

			toast.success(data.message || "Rider updated successfully");

			// Refresh data
			setTimeout(() => {
				setSubmitting(true);
				setTimeout(() => {
					setSubmitting(false);
				}, 1000);
			}, 500);

		} catch (err: any) {
			toast.error(err?.message || "Request failed");
			console.error("Request failed:", err);
		} finally {
			setSubmitting(false);
		}
	};
	return (

		<div className="row">
			<div className="card col-md-8">
				<div className="card-header d-flex align-items-center gap-2">
					<button
						type="button"
						onClick={() => router.back()}
						className="btn btn-sm btn-light"
					>
						← Back
					</button>

					<h1 className="h2 fs-16 mb-0">Order Details</h1>
				</div>
				<div className="card-body">
					<div className="row gutters-5">
						<div className="col text-md-left text-center">
						</div>
					</div>
					<div className="row gutters-5">
						<div className="col text-md-left text-center">
							<address>
								<strong className="text-main">{shippingAddress?.name || ""}</strong><br />
								{shippingAddress?.email || ""}<br />
								{shippingAddress?.phone || ""}<br />
								{shippingAddress?.address || ""}<br />
								{shippingAddress?.postal_code || ""}, {shippingAddress?.city || ""}<br />
								{shippingAddress?.state || ""}, {shippingAddress?.country || ""}
							</address>
						</div>
						<div className="col-md-4 mr-3">
							<table className="ml-auto">
								<tbody>
									<tr>
										<td className="text-main text-bold">Order Code</td>
										<td style={{ whiteSpace: "nowrap" }} className="text-info text-bold text-right">{order.code}</td>
									</tr>
									<tr>
										<td className="text-main text-bold">Order status</td>
										<td className="text-right">
											<span className={`${getStatusBadge(order.delivery_status, 'delivery')} badge-inline text-capitalize`}>
												{formatPaymentType(order.delivery_status)}
											</span>
										</td>
									</tr>
									<tr>
										<td className="text-main text-bold">Order date </td>
										<td className="text-right">{formatDate(order.created_at, false)}</td>
									</tr>
									<tr>
										<td className="text-main text-bold">
											Total amount
										</td>
										<td className="text-right">
											${order.grand_total}
										</td>
									</tr>
									<tr>
										<td className="text-main text-bold" style={{ whiteSpace: "nowrap" }}>Payment method</td>
										<td className="text-right">
											{formatPaymentType(order.payment_type)}
										</td>
									</tr>
									<tr>
										<td className="text-main text-bold">Additional Info</td>
										<td className="text-right">{order.additional_info}</td>
									</tr>
								</tbody>
							</table>
						</div>
					</div>
					<hr className="new-section-sm bord-no" />
					<div className="row">
						<div className="col-lg-12 table-responsive">
							<table className="table-bordered aiz-table invoice-summary table footable footable-1 breakpoint-xl">
								<thead>
									<tr className="bg-trans-dark footable-header">
										<th data-breakpoints="lg" className="min-col footable-first-visible">#</th>
										<th className="text-uppercase">Description</th>
										<th data-breakpoints="lg" className="text-uppercase">DeliveryType</th>
										<th data-breakpoints="lg" className="min-col text-uppercase text-center">QTY</th>
										<th data-breakpoints="lg" className="min-col text-uppercase text-center">Price</th>
										<th data-breakpoints="lg" className="min-col text-uppercase text-right footable-last-visible">Total</th>
									</tr>
								</thead>
								<tbody>
									{order.order_details.map((value: any, index: number) => (
										<tr key={index}>
											<td className="footable-first-visible" style={{ display: "table-cell" }}>{index + 1}</td>
											<td style={{ display: "table-cell" }}>
												<div className="row">
													<Link className="col-3 mr-2" href={`/product-details/${value?.product?.slug}`} target="_blank">
														<AvatarImage
															src={
																value?.product?.thumbnail_img
																	? `${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${value?.product?.thumbnail_img}`
																	: "/assets/img/placeholder.jpg"
															}
															fallbackSrc='/assets/img/placeholder.jpg'
															width={50}
															height={50}
															alt={value?.product?.name}
															className='rounded-full'
														/>
													</Link>
													<strong className="col-8">
														<Link href={`/product-details/${value?.product?.slug}`}
															target="_blank" className="text-muted">
															{value?.product?.name || ""}
															<br />
															<small>
																{value.variation}
															</small>
															<br />
															<small>
																Seller: {value?.seller?.name}
															</small>
														</Link>
													</strong>
												</div>
											</td>
											<td style={{ display: "table-cell" }}>
												{formatPaymentType(value.shipping_type)}
											</td>
											<td className="text-center" style={{ display: "table-cell" }}>
												{value.quantity}
											</td>
											<td className="text-center" style={{ display: "table-cell" }}>
												${value.price}
											</td>
											<td className="text-center footable-last-visible" style={{ display: "table-cell" }}>
												${value.price * value.quantity}
											</td>
										</tr>
									))}

								</tbody>
							</table>
						</div>
					</div>
					<div className="clearfix float-right">
						<table className="table">
							<tbody>
								<tr>
									<td>
										<strong className="text-muted">Sub Total :</strong>
									</td>
									<td className="text-right">
										${order.sub_total}
									</td>
								</tr>
								<tr>
									<td>
										<strong className="text-muted">Tax :</strong>
									</td>
									<td className="text-right">
										${order?.tax || 0.00}
									</td>
								</tr>
								<tr>
									<td>
										<strong className="text-muted">Shipping :</strong>
									</td>
									<td className="text-right">
										${order.shipping_amount}
									</td>
								</tr>
								<tr>
									<td>
										<strong className="text-muted">Coupon :</strong>
									</td>
									<td className="text-right">
										${order?.coupon_discount || 0.00}
									</td>
								</tr>
								<tr>
									<td>
										<strong className="text-muted">Total :</strong>
									</td>
									<td className="text-muted h5 text-right">
										${order.grand_total}
									</td>
								</tr>
							</tbody>
						</table>
					</div>
				</div>

				{/* Multiple Pickup Rider Assignment Section */}
				{pickupRequest?.length > 0 && hasPickupRequest && (
					<div className="row p-3">
						{hasPickupRequest && (
							<strong className="text-center mb-2 border-bottom pb-2">Assign Pickup Riders </strong>

						)}
						<hr className="mt-0 border-top" />
						<form className="form-horizontal" onSubmit={handleMultipleRiderSubmit}>
							{pickupRequest?.map((value: any) =>
								value?.delivery_type === 'pickup' && value?.rider_assign_status == 0 ? (
									<div key={value.id} className="col-md-12 mb-4 p-3 border rounded">
										{/* Warehouse Info */}
										<div className="mb-3">
											<div className="fw-semibold mb-2">
												<strong>Seller:</strong> {value?.seller?.name}
											</div>
											<div className="fw-semibold mb-2">
												<strong>Warehouse Name:</strong>
												<span className="fw-normal ms-1">
													{value?.user_warehouse?.title || "N/A"}
												</span>
											</div>
											<div className="mb-3">
												<span className="fw-semibold mb-1 d-block">Address:</span>
												<div className="mb-1">
													{[
														value?.user_warehouse?.city?.name,
														value?.user_warehouse?.state?.name,
														value?.user_warehouse?.country?.name,
													]
														.filter(Boolean)
														.join(", ")}
												</div>
												<div>{value?.user_warehouse?.address}</div>
											</div>
										</div>

										{/* Rider Select */}
										<div className="mb-3">
											<SelectField
												label="Select Rider"
												name={`rider_id_${value.id}`}
												options={riderOptions}
												value={riderOptions?.find((d: any) =>
													d.value === Number(riderAssignments[value.id])
												) || null}
												onChange={(selectedOption: any) => handleRiderChange(value.id, selectedOption)}
												placeholder="Select a rider"
												isClearable
												required
												labelCol={12}
												inputCol={12}
											/>
										</div>
									</div>
								) : null
							)}

							{pickupRequest?.filter((value: any) => value?.delivery_type)?.length > 0 ? (
								<button
									type="submit"
									className="btn btn-sm btn-primary w-100 rounded"
									disabled={submitting}
								>
									{submitting ? (
										<>
											<span className="spinner-border spinner-border-sm me-1" role="status" aria-hidden="true"></span>
											Assigning...
										</>
									) : (
										<>
											<i className="la la-send me-1"></i> Assign All Riders
										</>
									)}
								</button>
							) : (
								<div className="text-center p-3">
									<em className="text-muted">No pickup requests available for rider assignment</em>
								</div>
							)}
						</form>
					</div>

				)}

				{pickupRequest?.length > 0 && !hasPickupRequest && (
					<div className="row p-3">
						{hasPickupRequest && (
							<strong className="text-center mb-2 border-bottom pb-2">Assigned Pickup Riders</strong>
						)}

						<hr className="mt-0 border-top" />
						<form className="form-horizontal" onSubmit={handleMultipleRiderSubmit}>
							{pickupRequest?.map((value: any) =>
								value?.delivery_type === 'pickup' && value?.rider_id ? (
									<div key={value.id} className="col-md-12 mb-4 p-3 border rounded">
										{/* Warehouse Info */}
										<div className="mb-3">
											<div className="fw-semibold mb-2">
												<strong>Seller:</strong> {value?.seller?.name}
											</div>
											<div className="fw-semibold mb-2">
												<strong>Warehouse Name:</strong>
												<span className="fw-normal ms-1">
													{value?.user_warehouse?.title || "N/A"}
												</span>
											</div>
											<div className="mb-3">
												<span className="fw-semibold mb-1 d-block">Address:</span>
												<div className="mb-1">
													{[
														value?.user_warehouse?.city?.name,
														value?.user_warehouse?.state?.name,
														value?.user_warehouse?.country?.name,
													]
														.filter(Boolean)
														.join(", ")}
												</div>
												<div>{value?.user_warehouse?.address}</div>
											</div>

											{/* Current Rider Info */}
											<div className="fw-semibold mb-2">
												<strong>Current Rider:</strong>
												<span className="fw-normal ms-1">
													{value?.rider?.full_name || "N/A"}
												</span>
											</div>

											<div className="fw-semibold mb-2">
												<strong>Pickup Status:</strong>
												<span className="fw-normal ms-1">
													{value?.pickup_status?.charAt(0).toUpperCase() +
														value.pickup_status.slice(1)
															.replace(/_/g, ' ') || "N/A"}
												</span>
											</div>

											<div className="fw-semibold mb-2">
												<strong>Pickup Qty:</strong>
												<span className="fw-normal ms-1">
													{value?.pickup_qty}
												</span>
											</div>

											{/* Show edit button if not in edit mode */}
											{editingPickupId !== value.id && value.pickup_status === 'rider_assigned' && (
												<div className="mt-3">
													<button
														type="button"
														className="btn btn-sm btn-outline-primary"
														onClick={() => handleEditClick(value.id)}
													>
														<i className="la la-edit me-1"></i> Change Rider
													</button>
												</div>
											)}
										</div>

										{/* Edit Mode - Rider Select Field */}
										{editingPickupId === value.id && (
											<div className="mb-3 border-top pt-3">
												<SelectField
													label="Select New Rider"
													name={`edit_rider_id_${value.id}`}
													options={riderOptions}
													value={riderOptions?.find((d: any) =>
														d.value === Number(tempRiderAssignments[value.id] || value?.rider?.id)
													) || null}
													onChange={(selectedOption: any) => handleTempRiderChange(value.id, selectedOption)}
													placeholder="Select a rider"
													isClearable
													required
													labelCol={12}
													inputCol={12}
												/>

												<div className="d-flex gap-2 mt-3">
													<button
														type="button"
														className="btn btn-sm btn-primary flex-fill"
														onClick={() => handleSaveEdit(value.id)}
													>
														<i className="la la-save me-1"></i> Save
													</button>
													<button
														type="button"
														className="btn btn-sm btn-secondary flex-fill"
														onClick={() => handleCancelEdit(value.id)}
													>
														<i className="la la-times me-1"></i> Cancel
													</button>
												</div>
											</div>
										)}
									</div>
								) : null
							)}

							{/* Submit all assignments button (only show if there are pending assignments) */}
							{Object.keys(riderAssignments).length > 0 && (
								<div className="mt-4 pt-3 border-top">
									<h6 className="text-center mb-3">
										<i className="la la-exclamation-circle text-warning me-2"></i>
										You have {Object.keys(riderAssignments).length} rider change(s) pending
									</h6>
									<button
										type="submit"
										className="btn btn-sm btn-primary w-100 rounded"
										disabled={submitting}
									>
										{submitting ? (
											<>
												<span className="spinner-border spinner-border-sm me-1" role="status" aria-hidden="true"></span>
												Updating...
											</>
										) : (
											<>
												<i className="la la-save me-1"></i> Update All Rider Changes
											</>
										)}
									</button>
								</div>
							)}
						</form>
					</div>
				)}
			</div>

			<div className="col-md-4">
				{order?.delivery_type && (
					<div className="card shadow-sm border-0">
						<div className="card-header bg-light">
							<div className="row">
								<div className="col-12 align-items-center">
									<h6 className="card-title d-flex align-items-center w-100 mb-3">
										<i className="la la-truck text-primary fs-5 me-2"></i>
										<span className="flex-grow-1">Product Delivery Option</span>
									</h6>
								</div>
								<div className="col-12 d-flex align-items-center">
									<span className="fw-semibold me-2">Delivery Type:</span>
									<span className="badge bg-info text-dark px-3 py-2">
										{order?.delivery_type == "pickup" ? "Pickup" : "Self Delivery" || "N/A"}
									</span>
								</div>

								{order?.delivery_type === "pickup" && (
									<div className="col-12">
										<div className="d-flex justify-content-between align-items-start flex-wrap gap-3">
											{/* Warehouse Info */}
											<div>
												<div className="fw-semibold mb-1">
													Warehouse Name:
													<span className="fw-normal ms-1">
														{order?.user_warehouse?.title || "N/A"}
													</span>
												</div>

												<div>
													<span className="fw-semibold mb-1">
														Address:
													</span>
													<div className="">
														{[
															order?.user_warehouse?.city?.name,
															order?.user_warehouse?.state?.name,
															order?.user_warehouse?.country?.name,
														]
															.filter(Boolean)
															.join(", ")}
													</div>

													<div>{order?.user_warehouse?.address}</div>
												</div>
											</div>

											{order?.rider ? (
												<div className="border rounded p-3">
													<h6 className="mb-2">Assigned Rider</h6>
													<p className="mb-1">
														<strong>Name:</strong> {order?.rider?.rider?.full_name}
													</p>
													<p className="mb-1">
														<strong>Phone:</strong> {order?.rider?.rider?.mobile}
													</p>
													<p className="mb-1">
														<strong>Email:</strong> {order?.rider?.rider?.email}
													</p>
													<p className="mb-3">
														<strong>Rider Status:</strong> {order?.rider ? (order?.rider.status)
															.split("_")
															.map((w: any) => w[0].toUpperCase() + w.slice(1))
															.join(" ")
															: ""}
													</p>

													<button
														type="button"
														className="btn btn-sm btn-outline-primary w-100"
														onClick={() => setIsEditRider(true)}
													>
														<i className="la la-edit me-1"></i> Change Rider
													</button>
												</div>
											) : (
												<form className="form-horizontal" onSubmit={handleRiderSubmit}>
													<SelectField
														label="Select Rider"
														name="rider_id"
														options={riderOptions}
														value={
															riderOptions?.find(
																(d) => d.value === Number(riderForm.rider_id)
															) || null
														}
														onChange={(selectedOption) =>
															setRiderForm((prev) => ({
																...prev,
																rider_id: selectedOption ? selectedOption.value : null,
															}))
														}
														placeholder="Nothing Selected"
														isClearable
														required
														labelCol={12}
														inputCol={12}
													/>

													<button
														type="submit"
														className="btn btn-sm btn-primary w-100 rounded"
														disabled={submitting}
													>
														{submitting ? (
															<>
																<span className="spinner-border spinner-border-sm me-1" role="status" aria-hidden="true"></span>
																Assigning...
															</>
														) : (
															<>
																<i className="la la-send me-1"></i> Assign
															</>
														)}
													</button>
												</form>
											)}
										</div>
									</div>
								)}

								{isEditRider && (
									<form className="form-horizontal mt-3" onSubmit={handleRiderSubmit}>
										<SelectField
											label="Change Rider"
											name="rider_id"
											options={riderOptions}
											value={
												riderOptions?.find(
													(d) =>
														d.value ===
														Number(riderForm.rider_id ?? order?.rider?.rider_id)
												) || null
											}
											onChange={(selectedOption) =>
												setRiderForm((prev) => ({
													...prev,
													rider_id: selectedOption ? selectedOption.value : null,
													rider_assign_id: order.rider?.id,
												}))
											}
											placeholder="Select new rider"
											isClearable
											required
											labelCol={12}
											inputCol={12}
										/>

										<div className="d-flex gap-2">
											<button className="btn btn-sm btn-primary w-100" disabled={submitting}>
												{submitting ? 'Updating...' : 'Update'}
											</button>
											<button
												type="button"
												className="btn btn-sm btn-secondary w-100"
												onClick={() => setIsEditRider(false)}
											>
												Cancel
											</button>
										</div>
									</form>
								)}

								{order?.delivery_type === "self_delivery" && (
									<div className="col-12">
										<div className="d-flex justify-content-between align-items-start flex-wrap gap-3">
											{/* Warehouse Info */}
											<div>
												<div className="fw-semibold mb-1">
													Hub Name:
													<span className="fw-normal ms-1">
														{order?.admin_warehouse?.title || "N/A"}
													</span>
												</div>
											</div>
										</div>
									</div>
								)}
							</div>
						</div>
					</div>
				)}

				<form className='form-horizontal' onSubmit={handleSubmit}>
					<div className="card">
						<div className="card-header">
							<h6 className="card-title">
								<i className="la la-bus"></i>
								Courier Traking</h6>
						</div>
						<div className="card-body">
							<div className="form-group">
								<label htmlFor="">Courier Type</label>
								<select
									className='form-control'
									name='type'
									value={form.type}
									onChange={(e) =>
										setForm((prev) => ({
											...prev,
											type: e.target.value,
										}))
									}>
									<option value='' disabled>
										Select Courier
									</option>
								</select>
							</div>
							<div className="form-group">
								<label htmlFor="">Tracking No</label>
								<input type="text" placeholder="Courier Tracking No." className="form-control" name="tracking" value={form.tracking ?? ""} onChange={handleChange} />
							</div>
						</div>
					</div>
					<div className="card">
						<div className="card-header">
							<h6 className="card-title">
								<i className="la la-cab"></i>
								Delivery Status</h6>
						</div>
						<div className="card-body">
							<div className="form-group">
								<label htmlFor="">Status</label>
								<select
									className='form-control'
									name='delivery_status'
									value={form.delivery_status}
									required
									onChange={(e) =>
										setForm((prev) => ({
											...prev,
											delivery_status: e.target.value,
										}))
									}>
									<option value='' disabled>
										Select Delivery Status
									</option>
									<option value='pending'>Pending</option>
									<option value='processing'>Processing</option>
									<option value='cancelled'>Cancel</option>
									<option value='in_courier'>In Courier</option>
									<option value='delivered'>Completed</option>
									<option value='return'>Return</option>
								</select>
							</div>
						</div>
					</div>
					<div className="card">
						<div className="card-header">
							<h6 className="card-title">
								<i className="la la-calendar"></i>
								Payment Status</h6>
						</div>
						<div className="card-body">
							<div className="form-group">
								<label htmlFor="">Status</label>
								<select
									className='form-control'
									name='payment_status'
									value={form.payment_status}
									required
									onChange={(e) =>
										setForm((prev) => ({
											...prev,
											payment_status: e.target.value,
										}))
									}>
									<option value='' disabled>
										Select Payment Status
									</option>
									<option value='unpaid'>Unpaid</option>
									<option value='paid'>Paid</option>
								</select>
							</div>
						</div>
					</div>
					<button className="btn-sm btn-primary w-100 rounded" disabled={submitting}>
						{submitting ? (
							<>
								<span className="spinner-border spinner-border-sm me-1" role="status" aria-hidden="true"></span>
								Submitting...
							</>
						) : (
							<>
								<i className="la la-send"></i> Submit
							</>
						)}
					</button>
				</form>
			</div>
		</div>
	);
}