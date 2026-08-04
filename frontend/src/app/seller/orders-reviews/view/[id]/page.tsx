"use client";
import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { getCookie } from "cookies-next";
import { toast } from "react-toastify";
import AvatarImage from "@/components/AvatarImage";
import SelectField from "@/components/SelectField";
import Link from "next/link";

interface FormType {
    type: string | null;
    tracking: string | null;
    delivery_status?: string | null;
    payment_status?: string | null;
    delivery_type?: string | null;
    admin_warehouse_id?: number | null;
    user_warehouse_id?: number | null;
}

export default function OrderView() {
    const [order, setOrder] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [subTotal, setSubTotal] = useState(0);
    const [grandTotal, setGrandTotal] = useState(0);
    const [tax, setTax] = useState(0);
    const [totalShipping, setTotalShipping] = useState(0);
    const params = useParams();
    const router = useRouter();
    const [warehouseStatus, setWarehouseStatus] = useState<any>(null);
    const [adminWareHouse, setAdminWareHouse] = useState<any>(null);
    const [userWareHouse, setUserWareHouse] = useState<any>(null);

    const userWarehouseOptions = userWareHouse?.map((w) => ({
        value: w.id,
        label: `${w.title} (${w.city?.name})`,
    }));

    const adminWarehouseOptions = adminWareHouse?.map((w) => ({
        value: w.id,
        label: `${w.title} (${w.city?.name})`,
    }));

    const orderId = params.id;
    const [form, setForm] = useState<FormType>({
        type: "",
        tracking: "",
        delivery_status: "",
        payment_status: "",
        delivery_type: "self_delivery",
        admin_warehouse_id: null,
        user_warehouse_id: null,
    });

    // Submit handler function
    const handleSubmit = async () => {

        if (warehouseStatus !== null && Number(warehouseStatus) === 1) {
            if (form.delivery_type === "self_delivery") {
                // Check if user_warehouse_id is selected for hub delivery
                if (!form.admin_warehouse_id) {
                    toast.error("Please select a hub for delivery");
                    return;
                }
            } else if (form.delivery_type === "pickup") {
                // Check if admin_warehouse_id is selected for warehouse delivery
                if (!form.user_warehouse_id) {
                    toast.error("Please select a warehouse for pickup");
                    return;
                }
            }
        }

        // Other form validations can go here
        if (!form.delivery_status) {
            toast.error("Please select delivery status");
            return;
        }

        if (!form.payment_status) {
            toast.error("Please select payment status");
            return;
        }

        // Prepare data for submission
        const submitData = {
            ...form,
            // Remove empty strings and keep null for optional fields
            type: form.type || null,
            tracking: form.tracking || null,
            // For warehouse fields, only include if warehouseStatus is 1
            ...(warehouseStatus !== null && Number(warehouseStatus) === 1
                ? {
                    delivery_type: form.delivery_type,
                    ...(form.delivery_type === "self_delivery"
                        ? {
                            admin_warehouse_id: form.admin_warehouse_id,
                            user_warehouse_id: null,
                        }
                        : {
                            user_warehouse_id: form.user_warehouse_id,
                            admin_warehouse_id: null,
                        }),
                }
                : {
                    delivery_type: null,
                    user_warehouse_id: null,
                    admin_warehouse_id: null,
                }),
        };

        console.log("Submitting data:", submitData);

        try {

            setSubmitting(true);
            // API call to submit the form data
            const res = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL}/orders/${orderId}/update`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${getCookie("token")}`,
                    },
                    body: JSON.stringify(submitData),
                }
            );

            if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);

            const json = await res.json();
            toast.success("Order updated successfully!");

            // Refresh order data
            // You can add logic here to refresh the order data
            // or navigate to another page

        } catch (err: any) {
            toast.error("Failed to update order");
            console.error(err);
        } finally {
            setSubmitting(false);
        }
    };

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
                console.log('sss json s', json.order_details[0].delivery_type)

                setOrder(json);
                setForm((prev) => ({
                    ...prev,
                    payment_status: json.payment_status || "",
                    delivery_status: json.delivery_status || "",
                    tracking: json.tracking_code || "",
                    // If there's existing warehouse data in the order, set it
                    delivery_type: json?.order_details[0]?.delivery_type || "self_delivery",
                    user_warehouse_id: json?.order_details[0]?.user_warehouse_id || null,
                    admin_warehouse_id: json?.order_details[0]?.admin_warehouse_id || null,
                }));

                const totalPrice = json?.order_details.reduce((sum, item) => sum + (Number(item.price) * Number(item.quantity)), 0);
                const totalTax = json?.order_details.reduce((sum, item) => sum + (Number(item.tax)), 0);
                const totalShipping = json?.order_details.reduce((sum, item) => sum + (Number(item.shipping_cost)), 0);
                const grandPrice = totalPrice + totalTax + totalShipping;
                setSubTotal(totalPrice);
                setTax(totalTax);
                setTotalShipping(totalShipping);
                setGrandTotal(grandPrice);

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
        const controller = new AbortController();
        const fetchWareHouseStatus = async () => {
            setLoading(true);
            try {
                const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/orders/check-warehouses-active`, {
                    method: "GET",
                    headers: {
                        Authorization: `Bearer ${getCookie("token")}`,
                        "Content-Type": "application/json",
                    },
                    signal: controller.signal,
                });

                if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);

                const json = await res.json();
                setWarehouseStatus(json?.warehouse_status);
                setUserWareHouse(json?.user_warehouses);
                setAdminWareHouse(json?.admin_warehouses);
            } catch (err: any) {
                if (err.name !== "AbortError") console.error(err);
            } finally {
                setLoading(false);
            }
        };

        fetchWareHouseStatus();

        return () => controller.abort();
    }, []);

    // console.log('ddd adminWarehouseOptions', form, adminWarehouseOptions);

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

    return (
        <div className="row">
            <div className="card col-md-8">
                <div className="card-header">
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
                                            ${grandTotal}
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
                                    {order.order_details.map((value, index) => (
                                        <tr key={index}>
                                            <td className="footable-first-visible" style={{ display: "table-cell" }}>{index + 1}</td>
                                            <td style={{ display: "table-cell" }}>
                                                <div className="row">
                                                    <Link className="col-3 mr-2" href={`/product-details/${value.product.slug}`} target="_blank">
                                                        <AvatarImage
                                                            src={
                                                                value?.product.thumbnail_img
                                                                    ? `${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${value?.product.thumbnail_img}`
                                                                    : "/assets/img/placeholder.jpg"
                                                            }
                                                            fallbackSrc='/assets/img/placeholder.jpg'
                                                            width={50}
                                                            height={50}
                                                            alt={value?.product.name}
                                                            className='rounded-full'
                                                        />
                                                    </Link>
                                                    <strong className="col-8">
                                                        <Link href={`/product-details/${value.product.slug}`}
                                                            target="_blank" className="text-muted">
                                                            {value?.product?.name || ""}
                                                            <br />
                                                            <small>
                                                                {value.variation}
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
                                        ${subTotal}
                                    </td>
                                </tr>
                                <tr>
                                    <td>
                                        <strong className="text-muted">Tax :</strong>
                                    </td>
                                    <td className="text-right">
                                        ${tax || 0.00}
                                    </td>
                                </tr>
                                <tr>
                                    <td>
                                        <strong className="text-muted">Shipping :</strong>
                                    </td>
                                    <td className="text-right">
                                        ${totalShipping}
                                    </td>
                                </tr>
                                <tr>
                                    <td>
                                        <strong className="text-muted">Total :</strong>
                                    </td>
                                    <td className="text-muted h5 text-right">
                                        ${grandTotal}
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
            <div className="col-md-4">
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
                                disabled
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
                            <input type="text" disabled placeholder="Courier Tracking No." className="form-control" name="tracking" value={form.tracking ?? ""} onChange={handleChange} />
                        </div>
                    </div>
                </div>
                {order.order_details[0]?.rider?.full_name && (
                    <div className="card mt-3">
                        <div className="card-header">
                            <h6 className="card-title">
                                <i className="la la-truck me-1"></i>
                                Rider Information
                            </h6>
                        </div>
                        <div className="card-body">
                            {[
                                order.order_details[0]?.rider?.full_name,
                                order.order_details[0]?.rider?.mobile,
                            ]
                                .filter(Boolean)
                                .join(", ")}
                        </div>
                    </div>
                )}


                {warehouseStatus !== null && Number(warehouseStatus) === 1 && order.order_details[0]?.delivery_type !== null && (
                    <div className="card mt-3">
                        <div className="card-header">
                            <h6 className="card-title">
                                <i className="la la-truck me-1"></i>
                                Product Delivery Request for
                            </h6>
                        </div>
                        <div className="card-body">
                            <div className="form-group">
                                <label className="d-block mb-2">You have requested <span className="text-danger">{order.order_details[0]?.delivery_type === 'self_delivery' ? "Self Delivery" : "Warehouse Pickup"}</span></label>
                                <label className="d-block text-danger">
                                    Warehouse: {order.order_details[0]?.delivery_type === 'self_delivery' ? (
                                        <>
                                            {[
                                                order.order_details[0]?.admin_warehouse?.contact_person,
                                                order.order_details[0]?.admin_warehouse?.postal_code,
                                                order.order_details[0]?.admin_warehouse?.city?.name,
                                                order.order_details[0]?.admin_warehouse?.state?.name,
                                                order.order_details[0]?.admin_warehouse?.country?.name,
                                                order.order_details[0]?.admin_warehouse?.phone,
                                            ]
                                                .filter(Boolean)
                                                .join(", ")}
                                        </>
                                    ) : <>
                                        {[
                                            order.order_details[0]?.user_warehouse?.title,
                                            order.order_details[0]?.user_warehouse?.postal_code,
                                            order.order_details[0]?.user_warehouse?.city?.name,
                                            order.order_details[0]?.user_warehouse?.state?.name,
                                            order.order_details[0]?.user_warehouse?.country?.name,
                                            order.order_details[0]?.user_warehouse?.phone,
                                        ]
                                            .filter(Boolean)
                                            .join(", ")}
                                    </>}
                                </label>

                            </div>
                        </div>
                    </div>
                )}

                {warehouseStatus !== null && Number(warehouseStatus) === 1 && order.order_details[0]?.delivery_type === null && (
                    <div className="card mt-3">
                        <div className="card-header">
                            <h6 className="card-title">
                                <i className="la la-truck me-1"></i>
                                Product Delivery Option
                            </h6>
                        </div>

                        <div className="card-body">
                            <div className="form-group">
                                <label className="d-block mb-2">Delivery Type</label>
                                <div className="form-check">
                                    <input
                                        className="form-check-input"
                                        type="radio"
                                        name="delivery_type"
                                        id="hub_delivery"
                                        value="self_delivery"
                                        checked={form.delivery_type === "self_delivery"}
                                        onChange={(e) =>
                                            setForm((prev) => ({
                                                ...prev,
                                                delivery_type: e.target.value,

                                            }))
                                        }
                                    />
                                    <label className="form-check-label" htmlFor="hub_delivery">
                                        Self-delivery to hub
                                    </label>
                                </div>
                                <div className="form-check mt-2">
                                    <input
                                        className="form-check-input"
                                        type="radio"
                                        name="delivery_type"
                                        id="warehouse_pickup"
                                        value="pickup"
                                        checked={form.delivery_type === "pickup"}
                                        onChange={(e) =>
                                            setForm((prev) => ({
                                                ...prev,
                                                delivery_type: e.target.value,

                                            }))
                                        }
                                    />
                                    <label className="form-check-label" htmlFor="warehouse_pickup">
                                        Warehouse Pickup
                                    </label>
                                </div>
                            </div>

                            {form.delivery_type === "self_delivery" && (
                                <div className="form-group mt-3">
                                    <SelectField
                                        label="Select Hub"
                                        name="admin_warehouse_id"
                                        options={adminWarehouseOptions}
                                        value={
                                            adminWarehouseOptions.find(
                                                (d) => d.value === Number(form.admin_warehouse_id)
                                            ) || null
                                        }
                                        onChange={(selectedOption) =>
                                            setForm((prev) => ({
                                                ...prev,
                                                admin_warehouse_id: selectedOption
                                                    ? selectedOption.value
                                                    : null,
                                            }))
                                        }
                                        placeholder="Nothing Selected"
                                        isClearable
                                        required
                                        labelCol={12}
                                        inputCol={12}
                                    />
                                </div>
                            )}

                            {form.delivery_type === "pickup" && (
                                <div className="form-group mt-3">
                                    <SelectField
                                        label="Select Warehouse"
                                        name="user_warehouse_id"
                                        // options={adminWarehouseOptions}
                                        options={userWarehouseOptions}
                                        value={
                                            userWarehouseOptions.find(
                                                (d) => d.value === Number(form.user_warehouse_id)
                                            ) || null
                                        }
                                        onChange={(selectedOption) =>
                                            setForm((prev) => ({
                                                ...prev,
                                                user_warehouse_id: selectedOption
                                                    ? selectedOption.value
                                                    : null,
                                            }))
                                        }
                                        placeholder="Nothing Selected"
                                        isClearable
                                        required
                                        labelCol={12}
                                        inputCol={12}
                                    />
                                </div>
                            )}
                        </div>
                        <div className="no-print text-right p-2">
                            <button
                                type="button"
                                className="btn btn-primary mr-2"
                                onClick={handleSubmit}
                                disabled={submitting}
                            >
                                {submitting ? (
                                    <>
                                        <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                        Submitting...
                                    </>
                                ) : (
                                    "Submit"
                                )}
                            </button>
                        </div>
                    </div>
                )}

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
                                disabled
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
                            <select className='form-control'
                                name='payment_status'
                                value={form.payment_status}
                                required
                                disabled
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
            </div>
        </div>
    );
}