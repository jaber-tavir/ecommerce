// pages/index.js
"use client";
import Image from "next/image";
import { ChevronLeft, CircleCheck } from "lucide-react";
import "./../../tailwind.css";
import { useTheme } from "../hooks/useTheme";
import Header from "../components/layout/Header";
import Footer from "../components/layout/Footer";

export default function Home() {
    const { darkMode, toggleDarkMode, isLoaded } = useTheme();

    // Theme variables
    const themeClasses = darkMode
        ? "bg-[#0e1a1f] text-white"
        : "bg-white text-gray-900";

    const containerBg = darkMode ? "bg-[#0e1a1f]" : "bg-white";
    const borderColor = darkMode ? "border-[#07B6CD]" : "border-[#07B6CD]";
    const textColor = darkMode ? "text-white" : "text-gray-900";
    const backButtonColor = darkMode ? "text-white" : "text-gray-900";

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

            <section className="px-4 md:px-6 mt-8 md:mt-14">
                <div className="mx-auto max-w-7xl">
                    <div className="flex justify-center items-center ">
                        <div className={` `}>

                            <h1 className={`text-center text-xl sm:text-2xl font-semibold mb-4 ${textColor}`}>
                                Order Confirmed!
                            </h1>
                            {/* Success Icon */}
                            <CircleCheck size={10} className="sm:size-30 size-20 text-[#07B6CD] mx-auto mb-4 sm:mb-6" />

                        
                            {/* Header */}

                            {/* Success Messages */}
                            <p className={`text-center mb-4 font-normal md:text-2xl text-lg opacity-80 ${textColor}`}>
                                We are processing your request. Please check your email for details.
                            </p>
                            <p className={`text-center mb-6 sm:mb-8 opacity-80 text-xs md:text-lg ${textColor}`}>
                                Order Number: #Meta31241251
                            </p>

                            {/* Action Buttons */}
                            <div className="flex flex-col gap-4 sm:gap-6">
                                {/* Continue Button */}
                                <button className="p-3 w-70 m-auto sm:p-4 bg-[#07B6CD] text-black rounded-lg font-semibold hover:bg-[#0595a8] transition-colors duration-300">
                                    Track Order
                                </button>

                                {/* Back to Login */}
                                <div className="flex items-center justify-center gap-2 font-semibold cursor-pointer hover:underline">
                                    <ChevronLeft size={18} className={backButtonColor} />
                                    <span className={backButtonColor}>
                                       Continue Shopping
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
            <Footer darkMode={darkMode} />
        </div>
    );
}