// pages/index.js
"use client";

import Image from "next/image";
import {
    ShoppingCart,
    Search,
    User,
    Heart,
    ChevronDown,
    UserRound,
    MapPin,
    Mail,
    Phone,
    ArrowLeft,
    ArrowRight,
    Star,
    Trash2,
    ChevronLeft,
    ChevronUp
} from "lucide-react";

import "./../../tailwind.css";
import EmptyCart from "../../../home_components/EmptyCart";
import { useState, useEffect } from "react";
import Header from "../components/layout/Header";
import { useTheme } from "../hooks/useTheme";
import Footer from "../components/layout/Footer";

import { useCartStore } from "../../../store/cartStore";
import { toast } from "react-hot-toast";

import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

import { getCookie } from "cookies-next";
import { useRouter } from "next/navigation";
import { checkQty } from "../../../utils/checkQty";
import ProductCard from "../components/ui/ProductCard";
import CartItem from "../components/ui/CartItem";
import Link from "next/link";
import { useIsDark } from "../hooks/useIsDark";

export default function Home() {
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

    const themeClasses = darkMode ? "bg-theme-dark text-primary-100" : "bg-gray-50 text-gray-900";
    const borderColor = darkMode ? "border-primary/15" : "border-gray-200";
    const textColor = darkMode ? "text-primary-100" : "text-gray-900";
    const textMuted = darkMode ? "text-white/50" : "text-gray-500";
    const cardBg = darkMode ? "bg-theme-card" : "bg-white";
    const inputBg = darkMode ? "bg-theme-dark" : "bg-gray-100";

    const { items, totalPrice, updateQuantity, removeFromCart, deleteCouponDiscount, couponDiscount, setCouponDiscount, couponId, setCouponId, deleteCouponId } = useCartStore();

    const router = useRouter();
    const [token, setToken] = useState<string | null>(null);
    // const [couponCode, setCouponCode] = useState("");
    // const [couponOpen, setCouponOpen] = useState(true);
    const [searchLoading, setSearchLoading] = useState(false);
    const [loading, setLoading] = useState(true);
    // const [couponData, setCouponData] = useState();
    const [randomProduct, setRandomProduct] = useState<any[]>();
    const [userData, setUserData] = useState<any>(null);

    const subtotal = totalPrice();

    const total = subtotal - couponDiscount;

    const showLoginToaster = () => {

        if (userData?.user_type == "customer" || !userData || userData === null || userData === undefined) {
            router.replace("/checkout");

        } else if (userData?.user_type == "seller" || userData?.user_type == "admin") {
            toast.error("Please login first as a customer");
        }

    }




    // console.log("items",items)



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



    useEffect(() => {
        const timer = setTimeout(() => setLoading(false), 1000);
        return () => clearTimeout(timer);
    }, []);


    // const increment = () => setQuantity((prev) => prev + 1);
    // const decrement = () => setQuantity((prev) => (prev > 1 ? prev - 1 : 1));

    useEffect(() => {

        const controller = new AbortController();

        const fetchData = async () => {
            setLoading(true);
            try {
                const res = await fetch(
                    `${process.env.NEXT_PUBLIC_API_URL}/common/fetch-random-product`,
                    {
                        // method: "POST",
                        method: "GET",
                        headers: {
                            "Content-Type": "application/json",
                            Authorization: `Bearer ${getCookie("token")}`,
                        },
                        signal: controller.signal,
                    }
                );

                if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);

                const json = await res.json();

                setRandomProduct(json?.data?.random_products);

                //  setPageData(json);
                //  setFlashDeal(json.data?.flashDeal[0]?.flashDeals)

            } catch (err: any) {
                if (err.name !== "AbortError") {
                    console.error("Failed to fetch categories:", err);
                }
            } finally {
                setLoading(false);
            }
        };

        fetchData();
        return () => controller.abort();
    }, []);


    if (isLoaded) {
        return (
            <div className={`min-h-screen flex items-center justify-center ${darkMode ? "bg-theme-dark" : "bg-gray-50"}`}>
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
        );
    }


    const updateQty = async (product_id: number, variant_id: number | undefined, delta: number) => {
        const item = items.find(i => i.product_id === product_id && i.variant_id === variant_id);
        if (!item) return;
        const newQty = Math.max(1, item.quantity + delta);

        const stock = await checkQty(newQty, variant_id);

        if (stock) {
            updateQuantity(product_id, newQty, variant_id);
            deleteCouponDiscount();
            deleteCouponId();
        }
    };


    return (
        <div className={`min-h-screen transition-colors duration-300 ${themeClasses}`}>
            <Header darkMode={darkMode} toggleDarkMode={""} />

            {/* Cart Section */}
            <section className="px-4 md:px-6 lg:px-8 xl:px-24 2xl:px-32 py-8">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Cart Items */}
                    <div className="lg:col-span-2">
                        <div className={`flex items-center gap-3 border-b ${borderColor} pb-4 mb-6`}>
                            <Link href="/" className={`p-2 rounded-xl transition ${darkMode ? "hover:bg-theme-card" : "hover:bg-gray-100"}`}>
                                <ChevronLeft size={22} className={textColor} />
                            </Link>
                            <div className="flex items-center gap-3">
                                <div className="w-1 h-7 rounded-full bg-primary"></div>
                                <h2 className={`text-2xl md:text-3xl font-bold ${textColor}`}>Shopping Cart</h2>
                            </div>
                        </div>

                        <div className={`${cardBg} border ${borderColor} hidden rounded-xl p-4 mb-6`}>
                            <h1 className="text-primary text-xl font-semibold mb-2">
                                Free Delivery for Node Meta Members
                            </h1>
                            <p className={textMuted}>
                                Become a Node Member to get fast and free delivery.{" "}
                                <a href="#" className="underline text-primary">Join Us</a>{" "}
                                or{" "}
                                <a href="#" className="underline text-primary">Sign In</a>
                            </p>
                        </div>

                        {/* Cart Item List with Skeleton */}
                        <div>
                            {loading ? (
                                // Skeleton Loading Items
                                <>
                                    {[1, 2, 3].map((i) => (
                                        <div key={i} className="border-b p-4">
                                            <div className="flex gap-4">
                                                <Skeleton height={90} width={90} />

                                                <div className="flex-1">
                                                    <Skeleton height={20} width="60%" />
                                                    <Skeleton height={15} width="40%" className="mt-2" />
                                                    <Skeleton height={15} width="50%" className="mt-2" />
                                                </div>

                                                <div className="flex flex-col items-end justify-between">
                                                    <Skeleton height={30} width={80} />
                                                    <Skeleton circle height={30} width={30} />
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </>
                            ) : items.length === 0 ? (

                                <EmptyCart />

                            ) : (
                                items?.map((item) => (

                                    <CartItem key={item.id} item={item} darkMode={darkMode} updateQty={updateQty} removeFromCart={removeFromCart} />
                                ))
                            )}
                        </div>
                    </div>

                    {/* Order Summary */}
                    <div className="lg:col-span-1">
                        <div className="sticky top-8">
                            {loading ? (
                                <div className={`rounded-2xl border ${borderColor} ${cardBg} p-6 space-y-4`}>
                                    <Skeleton height={28} width="60%" />
                                    {[1, 2, 3, 4].map((i) => (
                                        <div key={i} className="flex justify-between">
                                            <Skeleton width={100} height={18} />
                                            <Skeleton width={70} height={18} />
                                        </div>
                                    ))}
                                    <Skeleton height={44} className="mt-4" />
                                    <Skeleton height={36} />
                                </div>
                            ) : (
                                <div className={`rounded-2xl border ${borderColor} ${cardBg} p-6`}>
                                    <div className={`flex items-center gap-3 border-b ${borderColor} pb-4 mb-5`}>
                                        <div className="w-1 h-6 rounded-full bg-primary"></div>
                                        <h2 className={`text-2xl font-bold ${textColor}`}>Order Summary</h2>
                                    </div>

                                    <div className="space-y-3 mb-6">
                                        <div className="flex justify-between">
                                            <p className={textMuted}>Subtotal</p>
                                            <p className={`font-medium ${textColor}`}>${Number(subtotal).toFixed(2)}</p>
                                        </div>
                                        <div className="flex justify-between">
                                            <p className={textMuted}>Coupon Discount</p>
                                            <p className="text-emerald-500 font-medium">-${couponDiscount}</p>
                                        </div>
                                        <div className="flex justify-between">
                                            <p className={textMuted}>Shipping</p>
                                            <p className={textMuted}>$0.00</p>
                                        </div>
                                        <div className={`flex justify-between border-t ${borderColor} pt-3`}>
                                            <p className={`text-lg font-bold ${textColor}`}>Grand Total</p>
                                            <p className="text-lg font-bold text-primary">${Number(total).toFixed(2)}</p>
                                        </div>
                                    </div>

                                    {items.length > 0 && (
                                        <button onClick={showLoginToaster} className="w-full py-3 rounded-xl bg-primary hover:bg-primary/90 text-white font-semibold shadow-lg shadow-primary/20 transition-all">
                                            Proceed to Checkout
                                        </button>
                                    )}

                                    <Link href="/" className={`w-full flex items-center justify-center gap-2 mt-3 py-2 text-sm font-medium rounded-xl transition ${darkMode ? "text-white/50 hover:text-primary-100" : "text-gray-500 hover:text-gray-900"}`}>
                                        <ChevronLeft size={16} />
                                        Continue Shopping
                                    </Link>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </section>

            {/* Recently Viewed */}
            <section className={`px-4 md:px-6 lg:px-8 xl:px-24 2xl:px-32 py-8 border-t ${borderColor}`}>
                <div className="flex justify-between items-center mb-6">
                    <div className="flex items-center gap-3">
                        <div className="w-1 h-6 rounded-full bg-primary"></div>
                        <h3 className={`text-2xl font-bold ${textColor}`}>You May Also Like</h3>
                    </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {loading ? (
                        [...Array(5)].map((_, i) => (
                            <div key={i} className={`border ${borderColor} p-3 rounded-2xl ${cardBg}`}>
                                <Skeleton height={80} className="mb-3" />
                                <Skeleton height={15} width="70%" />
                                <Skeleton height={15} width="40%" className="mt-2" />
                            </div>
                        ))
                    ) : (


                        randomProduct?.map((p, index) => (

                            <ProductCard product={p} darkMode={darkMode} idx={index} />
                        ))
                    )}
                </div>
            </section>

            <Footer darkMode={darkMode} />
        </div>
    );
}
