"use client";

import PaypalSettings from "@/components/payments/PaypalSettings";
import StripeSettings from "@/components/payments/StripeSettings";
import SSLCommerzSettings from "@/components/payments/SSLCommerzSettings";
import { useEffect, useState } from "react";
import { getCookie } from "cookies-next";
import { toast } from "react-toastify";
import { useRouter, useParams } from "next/navigation";
import { BadgeCheck, HandCoins, ShoppingCart, Truck, TruckElectric } from "lucide-react";
import "./../../../../tailwind.css";
import Header from "@/home_components/Header";
import Footer from "@/home_components/Footer";

export default function PaymentPage() {
    const router = useRouter();
    const params = useParams();
    const { token } = params;
    const [items, setItems] = useState<any>({});
    const [orderId, setOrderId] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);



    // Fetch payment success info whenever orderId changes
    useEffect(() => {
        if (!token) return;

        const controller = new AbortController();
        setLoading(true);

        const fetchData = async () => {
            try {
                const res = await fetch(
                    `${process.env.NEXT_PUBLIC_API_URL}/payment-methods/success`,
                    {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json",
                            Authorization: `Bearer ${getCookie("token")}`,
                        },
                        body: JSON.stringify({ session_id: token }),
                        signal: controller.signal,
                    }
                );

                if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);

                const data = await res.json();
                setItems(data);
            } catch (err: any) {
                if (err.name !== "AbortError") {
                    console.error("Failed to fetch items:", err);
                    toast.error("Failed to fetch items");
                }
            } finally {
                setLoading(false);
            }
        };

        fetchData();

        return () => controller.abort();
    }, [token]);

    // Helper functions
    const formattedDate = (value: number) => {
        const date = new Date(value * 1000);
        const day = String(date.getDate()).padStart(2, "0");
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const year = date.getFullYear();
        return `${day}/${month}/${year}`;
    };

    const formatPaymentType = (paymentType: string) => {
        return paymentType
            ? paymentType
                .split("_")
                .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
                .join(" ")
            : "";
    };

    const parseShippingAddress = (addressJson: string) => {
        try {
            return JSON.parse(addressJson);
        } catch {
            return {};
        }
    };

    const shippingAddress = parseShippingAddress(items?.shipping_address);

    if (loading) {
        return (
            <div className="container mx-auto py-20 text-center">
                <span className="text-gray-500">Loading payment info...</span>
            </div>
        );
    }

    return (
        <section className="min-h-screen bg-background font-amazon">
            <Header />
            {items?.order_details?.length > 0 ? (
                <div className="max-w-4xl mx-auto mt-5">
                    {/* Order Confirmation Text */}
                    <div className="flex flex-wrap -mx-2.5 -mx-1 sm:-mx-5">
                        {/* Step 1 */}
                        <div className="w-1/5 px-2.5 px-1 sm:px-5">
                            <div style={{ color: '#85b567' }} className="text-center border border-b-[6px] p-2  pt-5 pb-5">
                                <ShoppingCart className="text-3xl m-auto" />
                                <h3 className="text-sm font-semibold hidden lg:block">1. My Cart</h3>
                            </div>
                        </div>

                        {/* Step 2 */}
                        <div className="w-1/5 px-2.5 px-1 sm:px-5">
                            <div style={{ color: '#85b567' }} className="text-center border border-b-[6px] p-2  pt-5 pb-5">
                                <Truck className="text-3xl m-auto" />
                                <h3 className="text-sm font-semibold hidden lg:block">2. Shipping info</h3>
                            </div>
                        </div>

                        {/* Step 3 */}
                        <div className="w-1/5 px-2.5 px-1 sm:px-5">
                            <div style={{ color: '#85b567' }} className="text-center border border-b-[6px] p-2  pt-5 pb-5">
                                <TruckElectric className="text-3xl m-auto" />
                                <h3 className="text-sm font-semibold hidden lg:block">3. Delivery info</h3>
                            </div>
                        </div>

                        {/* Step 4 */}
                        <div className="w-1/5 px-2.5 px-1 sm:px-5">
                            <div style={{ color: '#85b567' }} className="text-center border border-b-[6px] p-2  pt-5 pb-5">
                                <HandCoins className="text-3xl m-auto" />
                                <h3 className="text-sm font-semibold hidden lg:block">4. Payment</h3>
                            </div>
                        </div>

                        {/* Step 5 - Active */}
                        <div className="w-1/5 px-2.5 px-1 sm:px-5">
                            <div style={{ color: '#e62e04' }} className="text-center border border-b-[6px] p-2 pt-5 pb-5">
                                <BadgeCheck className="text-3xl m-auto" />
                                <h3 className="text-sm font-semibold hidden lg:block">5. Confirmation</h3>
                            </div>
                        </div>
                    </div>
                    <div className="text-center py-4 mb-0">
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="36"
                            height="36"
                            viewBox="0 0 36 36"
                            className="mb-3 m-auto"
                        >
                            <g transform="translate(-978 -481)">
                                <circle cx="18" cy="18" r="18" transform="translate(978 481)" fill="#85b567"></circle>
                                <g transform="translate(32.439 8.975)">
                                    <rect width="11" height="3" rx="1.5" transform="translate(955.43 487.707) rotate(45)" fill="#fff"></rect>
                                    <rect width="3" height="18" rx="1.5" transform="translate(971.692 482.757) rotate(45)" fill="#fff"></rect>
                                </g>
                            </g>
                        </svg>
                        <h1 style={{ color: '#85b567' }} className="mb-2 text-2xl font-medium">Thank You for Your Order!</h1>
                        <p className="text-sm text-gray-600">
                            {/* A copy of your order summary has been sent to <strong>sajiafarah20@gmail.com</strong> */}
                        </p>
                    </div>

                    {/* Order Summary */}
                    <div className="mb-4 bg-white p-4 border border-gray-200">
                        <h5 className="font-semibold mb-3 text-base text-gray-600 pb-2 border-b border-gray-200">
                            Order Summary
                        </h5>
                        <div className="flex flex-wrap -mx-3">
                            <div className="w-full md:w-1/2 px-3">
                                <table className="w-full text-sm text-gray-600">
                                    <tbody>
                                        <tr>
                                            <td className="w-1/2 font-semibold border-t-0 pl-0 py-2">Order date:</td>
                                            <td className="border-t-0 py-2">{formattedDate(items?.date)}</td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                            <div className="w-full md:w-1/2 px-3">
                                <table className="w-full text-sm">
                                    <tbody>
                                        <tr>
                                            <td className="w-1/2 font-semibold border-t-0 py-2">Order status:</td>
                                            <td className="border-t-0 pr-0 py-2">{formatPaymentType(items?.delivery_status || '')}</td>
                                        </tr>
                                        <tr>
                                            <td className="w-1/2 font-semibold border-t-0 py-2">Total order amount:</td>
                                            <td className="border-t-0 pr-0 py-2">৳{items?.grand_total || 0}</td>
                                        </tr>
                                        <tr>
                                            <td className="w-1/2 font-semibold border-t-0 py-2">Payment status:</td>
                                            <td className="border-t-0 pr-0 py-2">{formatPaymentType(items?.payment_status || '')}</td>
                                        </tr>
                                        <tr>
                                            <td className="w-1/2 font-semibold border-t-0 py-2">Payment method:</td>
                                            <td className="border-t-0 pr-0 py-2">{formatPaymentType(items?.payment_type || '')}</td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                    {/* Orders Info */}
                    <div className="mb-4 bg-white p-4 border border-gray-200">
                        <div className="card-body p-6">
                            {/* Order Code */}
                            <div className="text-center py-1 mb-4">
                                <h2 className="text-xl">
                                    Order Code: <span style={{ color: '#e62e04', fontFamily: "cursive" }} className="font-bold">{items?.code}</span>
                                </h2>
                            </div>

                            {/* Order Details */}
                            <div>
                                <h5 className="font-semibold text-gray-600 mb-3 text-base pb-2 border-b border-gray-200">
                                    Order Details
                                </h5>

                                {/* Product Details */}
                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm text-gray-600">
                                        <thead>
                                            <tr>
                                                <th className="opacity-60 border-t-0 w-1/3 text-left  py-2">Product</th>
                                                <th className="opacity-60 border-t-0 text-left  py-2">Variation</th>
                                                <th className="opacity-60 border-t-0 text-left  py-2">Quantity</th>
                                                <th className="opacity-60 border-t-0 text-left  py-2">Delivery Type</th>
                                                <th className="text-right opacity-60 border-t-0 pr-0  py-2">Price</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {items?.order_details?.length > 0 ? (
                                                items.order_details.map((value, index) => (
                                                    <tr key={index}>
                                                        <td className="border-t border-b border-gray-200 py-2">
                                                            <a
                                                                href="http://shopazy.test/product/canvas-3"
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                className="text-gray-600 hover:text-gray-800"
                                                            >
                                                                {value?.product?.name}
                                                            </a>
                                                        </td>
                                                        <td className="border-t border-b border-gray-200 py-2">{value.variation}</td>
                                                        <td className="border-t border-b border-gray-200 py-2">{value.quantity}</td>
                                                        <td className="border-t border-b border-gray-200 py-2">{formatPaymentType(value.shipping_type)}</td>
                                                        <td className="border-t border-b border-gray-200 pr-0 text-right py-2"> ৳{parseFloat(value.price).toFixed(2)}</td>
                                                    </tr>
                                                ))
                                            ) : (
                                                <tr>
                                                    <td colSpan="5" className="text-center py-4 text-gray-500">
                                                        No order details available
                                                    </td>
                                                </tr>
                                            )}

                                        </tbody>
                                    </table>
                                </div>

                                {/* Order Amounts */}
                                {items && (
                                    <div className="flex flex-wrap mt-6">
                                        <div className="w-full xl:w-5/12 md:w-1/2 ml-auto">
                                            <table className="w-full text-sm">
                                                <tbody>
                                                    {/* Subtotal */}
                                                    <tr>
                                                        <th className="border-t-0 py-2">Subtotal</th>
                                                        <td className="text-right border-t-0 pr-0 py-2">
                                                            <span className="font-semibold">৳ {parseFloat(items?.sub_total || 0).toFixed(2)}</span>
                                                        </td>
                                                    </tr>
                                                    {/* Shipping */}
                                                    <tr>
                                                        <th className="border-t-0 py-2">Shipping</th>
                                                        <td className="text-right border-t-0 pr-0 py-2">
                                                            <span>৳ {parseFloat(items?.shipping_amount || 0).toFixed(2)}</span>
                                                        </td>
                                                    </tr>
                                                    {/* Tax */}
                                                    <tr>
                                                        <th className="border-t-0 py-2">Tax</th>
                                                        <td className="text-right border-t-0 pr-0 py-2">
                                                            <span>৳ {parseFloat(items?.tax || 0).toFixed(2)}</span>
                                                        </td>
                                                    </tr>
                                                    {/* Coupon Discount */}
                                                    <tr>
                                                        <th className="border-t-0 py-2">Coupon Discount</th>
                                                        <td className="text-right border-t-0 pr-0 py-2">
                                                            <span>৳ {parseFloat(items?.coupon_discount || 0).toFixed(2)}</span>
                                                        </td>
                                                    </tr>
                                                    {/* Total */}
                                                    <tr>
                                                        <th className="py-2"><span className="font-semibold">Total</span></th>
                                                        <td className="text-right pr-0">
                                                            <strong><span>৳ {parseFloat(items?.grand_total || 0).toFixed(2)}</span></strong>
                                                        </td>
                                                    </tr>
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                )}

                            </div>
                        </div>
                    </div>
                </div>
            ) : (
                <div className='flex flex-col items-center justify-center text-center py-12 px-4'>
                    <div className='rounded-full bg-gray-50 p-4 mb-4'>
                        <svg
                            className='w-12 h-12 text-gray-300'
                            fill='none'
                            stroke='currentColor'
                            viewBox='0 0 24 24'
                        >
                            <path
                                strokeLinecap='round'
                                strokeLinejoin='round'
                                strokeWidth={1.5}
                                d='M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2M4 13h2m10 0v4a1 1 0 01-1 1H9a1 1 0 01-1-1v-4'
                            />
                        </svg>
                    </div>
                    <h3 className='text-gray-600 font-medium text-lg mb-2'>No Data Found</h3>
                    <p className='text-gray-500 text-sm'>
                        Try adjusting your search or add a new data
                    </p>
                </div>
            )}
            <Footer />
        </section>
    );
}
