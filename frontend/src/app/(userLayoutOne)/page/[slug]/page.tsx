// pages/index.js
"use client";
import Image from "next/image";
import { BadgeCheck, TruckElectric, Truck, ShoppingBag, CreditCard, MapPin, ShoppingCart, HandCoins, Check, Calendar, User, Phone, Mail } from 'lucide-react';
import "./../../../tailwind.css";
import { useTheme } from "../../hooks/useTheme";
import Header from "../../components/layout/Header";
import Footer from "../../components/layout/Footer";
import React, { useState, useEffect } from "react";
import { toast } from "react-hot-toast";
import { useRouter, useParams } from "next/navigation";
import { getCookie } from "cookies-next";
import { useIsDark } from "../../hooks/useIsDark";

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
    const { slug } = params;
    const [items, setItems] = useState<any>({});
    const [loading, setLoading] = useState(true);


    useEffect(() => {
        if (!slug) return;

        const controller = new AbortController();
        setLoading(true);

        const fetchData = async () => {
            try {
                const res = await fetch(
                    `${process.env.NEXT_PUBLIC_API_URL}/common/get-page-info/${slug}`,
                    {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json",

                        },
                        signal: controller.signal,
                    }
                );

                if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);

                const data = await res.json();
                setItems(data);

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
    }, [slug]);

    function slugToTitle(slug) {
        return slug
            .split("-")            // ["about", "us"]
            .map(word => word.charAt(0).toUpperCase() + word.slice(1)) // ["About", "Us"]
            .join(" ");            // "About Us"
    }


    if (isLoaded) {
        return (
            <div className={`min-h-screen flex items-center justify-center ${darkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
                <div className="flex flex-col items-center gap-4">
                    <div className={`animate-spin rounded-full h-12 w-12 border-b-2 ${darkMode ? 'border-cyan-500' : 'border-cyan-600'}`}></div>
                    <p className={darkMode ? "text-gray-300" : "text-gray-600"}>Loading page details...</p>
                </div>
            </div>
        );
    }

    return (
        <div className={`min-h-screen transition-colors duration-500 ${themeClasses}`}>
            <Header darkMode={darkMode} toggleDarkMode={""} />

            <section className="px-4 py-8 md:px-6 md:py-12 mt-4 md:mt-8">
                <div className="mx-auto max-w-7xl">


                    {/* Order Summary Section */}
                    <div className={`${containerBg} rounded-xl md:rounded-2xl shadow-lg p-4 md:p-6 lg:p-8 mb-6 ${borderColor} border`}>
                        <h3 className={`font-bold ${textPrimary} text-lg md:text-xl mb-4 md:mb-6 pb-2 md:pb-3 border-b ${borderColor}`}>
                            {slugToTitle(slug)}
                        </h3>
                        {items?.content ? (
                            <div
                                dangerouslySetInnerHTML={{ __html: items?.content }}
                                className="prose"
                            />

                        ) : (
                            // <p className={textSecondary}>No content available for this page.</p>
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
                        )}
                    </div>
                    {/* <div className="max-w-4xl mx-auto mt-10">
                        <div className="rounded-2xl bg-white shadow-lg border border-gray-200 p-8">
                            <h2 className="text-2xl font-semibold text-gray-900 mb-4">About Us</h2>
                            <div className="border-b border-gray-200 mb-6"></div>

                            <div className="flex flex-col items-center justify-center py-12 text-center">
                                <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4">
                                    <svg xmlns="http://www.w3.org/2000/svg"
                                        className="w-8 h-8 text-gray-400"
                                        fill="none" viewBox="0 0 24 24"
                                        stroke="currentColor">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"
                                            d="M15 12H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                </div>

                                <p className="text-gray-600 text-lg">No content available for this page.</p>
                                <p className="text-gray-400 mt-1 text-sm">Please check back later.</p>
                            </div>
                        </div>
                    </div> */}



                </div>
            </section>

            <Footer darkMode={darkMode} />
        </div>
    );
}