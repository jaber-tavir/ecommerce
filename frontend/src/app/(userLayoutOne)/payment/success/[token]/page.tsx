// pages/index.js
"use client";
import Image from "next/image";
import { BadgeCheck, TruckElectric, Truck, ShoppingBag, CreditCard, MapPin, ShoppingCart, HandCoins, Check, Calendar, User, Phone, Mail } from 'lucide-react';
import "./../../../../tailwind.css";
import { useTheme } from "../../../hooks/useTheme";
import Header from "../../../components/layout/Header";
import Footer from "../../../components/layout/Footer";
import React, { useState, useEffect } from "react";
import { toast } from "react-hot-toast";
import { useRouter, useParams } from "next/navigation";
import { getCookie } from "cookies-next";
import { useIsDark } from "../../../hooks/useIsDark";

export default function Home() {
    // const { darkMode, toggleDarkMode, isLoaded } = useTheme();
    const darkMode = useIsDark();
    const [isLoaded, setIsLoaded] = useState(true);
    useEffect(() => {
        const timer = setTimeout(() => {
            setIsLoaded(false);
        }, 500);

        return () => clearTimeout(timer);
    }, []);

    // Theme variables
    const themeClasses = darkMode
        ? "bg-gradient-to-br from-gray-900 to-[#0e1a1f] text-white"
        : "bg-gradient-to-br from-gray-50 to-white text-gray-900";

    const containerBg = darkMode
        ? "bg-gray-900/90 backdrop-blur-sm"
        : "bg-white/95 backdrop-blur-sm";

    const cardBg = darkMode
        ? "bg-gray-800/80 border-gray-700"
        : "bg-white border-gray-200";

    const borderColor = darkMode
        ? "border-gray-700"
        : "border-gray-300";

    const textPrimary = darkMode
        ? "text-white"
        : "text-gray-900";

    const textSecondary = darkMode
        ? "text-gray-300"
        : "text-gray-600";

    const textTertiary = darkMode
        ? "text-gray-400"
        : "text-gray-500";

    const highlightBg = darkMode
        ? "bg-cyan-900/30"
        : "bg-cyan-50";

    const highlightText = darkMode
        ? "text-cyan-300"
        : "text-cyan-700";

    const progressLineBg = darkMode
        ? "bg-gray-700"
        : "bg-gray-200";

    const progressLineActive = darkMode
        ? "bg-gradient-to-r from-cyan-500 to-cyan-600"
        : "bg-gradient-to-r from-cyan-600 to-cyan-700";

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
                console.log("🚀 ~ fetchData ~ data:", data)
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
        if (!value) return "N/A";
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

    const steps = [
        { icon: ShoppingCart, label: 'My Cart', active: true },
        { icon: Truck, label: 'Shipping info', active: true },
        { icon: TruckElectric, label: 'Delivery info', active: false },
        { icon: HandCoins, label: 'Payment', active: false },
        { icon: BadgeCheck, label: 'Confirmation', active: false }
    ];

    const shippingAddress = parseShippingAddress(items?.shipping_address);

    const handleTrackOrder = () => {
        // Add track order logic here
        toast.success("Track order feature coming soon!");
    };

    const handleDownloadInvoice = () => {
        // Add download invoice logic here
        toast.success("Download invoice feature coming soon!");
    };

    const handleContinueShopping = () => {
        router.push("/");
    };

    if (isLoaded) {
        return (
            <div className={`min-h-screen flex items-center justify-center ${darkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
                <div className="flex flex-col items-center gap-4">
                    <div className={`animate-spin rounded-full h-12 w-12 border-b-2 ${darkMode ? 'border-cyan-500' : 'border-cyan-600'}`}></div>
                    <p className={darkMode ? "text-gray-300" : "text-gray-600"}>Loading order details...</p>
                </div>
            </div>
        );
    }

    return (
        <div className={`min-h-screen transition-colors duration-500 ${themeClasses}`}>
            <Header darkMode={darkMode} toggleDarkMode={""} />

            <section className="px-4 py-8 md:px-6 md:py-12 mt-4 md:mt-8">
                <div className="mx-auto max-w-7xl">

                    {/* Success Header */}
                    <div className="text-center mb-8 md:mb-12 animate-fade-in">
                        <div className={`inline-flex items-center justify-center w-16 h-16 md:w-20 md:h-20 rounded-full mb-4 md:mb-6 shadow-lg ${darkMode ? 'bg-gradient-to-br from-green-500 to-emerald-600' : 'bg-gradient-to-br from-green-400 to-emerald-500'}`}>
                            <Check className="w-8 h-8 md:w-10 md:h-10 text-white" strokeWidth={3} />
                        </div>
                        <h1 className={`text-2xl md:text-4xl font-bold mb-2 ${textPrimary}`}>
                            Order Confirmed!
                        </h1>
                        <p className={`text-base md:text-lg ${textSecondary}`}>
                            Thank you for your purchase. Your order has been received.
                        </p>
                    </div>

                    {/* Order Progress */}
                    <div className={`${containerBg} rounded-xl md:rounded-2xl shadow-lg p-4 md:p-6 mb-6 md:mb-8 ${borderColor} border`}>
                        <div className="flex items-center justify-between relative mb-2">
                            {/* Progress Line */}
                            <div className={`absolute top-4 md:top-6 left-0 right-0 h-1 ${progressLineBg} -z-10`}
                                style={{ margin: '0 5%' }}>
                                <div className={`h-full ${progressLineActive} transition-all duration-500`}
                                    style={{ width: '33%' }}></div>
                            </div>

                            {steps.map((step, index) => (
                                <div key={index} className="flex flex-col items-center flex-1">
                                    <div className={`w-8 h-8 md:w-10 md:h-10 rounded-full flex items-center justify-center transition-all duration-300 ${step.active
                                        ? `${darkMode ? 'bg-gradient-to-br from-cyan-500 to-cyan-600' : 'bg-gradient-to-br from-cyan-600 to-cyan-700'} shadow-lg ${darkMode ? 'shadow-cyan-900/30' : 'shadow-cyan-200'}`
                                        : darkMode ? 'bg-gray-700' : 'bg-gray-200'
                                        }`}>
                                        <step.icon className={`w-4 h-4 md:w-5 md:h-5 ${step.active ? 'text-white' : darkMode ? 'text-gray-500' : 'text-gray-400'}`} />
                                    </div>
                                    <span className={`mt-1 md:mt-2 text-xs font-medium ${step.active ? textPrimary : textTertiary}`}>
                                        {step.label}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Order Code Highlight */}
                    <div className="text-center mb-6 md:mb-8">
                        <div className={`inline-block ${containerBg} rounded-xl md:rounded-2xl shadow-lg px-6 py-4 md:px-8 md:py-5 border-2 ${darkMode ? 'border-red-900/50' : 'border-red-100'} mx-auto`}>
                            <p className={`text-sm ${textTertiary} mb-1`}>Order Code</p>
                            <p className="text-xl md:text-2xl lg:text-3xl font-bold tracking-wide" style={{ color: '#e62e04', fontFamily: 'cursive' }}>
                                {items?.code || 'N/A'}
                            </p>
                        </div>
                    </div>

                    {/* Order Summary Section */}
                    <div className={`${containerBg} rounded-xl md:rounded-2xl shadow-lg p-4 md:p-6 lg:p-8 mb-6 ${borderColor} border`}>
                        <h3 className={`font-bold ${textPrimary} text-lg md:text-xl mb-4 md:mb-6 pb-2 md:pb-3 border-b ${borderColor}`}>
                            Order Summary
                        </h3>

                        <div className="grid md:grid-cols-2 gap-4 md:gap-8">
                            {/* Left Column */}
                            <div className="space-y-3 md:space-y-4">
                                <div className="flex items-start gap-3 md:gap-4">
                                    <div className={`w-10 h-10 md:w-12 md:h-12 rounded-lg md:rounded-xl ${darkMode ? 'bg-blue-900/30' : 'bg-blue-50'} flex items-center justify-center flex-shrink-0`}>
                                        <Calendar className={`w-5 h-5 md:w-6 md:h-6 ${darkMode ? 'text-blue-400' : 'text-blue-600'}`} />
                                    </div>
                                    <div className="flex-1">
                                        <p className={`text-xs md:text-sm font-semibold ${textTertiary} mb-1`}>Order Date:</p>
                                        <p className={`text-sm md:text-base font-medium ${textPrimary}`}>{formattedDate(items?.date)}</p>
                                    </div>
                                </div>
                            </div>

                            {/* Right Column */}
                            <div className="space-y-3 md:space-y-4">
                                <div className="flex justify-between items-center py-2 border-b border-gray-700/30 dark:border-gray-300/30">
                                    <span className={`text-xs md:text-sm font-semibold ${textTertiary}`}>Order Status:</span>
                                    <span className={`text-xs md:text-sm font-medium ${textPrimary}`}>{formatPaymentType(items?.delivery_status || '')}</span>
                                </div>
                                <div className="flex justify-between items-center py-2 border-b border-gray-700/30 dark:border-gray-300/30">
                                    <span className={`text-xs md:text-sm font-semibold ${textTertiary}`}>Total Order Amount:</span>
                                    <span className={`text-sm md:text-base font-bold ${textPrimary}`}>${items?.grand_total || 0}</span>
                                </div>
                                <div className="flex justify-between items-center py-2 border-b border-gray-700/30 dark:border-gray-300/30">
                                    <span className={`text-xs md:text-sm font-semibold ${textTertiary}`}>Payment Status:</span>
                                    <span className={`inline-flex items-center px-2 md:px-3 py-1 rounded-full text-xs font-semibold ${darkMode ? 'bg-green-900/30 text-green-300' : 'bg-green-100 text-green-800'}`}>
                                        {formatPaymentType(items?.payment_status || '')}
                                    </span>
                                </div>
                                <div className="flex justify-between items-center py-2">
                                    <span className={`text-xs md:text-sm font-semibold ${textTertiary}`}>Payment Method:</span>
                                    <span className={`text-xs md:text-sm font-medium ${textPrimary}`}>{formatPaymentType(items?.payment_type || '')}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Shipping Address */}
                    {shippingAddress.name && (
                        <div className={`${containerBg} rounded-xl md:rounded-2xl shadow-lg p-4 md:p-6 lg:p-8 mb-6 ${borderColor} border`}>
                            <div className="flex items-center gap-3 mb-4 md:mb-6 pb-2 md:pb-3 border-b ${borderColor}">
                                <div className={`w-10 h-10 md:w-12 md:h-12 rounded-lg md:rounded-xl ${darkMode ? 'bg-purple-900/30' : 'bg-purple-50'} flex items-center justify-center`}>
                                    <MapPin className={`w-5 h-5 md:w-6 md:h-6 ${darkMode ? 'text-purple-400' : 'text-purple-600'}`} />
                                </div>
                                <h3 className={`font-bold ${textPrimary} text-lg md:text-xl`}>Delivery Address</h3>
                            </div>

                            <div className="grid md:grid-cols-2 gap-4 md:gap-6">
                                <div className="space-y-3 md:space-y-4">
                                    <div className="flex items-start gap-2 md:gap-3">
                                        <User className={`w-4 h-4 md:w-5 md:h-5 ${textTertiary} mt-0.5 flex-shrink-0`} />
                                        <div>
                                            <p className={`text-xs ${textTertiary} font-semibold mb-1`}>Name</p>
                                            <p className={`text-sm md:text-base font-medium ${textPrimary}`}>{shippingAddress.name}</p>
                                        </div>
                                    </div>
                                    {/* <div className="flex items-start gap-2 md:gap-3">
                                        <Mail className={`w-4 h-4 md:w-5 md:h-5 ${textTertiary} mt-0.5 flex-shrink-0`} />
                                        <div>
                                            <p className={`text-xs ${textTertiary} font-semibold mb-1`}>Email</p>
                                            <p className={`text-sm md:text-base font-medium ${textPrimary}`}>{shippingAddress.email}</p>
                                        </div>
                                    </div> */}
                                    <div className="flex items-start gap-2 md:gap-3">
                                        <Phone className={`w-4 h-4 md:w-5 md:h-5 ${textTertiary} mt-0.5 flex-shrink-0`} />
                                        <div>
                                            <p className={`text-xs ${textTertiary} font-semibold mb-1`}>Phone</p>
                                            <p className={`text-sm md:text-base font-medium ${textPrimary}`}>{shippingAddress.phone}</p>
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    <div className="flex items-start gap-2 md:gap-3">
                                        <MapPin className={`w-4 h-4 md:w-5 md:h-5 ${textTertiary} mt-0.5 flex-shrink-0`} />
                                        <div>
                                            <p className={`text-xs ${textTertiary} font-semibold mb-1`}>Full Address</p>
                                            <p className={`text-sm md:text-base ${textPrimary} leading-relaxed`}>
                                                {shippingAddress.address}<br />
                                                {shippingAddress.city}<br />
                                                {shippingAddress.state}<br />
                                                {shippingAddress.country}<br />
                                                {shippingAddress?.postal_code}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Order Details */}
                    <div className={`${containerBg} rounded-xl md:rounded-2xl shadow-lg p-4 md:p-6 lg:p-8 mb-6 ${borderColor} border`}>
                        <h3 className={`font-bold ${textPrimary} text-lg md:text-xl mb-4 md:mb-6 pb-2 md:pb-3 border-b ${borderColor}`}>
                            Order Details
                        </h3>

                        <div className="overflow-x-auto -mx-4 md:mx-0">
                            <div className="min-w-full inline-block align-middle">
                                <table className="min-w-full text-xs md:text-sm">
                                    <thead>
                                        <tr className={`border-b ${borderColor}`}>
                                            <th className="text-left py-3 px-3 font-bold uppercase tracking-wider">Product</th>
                                            <th className="text-left py-3 px-3 font-bold uppercase tracking-wider">Variation</th>
                                            <th className="text-center py-3 px-3 font-bold uppercase tracking-wider">Qty</th>
                                            <th className="text-left py-3 px-3 font-bold uppercase tracking-wider">Delivery</th>
                                            <th className="text-right py-3 px-3 font-bold uppercase tracking-wider">Price</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {items?.order_details?.map((item, index) => (
                                            <tr key={index} className={`border-b ${borderColor} ${darkMode ? 'hover:bg-gray-800/50' : 'hover:bg-gray-50'} transition-colors`}>
                                                <td className="py-3 px-3">
                                                    <p className={`font-semibold ${textPrimary}`}>{item?.product?.name}</p>
                                                </td>
                                                <td className={`py-3 px-3 ${textSecondary}`}>{item?.variation}</td>
                                                <td className="py-3 px-3 text-center">
                                                    <span className={`inline-flex items-center justify-center w-6 h-6 md:w-7 md:h-7 rounded-full text-xs font-bold ${highlightText} ${highlightBg}`}>
                                                        {item?.quantity}
                                                    </span>
                                                </td>
                                                <td className="py-3 px-3">
                                                    <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-semibold ${darkMode ? 'bg-blue-900/30 text-blue-300' : 'bg-blue-50 text-blue-700'}`}>
                                                        {formatPaymentType(item?.shipping_type)}
                                                    </span>
                                                </td>
                                                <td className="py-3 px-3 text-right font-bold">
                                                    <span className={textPrimary}>${parseFloat(item?.price || 0).toFixed(2)}</span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {/* Order Calculation Summary */}
                        <div className="mt-6 md:mt-8 pt-4 md:pt-6 border-t ${borderColor}">
                            <div className="max-w-md ml-auto space-y-2 md:space-y-3">
                                <div className="flex justify-between items-center text-xs md:text-sm py-2">
                                    <span className={`font-semibold ${textTertiary}`}>Subtotal</span>
                                    <span className={`font-bold ${textPrimary}`}>${parseFloat(items?.sub_total || 0).toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between items-center text-xs md:text-sm py-2">
                                    <span className={`font-semibold ${textTertiary}`}>Shipping</span>
                                    <span className={`font-medium ${textPrimary}`}>${parseFloat(items?.shipping_amount || 0).toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between items-center text-xs md:text-sm py-2">
                                    <span className={`font-semibold ${textTertiary}`}>Tax</span>
                                    <span className={`font-medium ${textPrimary}`}>${parseFloat(items?.tax || 0).toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between items-center text-xs md:text-sm py-2">
                                    <span className={`font-semibold ${textTertiary}`}>Coupon Discount</span>
                                    <span className="font-medium text-green-600">${parseFloat(items?.coupon_discount || 0).toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between items-center pt-3 md:pt-4 border-t-2 border-gray-700/30 dark:border-gray-300/30">
                                    <span className={`text-base md:text-lg font-bold ${textPrimary}`}>Total</span>
                                    <span className={`text-xl md:text-2xl font-bold ${highlightText}`}>${parseFloat(items?.grand_total || 0).toFixed(2)}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-col sm:flex-row gap-3 md:gap-4 justify-center mt-6 md:mt-8 hidden">
                        <button
                            onClick={handleTrackOrder}
                            className={`px-6 py-3 md:px-8 md:py-4 ${darkMode ? 'bg-gradient-to-r from-cyan-500 to-cyan-600' : 'bg-gradient-to-r from-cyan-600 to-cyan-700'} text-white font-bold rounded-lg md:rounded-xl hover:shadow-xl hover:scale-105 transition-all duration-200 text-sm md:text-base`}
                        >
                            Track My Order
                        </button>
                        <button
                            onClick={handleDownloadInvoice}
                            className={`px-6 py-3 md:px-8 md:py-4 ${darkMode ? 'bg-gray-800 text-gray-200' : 'bg-white text-gray-700'} font-bold rounded-lg md:rounded-xl border ${borderColor} hover:border-cyan-500 hover:text-cyan-600 hover:shadow-lg transition-all duration-200 text-sm md:text-base`}
                        >
                            Download Invoice
                        </button>
                        <button
                            onClick={handleContinueShopping}
                            className={`px-6 py-3 md:px-8 md:py-4 ${darkMode ? 'bg-gray-800 text-gray-200' : 'bg-white text-gray-700'} font-bold rounded-lg md:rounded-xl border ${borderColor} hover:border-green-500 hover:text-green-600 hover:shadow-lg transition-all duration-200 text-sm md:text-base`}
                        >
                            Continue Shopping
                        </button>
                    </div>

                    {/* Additional Info */}
                    <div className={`text-center mt-6 md:mt-8 pt-6 border-t hidden ${borderColor}`}>
                        <p className={`text-xs md:text-sm ${textTertiary}`}>
                            Need help? <button className={`font-medium ${darkMode ? 'text-cyan-400 hover:text-cyan-300' : 'text-cyan-600 hover:text-cyan-700'} underline underline-offset-2`}>Contact Support</button>
                        </p>
                        <p className={`text-xs ${textTertiary} mt-2`}>
                            Order updates will be sent to your registered email.
                        </p>
                    </div>
                </div>
            </section>

            <Footer darkMode={darkMode} />
        </div>
    );
}