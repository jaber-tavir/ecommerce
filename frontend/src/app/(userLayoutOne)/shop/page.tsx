"use client";
import { useState } from "react";
import Footer from "../components/layout/Footer";
import Header from "../components/layout/Header";
import ProductCard from "../components/ui/ProductCard";
import SidebarFilters from "../components/ui/SidebarFilters";
import { useTheme } from "../hooks/useTheme";
import Image from "next/image";
import "./../../tailwind.css";

// Mock Data for Products
const products = Array.from({ length: 16 }).map((_, i) => ({
    id: i,
    name: "French Muller Suit for Men's Clothes",
    price: (Math.random() * 500 + 100).toFixed(2),
    oldPrice: (Math.random() * 500 + 100).toFixed(2),
    discountPercent: i % 5 === 0 ? '-20%' : null,
    offerLabel: "$100.00 OFF",
    subtitle: "The ultimate sports and adventure watch.",
    img: `/images/product_${(i+1)%12}.png`,
    rating: Math.floor(Math.random() * 2) + 3,
    reviews: Math.floor(Math.random() * 100),
}));

export default function Home() {
    const { darkMode, toggleDarkMode, isLoaded } = useTheme();
    
    // Theme variables
    const themeClasses = darkMode
        ? "bg-[#0e1a1f] text-white"
        : "bg-white text-gray-900";
    
    const borderColor = darkMode ? "border-[#07B6CD]" : "border-[#07B6CD]";
    const textColor = darkMode ? "text-white" : "text-gray-900";
    const textMuted = darkMode ? "text-gray-300" : "text-gray-600";
    const paginationButton = (isActive) => 
        isActive 
            ? "bg-[#07B6CD] border-[#07B6CD] text-white"
            : darkMode 
                ? "border-gray-700 text-gray-300 hover:border-[#07B6CD] hover:text-[#07B6CD]"
                : "border-gray-300 text-gray-600 hover:border-[#07B6CD] hover:text-[#07B6CD]";

    if (!isLoaded) {
        return (
            <div className="min-h-screen bg-gray-100 flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#07B6CD]"></div>
            </div>
        );
    }

    return (
        <div className={`min-h-screen transition-colors duration-300 ${themeClasses}`}>
            <Header darkMode={darkMode} toggleDarkMode={toggleDarkMode} />

            {/* Page Title & Breadcrumbs */}
            <div className="px-4 md:px-6 lg:pl-60 mx-auto max-w-7xl border-b-[.6px] border-[#07B6CD] pb-4 pt-6">
                <h1 className={`text-2xl md:text-3xl font-bold mb-2 ${textColor}`}>
                    Men Clothes
                </h1>
                <p className={textMuted}>1,210 items found for "Men Clothes"</p>
            </div>

            {/* Main Content */}
            <section className="px-4 md:px-6">
                <div className="mx-auto max-w-7xl">
                    <div className="flex flex-col lg:flex-row">
                        {/* Sidebar Filters - Mobile Toggle */}
                        <div className="lg:hidden mb-4">
                            <details className="group">
                                <summary className={`cursor-pointer list-none p-4 rounded-lg ${darkMode ? "bg-[#1a2a32]" : "bg-gray-50"} border ${borderColor}`}>
                                    <div className="flex justify-between items-center">
                                        <span className={`font-semibold ${textColor}`}>Filters</span>
                                        <svg className="w-5 h-5 group-open:rotate-180 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                        </svg>
                                    </div>
                                </summary>
                                <div className="mt-2 p-4 border rounded-lg">
                                    <SidebarFilters darkMode={darkMode} />
                                </div>
                            </details>
                        </div>

                        {/* Sidebar - Desktop */}
                        <div className="hidden lg:block w-64 xl:w-72 pr-6 mt-4">
                            <SidebarFilters darkMode={darkMode} />
                        </div>

                        {/* Product Grid */}
                        <div className="flex-1 border-l-[.6px] lg:border-l-[.6px] border-[#07B6CD] p-4 md:p-6">
                            {/* Product Count & Sort - Mobile */}
                            

                            {/* Product Grid */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
                                {products.map((product) => (
                                    <ProductCard key={product.id} product={product} darkMode={darkMode} />
                                ))}
                            </div>

                            {/* Pagination */}
                            <div className="mt-8 md:mt-12 flex flex-wrap justify-center gap-2">
                                {[1, 2, 3, 4, '...', 12].map((page, i) => (
                                    <button 
                                        key={i} 
                                        className={`px-3 py-2 md:px-4 md:py-2 rounded-lg border transition-colors duration-300 ${paginationButton(page === 1)}`}
                                    >
                                        {page}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <Footer darkMode={darkMode} />
        </div>
    );
}