// src/app/admin/dashboard/page.tsx
"use client";

import OrdersTable from "@/components/OrdersTable";
import { useEffect, useState } from "react";
import { getCookie } from "cookies-next";
import { useRouter } from "next/navigation";
import AvatarImage from "@/components/AvatarImage";
import StripePackagePayment from "@/components/payments/StripePackagePayment";
import { toast } from "react-toastify";

export default function Home() {
    const [upgrade, setUpgrade] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [reload, setReload] = useState(0);
    const [open, setOpen] = useState(false);
    const [paymentType, setPaymentType] = useState('paypal');
    const [packageInfo, setPackageInfo] = useState("");
    const [activePackageInfo, setActivePackageInfo] = useState("");
    const [stripeAmount, setStripeAmount] = useState(0);


    const router = useRouter();
    // Search + Pagination fetch
    useEffect(() => {
        const controller = new AbortController();
        setLoading(true);

        const timeoutId = setTimeout(async () => {
            try {
                const res = await fetch(
                    `${process.env.NEXT_PUBLIC_API_URL}/packages/seller`,
                    {
                        method: "GET",
                        headers: {
                            "Content-Type": "application/json",
                            Authorization: `Bearer ${getCookie("token")}`,
                        },
                        signal: controller.signal,
                    },
                );

                const json = await res.json();
                if (!res.ok) throw new Error(json?.error || json?.message);

                setUpgrade(json?.data);
                setActivePackageInfo(json?.packagePayment);
                console.log(json)


            } catch (err: any) {
                if (err.name !== "AbortError") {
                    console.error("Failed to fetch products:", err);
                }
            } finally {
                setLoading(false);
            }
        }, 500);

        return () => {
            clearTimeout(timeoutId);
            controller.abort();
        };
    }, [reload]);

    // Delete handler
    const handlePayment = async (id, amount) => {
        setPackageInfo(id);
        setStripeAmount(amount)
        if (amount === 0) {
            setLoading(true);
            try {
                const res = await fetch(
                    `${process.env.NEXT_PUBLIC_API_URL}/packages/seller/payment`,
                    {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json",
                            Authorization: `Bearer ${getCookie("token")}`,

                        },
                        body: JSON.stringify({ package_id: id })
                    },
                );
                const data = await res.json();
                if (!res.ok) throw new Error(data?.error || data?.message);
                console.log(data)
                toast.success(data.message)
                setActivePackageInfo(data?.packagePayment);
            } catch (error) {
                toast.error(error.message)
            }
            finally {
                setLoading(false);
            }
        }
        else {
            setOpen(true)
        }
    };

    const handlePay = async () => {
        setLoading(true);
        const amount = stripeAmount;
        try {
            // Validate input
            if (!amount || amount <= 0) {
                throw new Error('Invalid payment amount');
            }
            // Make API request
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/payment-methods/create-paypal-order/seller/package`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${getCookie("token")}`,
                },
                body: JSON.stringify({
                    amount: amount,
                    package_id: packageInfo
                }),
            });

            // Check if response is ok
            if (!response.ok) {
                const errorData = await response.json().catch(() => ({ message: 'Network response was not ok' }));
                throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
            }

            // Parse response data
            const data = await response.json();

            // Validate response structure
            if (!data.approvalUrl) {
                throw new Error('Invalid response from server: missing approvalUrl');
            }

            // Validate URL before redirecting
            try {
                new URL(data.approvalUrl);
            } catch (urlError) {
                throw new Error('Invalid PayPal approval URL');
            }
            window.location.href = data.approvalUrl;

        } catch (error) {
            let userMessage = 'Payment failed. Please try again.';
            userMessage = error.message || userMessage;
            if (error.name === 'TypeError' && error.message.includes('fetch')) {
                userMessage = 'Network error. Please check your connection.';
            } else if (error.message.includes('HTTP error')) {
                userMessage = 'Server error. Please try again later.';
            } else if (error.message.includes('Invalid PayPal')) {
                userMessage = 'Payment service temporarily unavailable.';
            }

            toast.error(userMessage);
        }
        finally {
            setLoading(false);
        }
    };

    return (
        <>
            <div className="row">
                <div className="col-lg-12">
                    <div className="card">
                        <div className="card-header row gutters-5">
                            <div className="col text-center text-md-left">
                                <h5 className="mb-md-0 h6">Upgrade</h5>
                            </div>

                        </div>
                        <div className="card-body">
                            <div className="row row-cols-xxl-4 row-cols-lg-3 row-cols-md-2 row-cols-1 gutters-10 justify-content-center">
                                {upgrade.length > 0 && (
                                    <>
                                        {upgrade.map((value, index) => {
                                            // Check if duration expired
                                            const isExpired = new Date(activePackageInfo?.duration) < new Date();

                                            // Final disabled condition
                                            const isDisabled =
                                                (!isExpired && value.id === activePackageInfo?.seller_package_id)


                                            return (
                                                <div key={index} className="col">
                                                    <div className="card overflow-hidden">
                                                        <div className="card-body">
                                                            <div className="text-center mb-4 mt-3">
                                                                <AvatarImage
                                                                    src={
                                                                        value?.logo
                                                                            ? `${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${value?.logo}`
                                                                            : "/assets/img/placeholder.jpg"
                                                                    }
                                                                    fallbackSrc="/assets/img/placeholder.jpg"
                                                                    width={150}
                                                                    height={100}
                                                                    alt="home_banner"
                                                                    className="mw-100 mx-auto mb-4"
                                                                />
                                                                <h5 className="mb-3 h5 fw-600">{value?.name}</h5>
                                                            </div>

                                                            <ul className="list-group list-group-raw fs-15">
                                                                <li className="list-group-item py-2 text-nowrap">
                                                                    <i className="las la-check text-success mr-2"></i>
                                                                    {value?.product_upload_limit} Product Upload Limit
                                                                </li>
                                                            </ul>

                                                            <ul className="list-group list-group-raw fs-15 mb-5">
                                                                <li className="list-group-item py-2">
                                                                    <i className="las la-check text-success mr-2"></i>
                                                                    {value?.commission}% Commission
                                                                </li>
                                                            </ul>

                                                            <div className="mb-5 d-flex align-items-center justify-content-center">
                                                                <span className="h2 fw-600 lh-1 mb-0">${value?.amount}</span>
                                                                <span className="text-secondary border-left ml-2 pl-2">
                                                                    {value?.duration} days
                                                                </span>
                                                            </div>

                                                            <div className="text-center">
                                                                <button
                                                                    style={{
                                                                        cursor: isDisabled ? "not-allowed" : "pointer",
                                                                        opacity: isDisabled ? 0.7 : 1,
                                                                    }}
                                                                    disabled={isDisabled}
                                                                    className="btn btn-primary fw-600 m-auto"
                                                                    onClick={() => handlePayment(value.id, value.amount)}
                                                                >
                                                                    {loading ? "Processing..." : "Purchase Package"}
                                                                </button>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </>
                                )}

                            </div>
                        </div>
                    </div>
                </div>
            </div>
            {open && (
                <div className="overlay" style={{ zIndex: "999", width: "100vw", height: "100vh" }}>
                    <div className="modal fade show" id="select_payment_method_modal" role="dialog"
                        aria-labelledby="exampleModalLabel" style={{ zIndex: "1050", display: "block" }} aria-modal="true">
                        <div className="modal-dialog modal-md modal-dialog-centered" role="document">
                            <div className="modal-content">
                                <div className="modal-header">
                                    <h5 className="modal-title" id="exampleModalLabel">Purchase Your Package</h5>
                                    <button type="button" className="close" onClick={() => setOpen(false)}></button>
                                </div>
                                <form className="">
                                    <div className="modal-body">
                                        <div className="mb-2 fs-15">
                                            <label>Select a Payment Method</label>
                                        </div>
                                        <div className="row">
                                            <div className="col-6 col-md-4">
                                                <label className="aiz-megabox d-block">
                                                    <input type="radio" name="payment_option" onChange={(e) => setPaymentType(e.target.value)} checked={paymentType === "paypal"} value="paypal" required />
                                                    <span className="d-block p-3 aiz-megabox-elem text-center">
                                                        <img src="/images/paypal.png"
                                                            className="img-fluid w-100" />
                                                        <span className="fw-700 fs-13 mt-2 d-inline-block">Paypal</span>
                                                    </span>
                                                </label>
                                            </div>
                                            <div className="col-6 col-md-4">
                                                <label className="aiz-megabox d-block">
                                                    <input type="radio" name="payment_option" onChange={(e) => setPaymentType(e.target.value)} checked={paymentType === "stripe"} value="stripe" required />
                                                    <span className="d-block p-3 aiz-megabox-elem text-center">
                                                        <img src="/images/stripe.png"
                                                            className="img-fluid w-100" />
                                                        <span className="fw-700 fs-13 mt-2 d-inline-block">Stripe</span>
                                                    </span>
                                                </label>
                                            </div>

                                        </div>
                                        <div className="form-group text-right mt-4 d-flex justify-content-end">
                                            <button type="button" className="btn btn-secondary transition-3d-hover mr-1"
                                                onClick={() => setOpen(false)}>Cancel</button>
                                            {paymentType === "paypal" ? (
                                                <button
                                                    onClick={handlePay}
                                                    disabled={loading}
                                                    className='btn btn-primary transition-3d-hover mr-1'
                                                >
                                                    {loading ? (
                                                        <> Processing...</>
                                                    ) : (
                                                        `Payment`
                                                    )}
                                                </button>
                                            ) : (
                                                <StripePackagePayment
                                                    amount={stripeAmount}
                                                    customerEmail={''}
                                                    package_id={packageInfo}
                                                />

                                            )}
                                            {/* <button type="submit" className="btn btn-primary transition-3d-hover mr-1">Confirm</button> */}
                                        </div>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
