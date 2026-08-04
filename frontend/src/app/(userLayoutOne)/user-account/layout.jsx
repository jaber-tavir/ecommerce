"use client";
import React from "react";
import Sidebar from "../components/layout/Sidebar";
// import ClientLayout from "../../ClientLayout";
import Header from "../components/layout/Header";
import Footer from "../components/layout/Footer";
import { useTheme } from "../hooks/useTheme";
import { useEffect, useState } from "react";
import { ChevronLeft, Menu } from "lucide-react";
import { useIsDark } from "../hooks/useIsDark";

export default function RootLayout({ children }) {
  // const { darkMode, toggleDarkMode, themeClasses, containerBg } = useTheme();
  const darkMode = useIsDark();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const themeClasses = darkMode
    ? "bg-[#0e1a1f] text-white"
    : "bg-gray-50 text-gray-900";

  const containerBg = darkMode
    ? "bg-[#011F23] border-[#07B6CD]"
    : "bg-white border-[#07B6CD]";


  useEffect(() => {

    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);

    return () => window.removeEventListener('resize', checkMobile);
  }, []);
  return (

    <>
      {/* <Header />
      <div className="flex min-h-screen bg-gray-50">
        <Sidebar />
        <main className="flex-1 p-6">{children}</main>
      </div>
    <Footer /> */}

      <div className={`min-h-screen transition-colors duration-300 ${themeClasses}`}>
        <Header darkMode={darkMode} toggleDarkMode={""} />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 md:py-8 lg:py-12 space-y-6 md:space-y-8 lg:space-y-12">
          {/* Mobile Header */}
          <div className="flex items-center justify-between md:hidden">
            <div className="flex items-center gap-2">
              <ChevronLeft className="w-6 h-6" />
              <h1 className="text-2xl font-bold">My Account</h1>
            </div>
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="p-2"
            >
              <Menu className="w-6 h-6" />
            </button>
          </div>

          {/* Desktop Header */}
          <div className="hidden md:flex items-center gap-2 mb-8">
            <ChevronLeft className="w-6 h-6" />
            <h1 className="text-2xl font-bold">My Account</h1>
          </div>

          <div className="flex flex-col md:flex-row gap-6">
            {/* Sidebar - Desktop */}
            <Sidebar darkMode={darkMode} />

            {/* Main Content */}
            <div className={`flex-1  rounded-lg md:rounded-none md:rounded-tr-lg md:rounded-br-lg ${containerBg}`}>
              {/* {children} */}
              {React.isValidElement(children)
                ? React.cloneElement(children, { darkMode })
                : children}
            </div>
          </div>
        </div>
        <Footer darkMode={darkMode} />
      </div>
    </>
  );
}
