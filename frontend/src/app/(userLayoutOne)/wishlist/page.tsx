// pages/index.js
"use client";
import Image from "next/image";
import { ShoppingCart, Search, User, Heart, ChevronDown, UserRound, MapPin, Mail, Phone, Instagram, Linkedin, Twitter, Facebook, ArrowLeft, ArrowRight, Star, Trash2, ChevronLeft } from "lucide-react";
import "./../../tailwind.css";
import { useState } from "react";
import { useTheme } from "../hooks/useTheme";
import Header from "../components/layout/Header";
import Footer from "../components/layout/Footer";

export default function Home() {
    const [quantity, setQuantity] = useState(1);
    const { darkMode, toggleDarkMode, isLoaded } = useTheme();

    // Theme variables
    const themeClasses = darkMode
        ? "bg-[#0e1a1f] text-white"
        : "bg-white text-gray-900";

    const borderColor = darkMode ? "border-gray-400" : "border-gray-300";
    const textColor = darkMode ? "text-white" : "text-gray-900";
    const textMuted = darkMode ? "text-gray-300" : "text-gray-600";
    const cardBg = darkMode ? "bg-[#0e1a1f]" : "bg-white";
    const quantityBg = darkMode ? "" : "";
    const quantityHover = darkMode ? "hover:bg-gray-700" : "hover:bg-gray-200";
    const quantityText = darkMode ? "text-white" : "text-gray-900";

    const increment = () => setQuantity(prev => prev + 1);
    const decrement = () => setQuantity(prev => (prev > 1 ? prev - 1 : 1));

    const relatedProducts = [
        {
            id: 1,
            name: "iPhone Pro Max",
            price: "$1,399.00",
            subtitle: "Apple",
            img: "/images/18.jpg",
            variant: "Silver | 258",
            stock: "In Stock"
        },
        {
            id: 2,
            name: "iPhone 17",
            img: "/images/19.jpg",
            price: "$1,199.00",
            subtitle: "Apple",
            variant: "Silver | 258",
            stock: "In Stock"
        },
        {
            id: 3,
            name: "Apple Watch Ultra 3",
            img: "/images/20.jpg",
            price: "$899.00",
            subtitle: "Apple",
            variant: "Silver | 258",
            stock: "In Stock"
        },
        {
            id: 4,
            name: "iPhone Air Pro",
            img: "/images/21.png",
            price: "$1,399.00",
            subtitle: "Apple",
            variant: "Silver | 258",
            stock: "In Stock"
        },
        {
            id: 5,
            name: "MacBook Pro",
            img: "/images/18.jpg",
            price: "$2,199.00",
            subtitle: "Apple",
            variant: "Silver | 258",
            stock: "In Stock"
        },
    ];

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

            {/* Wishlist Section */}
            <section className="px-4 md:px-6 lg:px-8 xl:px-16 2xl:px-24 py-8 md:py-12">
                {/* Header */}
                <div className="flex items-center gap-2 font-semibold mb-6 md:mb-8">
                    <button className={`p-1 rounded-full transition ${darkMode ? "hover:bg-gray-800" : "hover:bg-gray-200"}`}>
                        <ChevronLeft size={32} className={textColor} />
                    </button>
                    <h2 className={`text-2xl md:text-3xl lg:text-4xl font-bold ${textColor}`}>
                        Wishlist
                    </h2>
                </div>

                {/* Wishlist Items */}
                <div className="max-w-7xl mx-auto">
                    <div className="flex flex-col ">
                        {relatedProducts.map((product) => (
                            <div key={product.id}>
                                <article className={` relative overflow-hidden h-full border-b ${borderColor} ${cardBg} `}>
                                    <div className="p-4 md:p-6 h-full grid grid-cols-1 lg:grid-cols-6 items-center gap-4 md:gap-6">
                                        {/* Product Info */}
                                        <div className="flex gap-4 items-start col-span-2">
                                            <div className="bg-white rounded-lg p-2 md:p-3 border border-gray-300 flex-shrink-0">
                                                <img
                                                    src={product.img}
                                                    alt={product.name}
                                                    className="w-16 h-16 md:w-20 md:h-20 object-contain"
                                                />
                                            </div>
                                            <div className="flex flex-col gap-1 md:gap-2">
                                                <h3 className={`font-semibold text-lg md:text-xl line-clamp-1 ${textColor}`}>
                                                    {product.name}
                                                </h3>
                                                <p className={`text-sm md:text-base line-clamp-1 ${textMuted}`}>
                                                    {product.subtitle}
                                                </p>
                                                <p className={`text-sm ${textMuted}`}>
                                                    {product.variant}
                                                </p>
                                            </div>
                                        </div>

                                        {/* Quantity and Price */}
                                        <div className="flex items-center gap-4">
                                            <div className="flex border-[0.4px] border-[#07B6CD] rounded-lg overflow-hidden">
                                                <button
                                                    onClick={decrement}
                                                    className={`px-3 md:px-4 py-2 ${quantityBg} ${quantityText} ${quantityHover} transition`}
                                                >
                                                    -
                                                </button>
                                                <div className={`px-4 py-2 min-w-12 text-center ${quantityBg} ${quantityText}`}>
                                                    {quantity}
                                                </div>
                                                <button
                                                    onClick={increment}
                                                    className={`px-3 md:px-4 py-2 ${quantityBg} ${quantityText} ${quantityHover} transition`}
                                                >
                                                    +
                                                </button>
                                            </div>
                                        </div>
                                        <p className={`text-base md:text-lg font-semibold ${textColor}`}>
                                            {product.price}
                                        </p>
                                        <p className={`text-base md:text-lg ${product.stock === "In Stock" ? "text-green-500" : "text-red-500"}`}>
                                            {product.stock}
                                        </p>
                                        {/* <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-center justify-between gap-4 col-span-2">
                                           
                                            <div className="flex gap-4 md:gap-6">
                                            </div>
                                        </div> */}

                                        {/* Actions */}
                                        <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-center justify-between gap-4 col-span-1">
                                            <button className="w-full sm:w-auto bg-[#07B6CD] text-black px-4 md:px-6 py-1 md:py-2 rounded-lg font-medium hover:bg-[#0595a8] transition-colors duration-300 whitespace-nowrap">
                                                Add To Cart
                                            </button>
                                            <button className={`p-2 md:p-3 rounded-lg transition ${darkMode ? "hover:bg-gray-800" : "hover:bg-gray-200"}`}>
                                                <Trash2 size={20} className={textMuted} />
                                            </button>
                                        </div>
                                    </div>
                                </article>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Empty State (optional) */}
                {relatedProducts.length === 0 && (
                    <div className="text-center py-12">
                        <Heart size={64} className="mx-auto text-gray-400 mb-4" />
                        <h3 className={`text-xl font-semibold mb-2 ${textColor}`}>Your wishlist is empty</h3>
                        <p className={textMuted}>Start adding items you love to your wishlist</p>
                    </div>
                )}
            </section>

            <Footer darkMode={darkMode} />
        </div>
    );
}