// pages/index.js
"use client";
import Image from "next/image";
import { ShoppingCart, Search, User, Heart, ChevronDown, UserRound, MapPin, Mail, Phone, Instagram, Linkedin, Twitter, Facebook, ArrowLeft, ArrowRight, Star } from "lucide-react";
import "./../../../tailwind.css";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/navigation";
import { Navigation, Autoplay, Pagination } from "swiper/modules";
import { useState, useEffect, useRef } from "react";
import Header from "../../components/layout/Header";
import { useTheme } from "../../hooks/useTheme";
import Footer from "../../components/layout/Footer";

import { Eye, EyeOff } from "lucide-react";
import { Toaster, toast } from "react-hot-toast";
import { getCookie, setCookie } from "cookies-next";
import Link from "next/link";
import { useIsDark } from "../../hooks/useIsDark";

export default function Home() {

    const [showPassword, setShowPassword] = useState(false);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [token, setToken] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const savedToken = getCookie("token");
        setToken(savedToken ? savedToken.toString() : null);
        // console.log("token:", savedToken);
    }, []);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        if (loading) return;

        setLoading(true);
        setError(null);

        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password }),
            });

            const data = await res.json();
            if (data.token) {
                setCookie("token", data.token);
                setCookie("loginUser", JSON.stringify(data.user));
                toast.success("Login successfully");

                console.log(' Login user', data)
                if (data?.user?.user_type === "admin") {
                    window.location.replace("/admin");
                } else if (data.user.user_type === "seller") {
                    window.location.replace("/seller");
                } else if (data.user.user_type === "rider") {

					typeof window !== "undefined" && window.location.replace("/rider");
                    
				} else if (data.user.user_type === "customer") {
                    window.location.replace("/");
                    //   setTimeout(() => {
                    //       window.location.reload();
                    //     }, 700);

                } else {
                    window.location.replace("/");
                }
            } else {
                setError("Invalid email or password!");
                toast.error("Invalid email or password!");
            }
        } catch (err) {
            toast.error("Something went wrong");
            setError("Something went wrong");
        } finally {
            setLoading(false);
        }
    };

    const prevRef = useRef<HTMLButtonElement>(null);
    const nextRef = useRef<HTMLButtonElement>(null);
    // const { darkMode, toggleDarkMode, isLoaded } = useTheme();
    const darkMode = useIsDark();
    // Theme variables
    const themeClasses = darkMode
        ? "bg-[#0e1a1f] text-white"
        : "bg-white text-gray-900";

    const containerBg = darkMode ? "bg-[#011F23]" : "bg-gray-50";
    const borderColor = darkMode ? "border-none border-[#07B6CD]" : "border border-[#07B6CD]";
    const inputBg = darkMode ? "bg-[#002F35]" : "bg-white";
    const inputText = darkMode ? "text-[#07B6CD]" : "text-[#07B6CD]";
    const textColor = darkMode ? "text-white" : "text-gray-900";
    const socialButtonBg = darkMode ? "bg-[#000000]" : "bg-white";
    const socialButtonText = darkMode ? "text-[#07B6CD]" : "text-[#07B6CD]";
    const dividerColor = darkMode ? "border-[#07B6CD]" : "border-[#07B6CD]";



    return (
        <div className={`min-h-screen transition-colors duration-300 ${themeClasses}`}>
            <Header darkMode={darkMode} toggleDarkMode={""} />

            {/* Login Section */}
            <section className="px-4 md:px-6 lg:px-8 xl:px-16 2xl:px-24 py-8 md:py-12">
                <div className={`grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6 ${containerBg} border ${borderColor} rounded-lg md:rounded-xl items-center overflow-hidden`}>
                    {/* Image Section */}
                    <div className="hidden lg:block">
                        <img src="/images/1.webp" className="w-full h-full object-cover" alt="" />
                    </div>

                    {/* Login Form Section - Exact same design structure */}
                    <div className="m-4 md:m-6 flex flex-col gap-4 md:gap-6">
                        <h1 className={`text-2xl md:text-3xl font-semibold ${textColor}`}>Sign In </h1>

                        <form onSubmit={handleLogin} className="flex flex-col gap-6 md:gap-8">
                            {/* Email Input */}
                            <input
                                type="email"
                                className={`${inputBg}  ${borderColor} p-2 md:p-3 px-4 ${inputText} rounded-md focus:outline-none focus:ring-2 focus:ring-[#07B6CD] focus:border-[#07B6CD] transition-all duration-300`}
                                placeholder="Email or Username"
                                name='email'
                                id='email'
                                autoComplete='off'
                                value={email}
                                required
                                onChange={(e) => setEmail(e.target.value)}
                            />

                            {/* Password Input with Forgot Link */}
                            <div className="flex flex-col gap-2">
                                <input
                                    type="password"
                                    className={`${inputBg}  ${borderColor} p-2 md:p-3 px-4 ${inputText} rounded-md focus:outline-none focus:ring-2 focus:ring-[#07B6CD] focus:border-[#07B6CD] transition-all duration-300`}
                                    placeholder="Password"
                                    name='password'
                                    id='password'
                                    value={password}
                                    required
                                    onChange={(e) => setPassword(e.target.value)}
                                />
                                <Link href="/user/forgot-password" className="underline text-sm text-[#07B6CD] ml-auto">
                                    Forgot Password?
                                </Link>
                            </div>

                            {/* Login Button */}
                            <button className="p-2 md:p-3 bg-[#07B6CD] rounded-lg font-semibold text-[#000000] hover:bg-[#0595a8] transition-colors duration-300">
                                <button
                                    type='submit'
                                    disabled={loading}
                                    className='w-full   font-bold text-sm rounded-none focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 flex items-center justify-center'>
                                    {loading && (
                                        <span className='animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2'></span>
                                    )}
                                    {loading ? "Logging in..." : "Login"}
                                </button>
                            </button>
                        </form>

                        {/* Divider with "Or" */}
                        <div className="grid grid-cols-[1fr_auto_1fr] items-center hidden">
                            <div className={`border-t ${dividerColor}`}></div>
                            <div className="px-4 text-[#07B6CD] font-semibold">Or</div>
                            <div className={`border-t ${dividerColor}`}></div>
                        </div>

                        {/* Social Login Buttons */}
                        <button
                            style={{ fontFamily: "Inter" }}
                            className={`p-2 md:p-3 ${socialButtonBg} ${socialButtonText} hidden rounded-lg font-semibold border ${borderColor} hover:opacity-90 transition-opacity duration-300`}
                        >
                            Login with Google
                        </button>

                        <button
                            style={{ fontFamily: "Inter" }}
                            className={`p-2 md:p-3 ${socialButtonBg} ${socialButtonText} hidden rounded-lg font-semibold border ${borderColor} hover:opacity-90 transition-opacity duration-300`}
                        >
                            Login with Facebook
                        </button>

                        {/* Bottom Divider */}
                        <div className={`border-t ${dividerColor}`}></div>

                        {/* Registration Link */}
                        <p className={`text-center ${textColor}`}>
                            Don't have an account yet?{" "}
                            <Link  href="/vendor/registration" className="font-semibold text-[#07B6CD] underline hover:no-underline">
                                Register
                            </Link>
                        </p>
                    </div>
                </div>

                {/* Mobile Image - Show only on small screens */}
                <div className="lg:hidden mt-6">
                    <img src="/images/38.png" className="w-full rounded-lg border border-[#07B6CD]" alt="" />
                </div>
            </section>

            {/* Footer */}
            <Footer darkMode={darkMode} />
        </div>
    );
}