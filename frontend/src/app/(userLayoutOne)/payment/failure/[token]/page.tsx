"use client";
import React, { useEffect, useState } from "react";
import { XCircle, AlertTriangle, RefreshCw, CreditCard, Shield, ArrowLeft, Home, Phone, Mail, Clock } from "lucide-react";

import { useRouter, useParams } from "next/navigation";
import { toast } from "react-hot-toast";
import "./../../../../tailwind.css"; // Adjust path as needed
import { useTheme } from "../../../hooks/useTheme";
import Header from "../../../components/layout/Header";
import Footer from "../../../components/layout/Footer";
import { getCookie } from "cookies-next";
import { useIsDark } from "../../../hooks/useIsDark";
export default function PaymentFailurePage() {
    // const { darkMode, toggleDarkMode, isLoaded } = useTheme();
    const darkMode = useIsDark();
    const [isLoaded, setIsLoaded] = useState(true);
    useEffect(() => {
        const timer = setTimeout(() => {
            setIsLoaded(false);
        }, 500);

        return () => clearTimeout(timer);
    }, []);
    const router = useRouter();
    const params = useParams();
    const [loading, setLoading] = useState(true);
    const [items, setItems] = useState<any>({});
    const { token } = params;
    useEffect(() => {
        if (!token) return;

        const controller = new AbortController();
        setLoading(true);

        const fetchData = async () => {
            try {
                const res = await fetch(
                    `${process.env.NEXT_PUBLIC_API_URL}/payment-methods/failure`,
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
                    // toast.error("Failed to fetch items");
                }
            } finally {
                setLoading(false);
            }
        };

        fetchData();

        return () => controller.abort();
    }, [token]);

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

    const errorBg = darkMode
        ? "bg-red-900/20 border-red-800"
        : "bg-red-50 border-red-200";

    const errorText = darkMode
        ? "text-red-300"
        : "text-red-700";

    const errorIconBg = darkMode
        ? "bg-red-900/40"
        : "bg-red-100";

    const warningBg = darkMode
        ? "bg-yellow-900/20 border-yellow-800"
        : "bg-yellow-50 border-yellow-200";

    const warningText = darkMode
        ? "text-yellow-300"
        : "text-yellow-700";

    const primaryButton = darkMode
        ? "bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white"
        : "bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white";

    const secondaryButton = darkMode
        ? "bg-gray-800 hover:bg-gray-700 text-gray-200 border border-gray-700"
        : "bg-white hover:bg-gray-50 text-gray-700 border border-gray-300";

    const supportBg = darkMode
        ? "bg-blue-900/20 border-blue-800"
        : "bg-blue-50 border-blue-200";

    const supportText = darkMode
        ? "text-blue-300"
        : "text-blue-700";

    // Mock data for demonstration
    const orderDetails = {
        orderId: "ORD-789456",
        orderDate: "15/12/2023, 02:45 PM",
        amount: "$2,599.00",
        paymentMethod: "Credit Card (Visa)",
        failureReason: "Insufficient funds",
        transactionId: "TXN-789456123",
        items: [
            { name: "iPhone 17 Pro Max", price: "$1,599.00", qty: 1 },
            { name: "Wool mouliné jacket", price: "$899.00", qty: 1 }
        ]
    };

    // Common failure reasons with solutions
    const commonIssues = [
        {
            issue: "Insufficient funds",
            solution: "Check your account balance or try a different payment method"
        },
        {
            issue: "Card declined",
            solution: "Contact your bank or use a different card"
        },
        {
            issue: "Network error",
            solution: "Check your internet connection and try again"
        },
        {
            issue: "Expired card",
            solution: "Update your card details or use a different payment method"
        }
    ];

    // Support options
    const supportOptions = [
        { icon: Phone, title: "Call Support", contact: items?.settings?.support_phone || "", available: "24/7" },
        { icon: Mail, title: "Email Support", contact: items?.settings?.support_email || "", available: "Within 24 hours" },
        { icon: Clock, title: "Live Chat", contact: "Available on website", available: "Always" }
    ];

    const handleRetryPayment = () => {
        toast.loading("Redirecting to payment...");
        // In real implementation, this would redirect to payment page
        setTimeout(() => {
            toast.dismiss();
            toast.error("Payment retry simulation");
        }, 1500);
    };

    const handleUseDifferentMethod = () => {
        router.push("/checkout/payment");
        toast.success("Redirecting to payment methods");
    };

    const handleBackToCart = () => {
        router.push("/cart");
        toast.success("Returning to cart");
    };

    const handleGoHome = () => {
        router.push("/");
        toast.success("Going to homepage");
    };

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

    if (isLoaded) {
        return (
            <div className={`min-h-screen flex items-center justify-center ${darkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
                <div className="flex flex-col items-center gap-4">
                    <div className={`animate-spin rounded-full h-12 w-12 border-b-2 ${darkMode ? 'border-red-500' : 'border-red-600'}`}></div>
                    <p className={darkMode ? "text-gray-300" : "text-gray-600"}>Loading...</p>
                </div>
            </div>
        );
    }

    return (
        <div className={`min-h-screen transition-colors duration-500 ${themeClasses}`}>
            <Header darkMode={darkMode} toggleDarkMode={""} />

            <section className="px-4 py-8 md:px-6 md:py-12 mt-4 md:mt-8">
                <div className="mx-auto max-w-4xl">

                    {items?.order?.code && items?.order?.date ? (<>
                        {/* Error Header */}
                        <div className="text-center mb-8 md:mb-12 animate-fade-in">
                            <div className={`inline-flex items-center justify-center w-16 h-16 md:w-20 md:h-20 rounded-full mb-4 md:mb-6 shadow-lg ${darkMode ? 'bg-gradient-to-br from-red-700 to-red-800' : 'bg-gradient-to-br from-red-500 to-red-600'}`}>
                                <XCircle className="w-8 h-8 md:w-10 md:h-10 text-white" strokeWidth={2.5} />
                            </div>
                            <h1 className={`text-2xl md:text-4xl font-bold mb-2 ${textPrimary}`}>
                                Payment Failed
                            </h1>
                            <p className={`text-base md:text-lg ${textSecondary}`}>
                                We couldn&apos;t process your payment. Please try again.
                            </p>
                        </div>

                        {/* Main Error Card */}
                        <div className={`${containerBg} rounded-xl md:rounded-2xl shadow-lg p-4 md:p-6 mb-6 ${borderColor} border`}>
                            {/* <div className={`rounded-lg md:rounded-xl p-4 md:p-6 mb-4 md:mb-6 ${errorBg} border`}>
                            <div className="flex items-start gap-3 md:gap-4">
                                <div className={`w-10 h-10 md:w-12 md:h-12 rounded-lg md:rounded-xl flex items-center justify-center flex-shrink-0 ${errorIconBg}`}>
                                    <AlertTriangle className={`w-5 h-5 md:w-6 md:h-6 ${errorText}`} />
                                </div>
                                <div className="flex-1">
                                    <h3 className={`text-lg md:text-xl font-bold mb-1 ${errorText}`}>
                                        Payment Declined
                                    </h3>
                                    <p className={`text-sm md:text-base ${errorText} opacity-90`}>
                                        Your payment was declined by the bank. Reason: <span className="font-semibold">{orderDetails.failureReason}</span>
                                    </p>
                                    <p className={`text-xs md:text-sm mt-2 ${errorText} opacity-80`}>
                                        Transaction ID: <span className="font-mono">{orderDetails.transactionId}</span>
                                    </p>
                                </div>
                            </div>
                        </div> */}

                            {/* Order Summary */}
                            <div className="mb-6">
                                <h3 className={`font-bold ${textPrimary} text-lg md:text-xl mb-4 pb-2 border-b ${borderColor}`}>
                                    Order Summary
                                </h3>
                                <div className="grid md:grid-cols-2 gap-4 md:gap-6">
                                    <div className="space-y-3">
                                        <div className="flex justify-between items-center py-2 border-b border-gray-700/30 dark:border-gray-300/30">
                                            <span className={`text-sm font-semibold ${textTertiary}`}>Order ID:</span>
                                            <span className={`text-sm font-medium ${textPrimary}`}>{items?.order?.code}</span>
                                        </div>
                                        <div className="flex justify-between items-center py-2 border-b border-gray-700/30 dark:border-gray-300/30">
                                            <span className={`text-sm font-semibold ${textTertiary}`}>Order Date:</span>
                                            <span className={`text-sm font-medium ${textPrimary}`}>{formattedDate(items?.order?.date)}</span>
                                        </div>
                                    </div>
                                    <div className="space-y-3">
                                        <div className="flex justify-between items-center py-2 border-b border-gray-700/30 dark:border-gray-300/30">
                                            <span className={`text-sm font-semibold ${textTertiary}`}>Total Amount:</span>
                                            <span className={`text-base font-bold ${textPrimary}`}>{items?.order?.grand_total}</span>
                                        </div>
                                        <div className="flex justify-between items-center py-2 border-b border-gray-700/30 dark:border-gray-300/30">
                                            <span className={`text-sm font-semibold ${textTertiary}`}>Payment Method:</span>
                                            <span className={`text-sm font-medium ${textPrimary}`}>{formatPaymentType(items?.order?.payment_type)}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Items List */}
                            <div className="mb-6">
                                <h4 className={`font-semibold ${textPrimary} text-base md:text-lg mb-3`}>Items in Order:</h4>
                                <div className="space-y-2">
                                    {items?.order?.order_details?.map((item, index) => (
                                        <div key={index} className={`flex justify-between items-center p-3 rounded-lg ${darkMode ? 'bg-gray-800/50' : 'bg-gray-50'}`}>
                                            <div>
                                                <p className={`font-medium ${textPrimary}`}>{item?.product?.name}</p>
                                                <p className={`text-xs ${textTertiary}`}>Quantity: {item.quantity}</p>
                                            </div>
                                            <span className={`font-semibold ${textPrimary}`}>{item.price}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Common Issues & Solutions */}
                        {/* <div className={`${containerBg} rounded-xl md:rounded-2xl shadow-lg p-4 md:p-6 mb-6 ${borderColor} border`}>
                        <div className="flex items-center gap-3 mb-4">
                            <div className={`w-10 h-10 md:w-12 md:h-12 rounded-lg md:rounded-xl ${darkMode ? 'bg-yellow-900/30' : 'bg-yellow-100'} flex items-center justify-center flex-shrink-0`}>
                                <AlertTriangle className={`w-5 h-5 md:w-6 md:h-6 ${warningText}`} />
                            </div>
                            <div>
                                <h3 className={`font-bold ${textPrimary} text-lg md:text-xl`}>Common Issues & Solutions</h3>
                                <p className={`text-sm ${textSecondary}`}>Quick fixes for common payment problems</p>
                            </div>
                        </div>

                        <div className="grid sm:grid-cols-2 gap-3 md:gap-4">
                            {commonIssues.map((issue, index) => (
                                <div key={index} className={`p-3 md:p-4 rounded-lg ${warningBg} border`}>
                                    <div className="flex items-start gap-2">
                                        <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 ${darkMode ? 'bg-yellow-900/50' : 'bg-yellow-200'}`}>
                                            <span className={`text-xs font-bold ${warningText}`}>{index + 1}</span>
                                        </div>
                                        <div>
                                            <p className={`font-semibold text-sm md:text-base mb-1 ${warningText}`}>
                                                {issue.issue}
                                            </p>
                                            <p className={`text-xs md:text-sm ${warningText} opacity-90`}>
                                                {issue.solution}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div> */}

                        {/* Security Assurance */}
                        {/* <div className={`${containerBg} rounded-xl md:rounded-2xl shadow-lg p-4 md:p-6 mb-6 ${borderColor} border`}>
                        <div className="flex items-center gap-3 mb-4">
                            <div className={`w-10 h-10 md:w-12 md:h-12 rounded-lg md:rounded-xl ${darkMode ? 'bg-green-900/30' : 'bg-green-100'} flex items-center justify-center flex-shrink-0`}>
                                <Shield className={`w-5 h-5 md:w-6 md:h-6 ${darkMode ? 'text-green-400' : 'text-green-600'}`} />
                            </div>
                            <div>
                                <h3 className={`font-bold ${textPrimary} text-lg md:text-xl`}>Your Security is Our Priority</h3>
                                <p className={`text-sm ${textSecondary}`}>Rest assured, your information is protected</p>
                            </div>
                        </div>

                        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
                            <div className={`p-3 md:p-4 rounded-lg ${darkMode ? 'bg-gray-800/50' : 'bg-gray-50'}`}>
                                <p className={`text-xs ${textTertiary} mb-1`}>Data Encryption</p>
                                <p className={`text-sm font-medium ${textPrimary}`}>256-bit SSL encryption</p>
                            </div>
                            <div className={`p-3 md:p-4 rounded-lg ${darkMode ? 'bg-gray-800/50' : 'bg-gray-50'}`}>
                                <p className={`text-xs ${textTertiary} mb-1`}>PCI Compliance</p>
                                <p className={`text-sm font-medium ${textPrimary}`}>Level 1 certified</p>
                            </div>
                            <div className={`p-3 md:p-4 rounded-lg ${darkMode ? 'bg-gray-800/50' : 'bg-gray-50'}`}>
                                <p className={`text-xs ${textTertiary} mb-1`}>No Card Storage</p>
                                <p className={`text-sm font-medium ${textPrimary}`}>We don&apos;t store card details</p>
                            </div>
                        </div>
                    </div> */}

                        {/* Support Section */}
                        <div className={`${containerBg} rounded-xl md:rounded-2xl shadow-lg p-4 md:p-6 mb-6 ${supportBg} border`}>
                            <div className="flex items-center gap-3 mb-4">
                                <div className={`w-10 h-10 md:w-12 md:h-12 rounded-lg md:rounded-xl ${darkMode ? 'bg-blue-900/30' : 'bg-blue-100'} flex items-center justify-center flex-shrink-0`}>
                                    <Phone className={`w-5 h-5 md:w-6 md:h-6 ${supportText}`} />
                                </div>
                                <div>
                                    <h3 className={`font-bold ${textPrimary} text-lg md:text-xl`}>Need Help?</h3>
                                    <p className={`text-sm ${textSecondary}`}>Our support team is here to assist you</p>
                                </div>
                            </div>

                            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
                                {supportOptions.map((option, index) => (
                                    <div key={index} className={`p-3 md:p-4 rounded-lg ${darkMode ? 'bg-blue-900/20' : 'bg-white'} border ${borderColor}`}>
                                        <div className="flex items-start gap-2 mb-2">
                                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${darkMode ? 'bg-blue-900/40' : 'bg-blue-100'}`}>
                                                <option.icon className={`w-4 h-4 ${supportText}`} />
                                            </div>
                                            <div>
                                                <p className={`font-semibold text-sm ${textPrimary}`}>{option.title}</p>
                                                <p className={`text-xs ${textTertiary}`}>Available: {option.available}</p>
                                            </div>
                                        </div>
                                        <p className={`text-sm font-medium ${supportText} mt-2`}>{option.contact}</p>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Action Buttons */}
                        {/* <div className="flex flex-col sm:flex-row gap-3 md:gap-4 mb-8">
                        <button
                            onClick={handleRetryPayment}
                            className={`flex-1 px-6 py-3 md:px-8 md:py-4 ${primaryButton} font-bold rounded-lg md:rounded-xl hover:shadow-xl hover:scale-105 transition-all duration-200 text-sm md:text-base flex items-center justify-center gap-2`}
                        >
                            <RefreshCw className="w-4 h-4 md:w-5 md:h-5" />
                            Retry Payment
                        </button>
                        <button
                            onClick={handleUseDifferentMethod}
                            className={`flex-1 px-6 py-3 md:px-8 md:py-4 ${secondaryButton} font-bold rounded-lg md:rounded-xl hover:shadow-lg transition-all duration-200 text-sm md:text-base flex items-center justify-center gap-2`}
                        >
                            <CreditCard className="w-4 h-4 md:w-5 md:h-5" />
                            Try Different Method
                        </button>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3 md:gap-4">
                        <button
                            onClick={handleBackToCart}
                            className={`flex-1 px-6 py-3 md:px-8 md:py-4 ${secondaryButton} font-bold rounded-lg md:rounded-xl hover:shadow-lg transition-all duration-200 text-sm md:text-base flex items-center justify-center gap-2`}
                        >
                            <ArrowLeft className="w-4 h-4 md:w-5 md:h-5" />
                            Back to Cart
                        </button>
                        <button
                            onClick={handleGoHome}
                            className={`flex-1 px-6 py-3 md:px-8 md:py-4 ${secondaryButton} font-bold rounded-lg md:rounded-xl hover:shadow-lg transition-all duration-200 text-sm md:text-base flex items-center justify-center gap-2`}
                        >
                            <Home className="w-4 h-4 md:w-5 md:h-5" />
                            Go to Homepage
                        </button>
                    </div> */}

                        {/* Important Notice */}
                        {/* <div className={`mt-8 pt-6 border-t ${borderColor}`}>
                        <div className={`text-center ${textTertiary}`}>
                            <p className="text-xs md:text-sm mb-2">
                                <span className="font-semibold">Note:</span> Your order has been saved but not confirmed. 
                                Complete the payment within <span className="font-bold text-yellow-600">30 minutes</span> to secure your items.
                            </p>
                            <p className="text-xs">
                                If you believe this is an error, please contact our support team immediately.
                            </p>
                        </div>
                    </div> */}
                    </>
                    ) : (
                        <>
                            <div className="flex flex-col items-center justify-center py-12 text-center">
                                <div className={`w-16 h-16 rounded-full ${textSecondary} flex items-center justify-center mb-4`}>
                                    <svg xmlns="http://www.w3.org/2000/svg"
                                        className={`w-8 h-8 ${textSecondary}`}
                                        fill="none" viewBox="0 0 24 24"
                                        stroke="currentColor">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"
                                            d="M15 12H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                </div>

                                <p className={` ${textSecondary} text-lg`}>No content available for this page.</p>
                                <p className={` ${textSecondary} mt-1 text-sm`}>Please check back later.</p>
                            </div>
                        </>
                    )}


                </div>
            </section>

            <Footer darkMode={darkMode} />
        </div>
    );
}