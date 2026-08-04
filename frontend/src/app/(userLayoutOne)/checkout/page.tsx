// pages/index.js
"use client";
import Image from "next/image";
import {
    ShoppingCart, Search, User, Heart, ChevronDown, UserRound, MapPin, Mail, Phone, Instagram, Linkedin, Twitter, Facebook, ArrowLeft, ArrowRight, Star, Trash2, ChevronLeft,
    ChevronUp, CreditCard
} from "lucide-react";
import "./../../tailwind.css";
import React, { useState, useEffect } from "react";
import { useTheme } from "../hooks/useTheme";
import Header from "../components/layout/Header";
import Footer from "../components/layout/Footer";
import { useCartStore } from "../../../store/cartStore";
import AvatarImage from "../../../components/AvatarImage";
import Select from "react-select";
import Link from "next/link";
import StripePayment from "../../../components/payments/StripePayment";
import { toast } from "react-hot-toast";
import { getCookie } from "cookies-next";
import { useIsDark } from "../hooks/useIsDark";

export default function Home() {
    const { items, totalPrice, updateQuantity, removeFromCart, couponDiscount, setCouponDiscount, couponId, setCouponId, checkoutData, setCheckoutData, shippingCost, setShippingCost, paymentType, setPaymentType, deleteCouponDiscount, authToken, setAuthToken } = useCartStore();
    const [isShippingActive, setIsShippingActive] = useState(false);
    const [reload, setReload] = useState(0);
    const [quantity, setQuantity] = useState(1);
    // const { darkMode, toggleDarkMode, isLoaded } = useTheme();
    const darkMode = useIsDark();
    const [isLoaded, setIsLoaded] = useState(true);
    useEffect(() => {
        const timer = setTimeout(() => {
            setIsLoaded(false);
        }, 500);

        return () => clearTimeout(timer);
    }, []);
    const [token, setToken] = useState<string | null>(null);
    // Location states
    const [couponData, setCouponData] = useState<any>(null);
    const [couponCode, setCouponCode] = useState("");
    const [couponOpen, setCouponOpen] = useState(true);
    const [countries, setCountries] = useState<any[]>([]);
    const [states, setStates] = useState<any[]>([]);
    const [cities, setCities] = useState<any[]>([]);
    const [paymentInformation, setPaymentInformation] = useState([]);
    const [loading, setLoading] = useState(true);
    const [orderToken, setOrderToken] = useState<string | null>(null);
    // const [authToken, setAuthToken] = useState<string | null>(null);
    const [userData, setUserData] = useState<any>(null);
    const [searchLoading, setSearchLoading] = useState(false);
    const formattedItems = items.map(i => `${i.name} x${i.quantity}`).join(" → ");
    const [paymentDetails] = useState({
        amount: Number(totalPrice()) + Number(shippingCost) - Number(couponDiscount),
        productName: formattedItems,
        currency: 'bdt',
        // customerEmail: 'customer@example.com'
    });

    useEffect(() => {
        const savedToken = getCookie("token") as string | undefined;
        setToken(savedToken ?? null);
        const login_user = getCookie("loginUser") as string | undefined;
        let parsedUser = null;
        try {
            parsedUser = login_user ? JSON.parse(login_user) : null;
        } catch (e) {
            parsedUser = null;
        }
        setUserData(parsedUser || null);
    }, []);

    // Form data state
    const [formData, setFormData] = useState({
        first_name: "",
        last_name: "",
        address: "",
        postal_code: "",
        phone: "",
        country_id: "",
        country: "",
        state_id: "",
        state: "",
        city_id: "",
        city: "",
        payment_method: "",
    });


    let payload = {
        customer: {
            ...formData,
        },
        cart: items.map((i) => ({
            product_id: i.product_id,
            variant_id: i.variant_id,
            qty: i.quantity,
            price: i.price,
        })),
        payment_type: paymentType,
        shipping_cost: shippingCost,
        subtotal: totalPrice(),
        coupon_id: couponId,
        discount: couponDiscount,
        order_token: orderToken,
        auth_token: authToken,
        total: Number(totalPrice()) + Number(shippingCost) - Number(couponDiscount),
    };

    useEffect(() => {
        if (!orderToken) {
            const token = Math.random().toString(36).substring(2, 12);
            setOrderToken(token);
        }

        if (!authToken) {

            const auth_token = Math.random().toString(36).substring(2, 18);
            setAuthToken(auth_token);
        }


    }, [orderToken, authToken]);

    // console.log('auth_token',authToken)
    useEffect(() => {
        const controller = new AbortController();
        setLoading(true);
        const fetchData = async () => {
            try {
                const res = await fetch(
                    `${process.env.NEXT_PUBLIC_API_URL
                    }/payment-methods/information`,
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
                const data = await res.json();
                setPaymentInformation(data)
            } catch (err: any) {
                if (err.name !== "AbortError") {
                    console.error("Failed to fetch items:", err);
                }
            } finally {
                setLoading(false);
            }
        };

        fetchData();

        return () => {
            controller.abort();
        };
    }, [reload]);


    const handlePay = async () => {
        setLoading(true);
        try {
            // Validate input
            const amount = Number(totalPrice()) + Number(shippingCost) - Number(couponDiscount);
            if (!amount || amount <= 0) {
                throw new Error('Invalid payment amount');
            }

            // Make API request
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/payment-methods/create-paypal-order`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${getCookie("token")}`,
                },
                body: JSON.stringify({
                    amount: amount,
                    orderPayload: payload,
                    currency: "USD", // Add currency
                    productName: formattedItems // Add product info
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
                deleteCouponDiscount();
            } catch (urlError) {
                throw new Error('Invalid PayPal approval URL');
            }

            // Redirect to PayPal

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

    const handleCashOnDelivery = async (e) => {
        e.preventDefault();
        try {
            setLoading(true);
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/orders/checkout-confirm`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${getCookie("token")}`,
                },
                body: JSON.stringify(payload),
            });

            const data = await res.json();
            if (!res.ok) {
                throw new Error(data?.error || data?.message);
            }
            deleteCouponDiscount();
            toast.success(data.message);
            window.location.href = `/payment/success/${data.order_token}`;
        } catch (error) {
            // Handle error
            console.error('Cash on Delivery order failed:', error);
            toast.error(error.message);
        }
        finally {
            setLoading(false);
        }
    };

    const handleZeprapay = async () => {
        setLoading(true);
        try {
            // Validate input
            const amount = Number(totalPrice()) + Number(shippingCost) - Number(couponDiscount);
            if (!amount || amount <= 0) {
                throw new Error('Invalid payment amount');
            }

            // Make API request
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/payment-methods/create-zeprapay-order`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${getCookie("token")}`,
                },
                body: JSON.stringify({
                    amount: amount,
                    orderPayload: payload,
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
            if (!data.url) {
                throw new Error('Invalid response from server: missing approvalUrl');
            }

            // Validate URL before redirecting
            try {
                new URL(data.url);
                deleteCouponDiscount();
            } catch (urlError) {
                throw new Error('Invalid Zeprapay approval URL');
            }

            // Redirect to PayPal

            window.location.href = data.url;

        } catch (error) {
            let userMessage = 'Payment failed. Please try again.';
            userMessage = error.message || userMessage;
            toast.error(userMessage);
        }
        finally {
            setLoading(false);
        }
    };

    const isFormValid =
        formData.phone.trim() !== "" &&
        formData.address.trim() !== "" &&
        formData.first_name.trim() !== "" &&
        formData.last_name.trim() !== "" &&
        formData.postal_code !== "" &&
        formData.country_id !== "" &&
        formData.state_id !== "" &&
        formData.payment_method !== ""

    // ---------------- Form Data ----------------
    const [shippingData, setShippingData] = useState({
        price: 0,
        extra_price: 0,
        after_weight: 0,
    });

    useEffect(() => {
        const controller = new AbortController();


        const { country_id, state_id } = formData;

        // skip if not selected
        if (!country_id || !state_id) return;

        const payload = {
            country_id,
            state_id,
        };

        const fetchShippingCharge = async () => {
            setLoading(true);
            try {
                const res = await fetch(
                    `${process.env.NEXT_PUBLIC_API_URL}/common/get-shipping-charge-state-base`,
                    {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json",
                        },
                        body: JSON.stringify(payload),
                        signal: controller.signal,
                    }
                );


                const json = await res.json();
                if (!res.ok) throw new Error(json.error);
                if (json == null) throw new Error("Shipping configuration not found");
                setShippingData({
                    price: json?.price,
                    extra_price: json?.extra_price,
                    after_weight: json?.after_weight,
                });


            } catch (err: any) {
                if (err.name !== "AbortError") {
                    toast.error(err.message);

                }
            } finally {
                setLoading(false);
            }
        };

        fetchShippingCharge();

        return () => controller.abort();
    }, [formData.country_id, formData.state_id]);

    useEffect(() => {

        if (items.length === 0) {
            setShippingCost(0);
            setIsShippingActive(false);
            return;
        }


        const summary = items.reduce((acc: any, item) => {
            if (item.shipping_type === "free_shipping") return acc;

            if (!acc[item.seller_id]) {
                acc[item.seller_id] = { seller_id: item.seller_id, total_products: 0, total_weight: 0 };
            }

            acc[item.seller_id].total_products += 1;
            acc[item.seller_id].total_weight += item.weight * item.quantity;
            return acc;
        }, {});

        const groupedSellers = Object.values(summary).map((item: any) => ({
            ...item,
            total_weight: parseFloat(item.total_weight.toFixed(2)),
        }));

        const basePrice = shippingData.price || 0;
        const extraPrice = shippingData.extra_price || 0;
        const baseWeight = shippingData.after_weight || 0;

        let totalShippingCost = 0;
        groupedSellers.forEach((seller: any) => {
            const weight = seller.total_weight;
            if (weight <= baseWeight) totalShippingCost += basePrice;
            else totalShippingCost += basePrice + (weight - baseWeight) * extraPrice;
        });

        setShippingCost(Number(totalShippingCost.toFixed(2)));

        //   console.log('weight ,baseWeight',total_weight)

        const allFreeShipping = items.every((item) => item.shipping_type === "free_shipping");
        setIsShippingActive(allFreeShipping || totalShippingCost > 0);

    }, [items, shippingData]);


    // Fetch countries on mount
    useEffect(() => {
        fetchData("countries").then(setCountries);
    }, []);

    const fetchData = async (endpoint: string, body = {}) => {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/get/${endpoint}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: Object.keys(body).length ? JSON.stringify(body) : undefined,
        });
        const json = await res.json();
        return json.map((d: any) => ({
            value: d.id,
            label: `${d.name}`,
        }));
    };

    // Handle form input changes
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };



    // console.log('shippingData is ,items', shippingData);
    // console.log('items data', items, formData);
    // Theme variables
    const themeClasses = darkMode
        ? "bg-theme-dark text-primary-100"
        : "bg-gray-50 text-gray-900";

    const borderColor = darkMode ? "border-primary/15" : "border-gray-200";
    const textColor = darkMode ? "text-primary-100" : "text-gray-900";
    const textMuted = darkMode ? "text-white/50" : "text-gray-500";
    const cardBg = darkMode ? "bg-theme-card" : "bg-white";
    const inputBg = darkMode ? "bg-theme-dark" : "bg-gray-100";
    const inputText = darkMode ? "text-primary-100" : "text-gray-900";
    const inputBorder = darkMode ? "border-primary/30" : "border-gray-300";

    const subtotal = totalPrice();
    const total = subtotal - couponDiscount;

    // Custom styles for react-select based on theme
    const selectStyles = {
        control: (base: any, state: any) => ({
            ...base,
            backgroundColor: darkMode ? "#1A0A12" : "#f3f4f6",
            borderColor: state.isFocused ? "#5C0632" : (darkMode ? "rgba(92,6,50,0.3)" : "#d1d5db"),
            color: darkMode ? "#f3e8ee" : "#1f2937",
            "&:hover": {
                borderColor: darkMode ? "rgba(92,6,50,0.5)" : "#9ca3af",
            },
            boxShadow: state.isFocused ? "0 0 0 2px rgba(92,6,50,0.25)" : "none",
            borderRadius: "0.75rem",
        }),
        menu: (base: any) => ({
            ...base,
            backgroundColor: darkMode ? "#2C1020" : "#f9fafb",
            borderColor: darkMode ? "rgba(92,6,50,0.2)" : "#e5e7eb",
            borderRadius: "0.75rem",
            border: `1px solid ${darkMode ? "rgba(92,6,50,0.2)" : "#e5e7eb"}`,
        }),
        option: (base: any, state: any) => ({
            ...base,
            backgroundColor: state.isFocused
                ? (darkMode ? "rgba(92,6,50,0.2)" : "#f3e8ee")
                : "transparent",
            color: darkMode ? "#f3e8ee" : "#1f2937",
        }),
        singleValue: (base: any) => ({
            ...base,
            color: darkMode ? "#f3e8ee" : "#1f2937",
        }),
        input: (base: any) => ({
            ...base,
            color: darkMode ? "#f3e8ee" : "#1f2937",
        }),
        placeholder: (base: any) => ({
            ...base,
            color: darkMode ? "rgba(243,232,238,0.4)" : "#9ca3af",
        }),
    };

    if (isLoaded) {
        return (
            <div className={`min-h-screen flex items-center justify-center ${darkMode ? "bg-theme-dark" : "bg-gray-50"}`}>
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
        );
    }


    const handleApplyCoupon = async () => {
        if (!userData || userData.user_type !== 'customer') {
            toast.error("Please login as a customer");
            return;
        }

        setSearchLoading(true);
        const controller = new AbortController();

        const payload = {
            cart_items: items,
        };

        try {
            const res = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL}/users/coupon/${couponCode}/apply`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${getCookie("token")}`,
                    },
                    body: JSON.stringify(payload),
                    signal: controller.signal,
                }
            );

            // First check if response is ok
            if (!res.ok) {
                // Try to get error message from backend
                let errorMessage = 'Failed to apply coupon';

                try {
                    const errorData = await res.json();
                    errorMessage = errorData.error || errorData.message || `HTTP error: ${res.status}`;
                } catch {
                    // If response is not JSON
                    errorMessage = res.statusText || `HTTP error: ${res.status}`;
                }

                throw new Error(errorMessage);
            }

            const json = await res.json();
            console.log("coupon response:", json);

            // Check for any error indicators in successful response
            if (json.error) {
                toast.error(json.error);
                return;
            }

            if (json.check_coupon_use) {
                toast.error("This coupon has already been used");
                return;
            }

            // Set the discount from backend
            setCouponDiscount(json.final_discount || 0);
            setCouponData({
                calculated_discount: json.final_discount || 0,
                coupon_id: json.id,
                coupon_code: json.code,
                coupon_type: json.type,
            });

            setCouponId(json.id);

            // Use message from backend or default
            toast.success(json.message || "Coupon applied successfully!");

        } catch (err: any) {
            if (err.name !== "AbortError") {
                console.error("Coupon apply error:", err);
                // Show error to user
                toast.error(err.message || "Failed to apply coupon");

                // Reset coupon state on error
                setCouponDiscount(0);
                setCouponData(null);
                setCouponId(null);
            }
        } finally {
            setSearchLoading(false);
        }
    };

    // console.log("couponData", couponData);

    return (
        <div className={`min-h-screen transition-colors duration-300 ${themeClasses}`}>
            <Header darkMode={darkMode} toggleDarkMode={""} />

            {/* Checkout Section */}
            <section className="px-4 md:px-6 lg:px-8 xl:px-16 2xl:px-24 py-8">
                <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
                    {/* Checkout Form - Left Side */}
                    <div className="mt-8 lg:mt-14 col-span-3">
                        <div className={`flex items-center gap-3 border-b ${borderColor} pb-4 mb-6`}>
                            <Link href="/cart" className={`p-2 rounded-xl transition ${darkMode ? "hover:bg-theme-card" : "hover:bg-gray-100"}`}>
                                <ChevronLeft size={22} className={textColor} />
                            </Link>
                            <div className="flex items-center gap-3">
                                <div className="w-1 h-7 rounded-full bg-primary"></div>
                                <h2 className={`text-2xl md:text-3xl lg:text-4xl font-bold ${textColor}`}>
                                    Checkout
                                </h2>
                            </div>
                        </div>

                        {/* Progress Steps */}
                        <div className="max-w-7xl mx-auto">
                            <div className="flex flex-col relative">
                                {/* Vertical Line */}
                                <div className="absolute left-3 transform -translate-x-1/2 top-4 bottom-0 w-0.5 bg-primary/30"></div>

                                <div className="relative z-10 space-y-10">
                                    {/* Shipping Step */}
                                    <div className="flex space-x-4">
                                        <div className={`w-6 h-6 rounded-full border-4 border-primary ${darkMode ? "bg-theme-dark" : "bg-white"}`}>
                                            <div style={{ margin: "2px" }} className="w-3 h-3 flex justify-center items-center bg-primary rounded-full"></div>
                                        </div>
                                        <div className="flex-1">
                                            <h1 className={`text-xl md:text-2xl font-semibold ${textColor}`}>
                                                Shipping Information
                                            </h1>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                                                <input
                                                    type="text"
                                                    name="first_name"
                                                    value={formData.first_name}
                                                    onChange={handleChange}
                                                    className={`${inputBg} border ${inputBorder} p-3 px-4 ${inputText} rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-transparent transition-all duration-300`}
                                                    placeholder="First Name"
                                                />
                                                <input
                                                    type="text"
                                                    name="last_name"
                                                    value={formData.last_name}
                                                    onChange={handleChange}
                                                    className={`${inputBg} border ${inputBorder} p-3 px-4 ${inputText} rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-transparent transition-all duration-300`}
                                                    placeholder="Last Name"
                                                />

                                                {/* Country */}
                                                <div className="col-span-2">
                                                    <Select
                                                        options={countries}
                                                        value={countries.find(c => c.value === formData.country_id) || null}
                                                        onChange={async (selected) => {
                                                            setFormData(prev => ({
                                                                ...prev,
                                                                country_id: selected?.value || "",
                                                                country: selected?.label || "",
                                                                state_id: "",
                                                                state: "",
                                                                city_id: "",
                                                                city: "",
                                                            }));
                                                            if (selected) {
                                                                const statesData = await fetchData("states", { country_id: selected.value });
                                                                setStates(statesData);
                                                            } else {
                                                                setStates([]);
                                                            }
                                                            setCities([]);
                                                        }}
                                                        placeholder="Select Country"
                                                        isClearable
                                                        styles={selectStyles}
                                                        className="react-select-container"
                                                        classNamePrefix="react-select"
                                                    />
                                                </div>

                                                <input
                                                    type="text"
                                                    name="address"
                                                    value={formData.address}
                                                    onChange={handleChange}
                                                    placeholder="Address"
                                                    className={`col-span-2 ${inputBg} border ${inputBorder} p-3 px-4 ${inputText} rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-transparent transition-all duration-300`}
                                                />

                                                {/* State */}
                                                <div>
                                                    <Select
                                                        options={states}
                                                        value={states.find(s => s.value === formData.state_id) || null}
                                                        onChange={async (selected) => {
                                                            setFormData(prev => ({
                                                                ...prev,
                                                                state_id: selected?.value || "",
                                                                state: selected?.label || "",
                                                                city_id: "",
                                                                city: "",
                                                            }));
                                                            if (selected) {
                                                                const citiesData = await fetchData("cities", { state_id: selected.value });
                                                                setCities(citiesData);
                                                            } else {
                                                                setCities([]);
                                                            }
                                                        }}
                                                        placeholder="Select State"
                                                        isClearable
                                                        styles={selectStyles}
                                                        className="react-select-container"
                                                        classNamePrefix="react-select"
                                                    />
                                                </div>

                                                {/* City */}
                                                <div>
                                                    <Select
                                                        options={cities}
                                                        value={cities.find(c => c.value === formData.city_id) || null}
                                                        onChange={(selected) => {
                                                            setFormData(prev => ({
                                                                ...prev,
                                                                city_id: selected?.value || "",
                                                                city: selected?.label || "",
                                                            }));
                                                        }}
                                                        placeholder="Select City"
                                                        isClearable
                                                        styles={selectStyles}
                                                        className="react-select-container"
                                                        classNamePrefix="react-select"
                                                    />
                                                </div>

                                                <input
                                                    type="text"
                                                    name="postal_code"
                                                    value={formData.postal_code}
                                                    onChange={handleChange}
                                                    placeholder="Postal Code"
                                                    className={`${inputBg} border ${inputBorder} p-3 px-4 ${inputText} rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-transparent transition-all duration-300`}
                                                />
                                                <input
                                                    type="text"
                                                    name="phone"
                                                    value={formData.phone}
                                                    onChange={handleChange}
                                                    placeholder="Phone Number"
                                                    className={`${inputBg} border ${inputBorder} p-3 px-4 ${inputText} rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-transparent transition-all duration-300`}
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Payment Step */}
                                    <div className="flex space-x-4">
                                        <div className={`w-6 h-6 rounded-full border-4 border-primary/40 ${darkMode ? "bg-theme-dark" : "bg-white"}`}>
                                            {/* Empty circle for inactive step */}
                                        </div>

                                        <div className="flex-1">
                                            <h1 className={`text-xl md:text-2xl font-semibold ${textColor}`}>
                                                Payment Method
                                            </h1>
                                            <div className="flex flex-wrap gap-2 mt-4">
                                                {paymentInformation?.map((item, index) => (
                                                    <>
                                                        <label
                                                            className={`flex items-center p-3 rounded-xl cursor-pointer transition border
                                                                ${darkMode ? "hover:bg-theme-card border-primary/15" : "hover:bg-gray-100 border-gray-200"}
                                                                ${formData.payment_method === item?.name ? "bg-primary/10 border-primary" : ""}
                                                            `}
                                                        >
                                                            <input
                                                                type="radio"
                                                                name="payment"
                                                                value={item?.name}
                                                                className="hidden"
                                                                onChange={(e) => {
                                                                    setFormData((prev) => ({
                                                                        ...prev,
                                                                        payment_method: e.target.value,
                                                                    }));
                                                                    setPaymentType(e.target.value);
                                                                }}
                                                                checked={formData.payment_method === item?.name}
                                                            />
                                                            <img src={`/images/${item?.name}.png`} height={60} width={60} alt={item?.name} />
                                                        </label>
                                                    </>
                                                ))}




                                                {/* COD */}
                                                <label
                                                    className={`flex items-center p-3 rounded-xl cursor-pointer transition border    ${darkMode ? "hover:bg-theme-card border-primary/15" : "hover:bg-gray-100 border-gray-200"}
    ${formData.payment_method === "cash_on_delivery" ? "bg-primary/10 border-primary" : ""}
  `}
                                                >
                                                    <input
                                                        type="radio"
                                                        name="payment"
                                                        value="cash_on_delivery"
                                                        className="hidden"
                                                        onChange={(e) => {
                                                            setFormData((prev) => ({
                                                                ...prev,
                                                                payment_method: e.target.value,
                                                            }));
                                                            setPaymentType(e.target.value);
                                                        }}
                                                        checked={formData.payment_method === "cash_on_delivery"}
                                                    />
                                                    <img src="/images/cod.png" height={60} width={60} alt="COD" />
                                                </label>

                                            </div>



                                            {/* Card Details (shown when credit card is selected) */}
                                            <div className="mt-6 space-y-4 hidden">
                                                <h3 className={`font-semibold ${textColor}`}>Card Details</h3>
                                                <input
                                                    type="text"
                                                    placeholder="Card Number"
                                                    className={`w-full ${inputBg} border ${inputBorder} p-3 px-4 ${inputText} rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-transparent transition-all duration-300`}
                                                />
                                                <div className="grid grid-cols-2 gap-4">
                                                    <input
                                                        type="text"
                                                        placeholder="Expiry Date"
                                                        className={`${inputBg} border ${inputBorder} p-3 px-4 ${inputText} rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-transparent transition-all duration-300`}
                                                    />
                                                    <input
                                                        type="text"
                                                        placeholder="CVV"
                                                        className={`${inputBg} border ${inputBorder} p-3 px-4 ${inputText} rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-transparent transition-all duration-300`}
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Order Summary - Right Side */}
                    <div className={`lg:border-l ${borderColor} lg:pl-6 pt-8 lg:pt-14 col-span-2`}>
                        <div className="sticky top-8">
                            <div className={`flex items-center gap-3 border-b ${borderColor} pb-4 mb-6`}>
                                <div className="w-1 h-6 rounded-full bg-primary"></div>
                                <h2 className={`text-2xl md:text-3xl font-bold ${textColor}`}>
                                    Order Summary
                                </h2>
                            </div>

                            {/* Order Items */}
                            <div className="max-h-auto overflow-y-auto mb-6">
                                <div className="space-y-4">
                                    {items?.map((product) => (
                                        <div key={product.id} className={`border-b ${borderColor} pb-4 last:border-b-0`}>
                                            <div className="flex gap-4 items-center">
                                                {/* Product Image */}
                                                <div className="flex-shrink-0">
                                                    <div className={`rounded-xl p-2 border ${borderColor} ${cardBg}`}>
                                                        <AvatarImage
                                                            src={
                                                                product?.image
                                                                    ? `${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${product.image}`
                                                                    : "/assets/img/placeholder.jpg"
                                                            }
                                                            fallbackSrc="/assets/img/placeholder.jpg"
                                                            alt={product.name}
                                                            className="w-16 h-16 object-contain"
                                                        />
                                                    </div>
                                                </div>

                                                {/* Product Details */}
                                                <div className="flex-1">
                                                    <h3 className={`font-semibold text-lg line-clamp-1 ${textColor}`}>
                                                        {product.name}
                                                    </h3>
                                                    <p className={`text-sm ${textMuted} line-clamp-1`}>
                                                        {product.subtitle}
                                                    </p>
                                                    <p className={`text-sm ${textMuted}`}>
                                                        {product.variant === undefined ? '' : `${product.variant} |`} Qty {product.quantity}
                                                    </p>
                                                </div>

                                                {/* Price and Actions */}
                                                <div className="flex flex-col items-end justify-between">
                                                    <p className={`text-lg font-semibold ${textColor}`}>
                                                        ${Number(product.price * product.quantity).toFixed(2)}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Pricing Breakdown */}
                            <div className="space-y-3 mb-6">
                                <div className="flex justify-between items-center">
                                    <p className={textMuted}>Subtotal</p>
                                    <p className={`font-medium ${textColor}`}>${Number(subtotal).toFixed(2)}</p>
                                </div>
                                {!couponDiscount ? (
                                    <div
                                        className="flex justify-between items-center py-2 cursor-pointer select-none"
                                        onClick={() => setCouponOpen(!couponOpen)}
                                    >
                                        <span className="font-medium">Add a coupon</span>
                                        {couponOpen ? (
                                            <ChevronUp className={`w-4 h-4 ${textColor}`} />
                                        ) : (
                                            <ChevronDown className={`w-4 h-4 ${textColor}`} />
                                        )}
                                    </div>
                                ) : (
                                    <div className="flex justify-between items-center py-2">
                                        <p className="font-semibold text-green-500">Coupon applied</p>


                                        <button
                                            onClick={() => {
                                                deleteCouponDiscount();
                                                setCouponData(null);
                                                setCouponCode("");

                                            }}
                                            className="text-red-500 hover:text-red-700 font-semibold"
                                        >
                                            Remove
                                        </button>
                                    </div>
                                )}

                                {/* Show input if coupon not applied */}
                                {!couponDiscount && couponOpen && (
                                    <div className={`py-4 border-t ${borderColor} flex items-center gap-2`}>
                                        <input
                                            type="text"
                                            placeholder="Enter coupon code"
                                            value={couponCode}
                                            onChange={(e) => setCouponCode(e.target.value)}
                                            className={`border ${borderColor} rounded-xl px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-primary/30 ${darkMode ? "bg-theme-dark text-primary-100" : "bg-gray-100 text-gray-900"}`}
                                        />
                                        <button
                                            onClick={handleApplyCoupon}
                                            className="bg-primary hover:bg-primary/90 text-white px-4 py-2 rounded-xl font-semibold whitespace-nowrap"
                                        >
                                            Apply
                                        </button>
                                    </div>
                                )}

                                <div className="flex justify-between items-center">
                                    <p className={textMuted}>Coupon Discount</p>
                                    <p className="text-green-500 font-medium">-${couponDiscount}</p>
                                </div>
                                <div className="flex justify-between items-center">
                                    <p className={textMuted}>Shipping</p>
                                    <p className={textMuted}>${shippingCost}</p>
                                </div>
                                <div className={`flex justify-between items-center border-t ${borderColor} pt-3`}>
                                    <p className={`text-lg font-bold ${textColor}`}>Grand Total</p>
                                    <p className="text-lg font-bold text-primary">${(Number(subtotal) + Number(shippingCost) - Number(couponDiscount)).toFixed(2)}
                                    </p>
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="space-y-4">
                                {items.length > 0 && isFormValid && (
                                    formData.payment_method === "paypal" ? (
                                        <button
                                            onClick={handlePay}
                                            disabled={loading}
                                            className="w-full py-3 rounded-xl bg-primary hover:bg-primary/90 text-white font-semibold transition shadow-lg shadow-primary/20 disabled:opacity-60"
                                        >
                                            {loading ? "Processing..." : "Place Order"}
                                        </button>
                                    ) : formData.payment_method === "cash_on_delivery" ? (
                                        <button
                                            onClick={handleCashOnDelivery}
                                            disabled={loading}
                                            className="w-full py-3 rounded-xl bg-primary hover:bg-primary/90 text-white font-semibold transition shadow-lg shadow-primary/20 disabled:opacity-60"
                                        >
                                            {loading ? "Processing..." : "Place Order"}
                                        </button>
                                    ) : formData.payment_method === "zeprapay" ? (
                                        <button
                                            onClick={handleZeprapay}
                                            disabled={loading}
                                            className="w-full py-3 rounded-xl bg-primary hover:bg-primary/90 text-white font-semibold transition shadow-lg shadow-primary/20 disabled:opacity-60"
                                        >
                                            {loading ? "Processing..." : "Place Order"}
                                        </button>
                                    ) : (
                                        <StripePayment
                                            amount={paymentDetails.amount}
                                            productName={paymentDetails.productName}
                                            currency={paymentDetails.currency}
                                            customerEmail={paymentDetails?.customerEmail || ''}
                                            orderPayload={payload}
                                            checkoutData={formData}
                                            darkMode={darkMode}
                                            className="w-full py-3 rounded-xl bg-primary hover:bg-primary/90 text-white font-semibold transition shadow-lg shadow-primary/20"
                                        />
                                    )
                                )}

                                {/* {items.length > 0 && isFormValid && (
                                    formData.payment_method === "paypal" ? (
                                        <button
                                            onClick={handlePay}
                                            className={`w-full py-3 rounded-lg font-semibold transition ${darkMode
                                                ? "bg-[#07B6CD] hover:bg-[#0595a8] text-black"
                                                : "bg-[#07B6CD] hover:bg-[#0595a8] text-black"
                                                }`}
                                        >
                                            Place Order
                                        </button>
                                    ) : (
                                        <StripePayment
                                            amount={paymentDetails.amount}
                                            productName={paymentDetails.productName}
                                            currency={paymentDetails.currency}
                                            customerEmail={paymentDetails?.customerEmail || ''}
                                            orderPayload={payload}
                                            checkoutData={formData}
                                            className={`w-full py-3 rounded-lg font-semibold transition ${darkMode
                                                ? "bg-[#07B6CD] hover:bg-[#0595a8] text-black"
                                                : "bg-[#07B6CD] hover:bg-[#0595a8] text-black"
                                                }`}
                                        />

                                    )
                                )} */}



                                <Link href="/" className={`w-full flex items-center justify-center gap-2 py-2 text-sm font-medium rounded-xl transition ${darkMode ? "text-white/50 hover:text-primary-100" : "text-gray-500 hover:text-gray-900"}`}>
                                    <ChevronLeft size={16} />
                                    Continue Shopping
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <Footer darkMode={darkMode} />
        </div>
    );
}