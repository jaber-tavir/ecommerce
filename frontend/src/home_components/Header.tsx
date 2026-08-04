"use client";

import React, { useState, useEffect } from "react";
import { Camera } from "lucide-react";
import TopHeader from "./TopHeader";
import Link from "next/link";
import { getCookie } from "cookies-next";
import { useCartStore } from "@/store/cartStore";

const Header = () => {
  const totalItems = useCartStore((state) => state.totalItems());
  const totalUnique = useCartStore((state) => state.totalUniqueProducts());

  const [isScrolled, setIsScrolled] = useState(false);
  const [loading, setLoading] = useState(false);
  const [wishlistCount, setWishlistCount] = useState(0);
  const [userData, setUserData] = useState<any>(null);
  const [token, setToken] = useState<string | null>(null);

  // Load token & user data
  useEffect(() => {
    const savedToken = getCookie("token");
    setToken(savedToken ? savedToken.toString() : null);

    const loginUser = getCookie("loginUser");
    try {
      setUserData(loginUser ? JSON.parse(loginUser) : null);
    } catch {
      setUserData(null);
    }
  }, []);

  // Scroll handler
  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 130);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Fetch wishlist count
  // Load token and userData once on mount
useEffect(() => {
  const savedToken = getCookie("token");
  setToken(savedToken ? savedToken.toString() : null);

  const loginUser = getCookie("loginUser");
  try {
    setUserData(loginUser ? JSON.parse(loginUser) : null);
  } catch {
    setUserData(null);
  }
}, []);


useEffect(() => {
  if (!token || !userData) return; 

  console.log("Fetching wishlist...", userData);

  const controller = new AbortController();
  const fetchWishlist = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/wishlists`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        signal: controller.signal,
      });

      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);

      const json = await res.json();
      setWishlistCount(json.total || 0);
    } catch (err: any) {
      if (err.name !== "AbortError") console.error(err);
    } finally {
      setLoading(false);
    }
  };

    fetchWishlist();

    return () => controller.abort();
  }, [token, userData]);


  return (
    <header className={`sticky top-0 z-50 w-full bg-white transition-all duration-300 ease-in-out ${isScrolled ? "-mt-2.5 shadow-md" : ""}`}>
      {/* Top Header */}
      <div className={`transition-transform duration-500 ease-in-out ${isScrolled ? "-translate-y-full" : "translate-y-0"}`}>
        <TopHeader />
      </div>

      {/* Main Header */}
      <div className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between transition-all duration-300 transform-gpu ${isScrolled ? "py-2 -mt-6 pb-5" : "py-4"}`}>
        <Link href="/">
          <h1 className={`font-bold text-[#ff9900] transition-all duration-300 ${isScrolled ? "text-xl" : "text-2xl"}`}>
            {process.env.NEXT_PUBLIC_SITE_NAME}
          </h1>
        </Link>

        {/* Search Bar */}
        <div className="hidden md:flex flex-1 justify-center px-4">
          <form className="flex items-center w-full max-w-2xl bg-[#f7f7fb] rounded-full px-4 py-1 shadow-sm">
            <input type="text" placeholder="Search..." className="flex-1 px-4 py-2 text-gray-700 placeholder-gray-400 focus:outline-none bg-transparent" />
            <button type="button" className="flex items-center justify-center text-gray-600 hover:text-gray-800 mr-2">
              <Camera className="w-5 h-5 sm:w-6 sm:h-6" strokeWidth={1.8} />
            </button>
            <button type="submit" className="bg-[#ff9900] text-white font-medium text-sm px-4 sm:px-6 py-2 sm:py-3 rounded-full hover:bg-[#e55b00] transition-all flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className="w-4 h-4 sm:w-5 sm:h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35M17 10.5A6.5 6.5 0 104.5 17 6.5 6.5 0 0017 10.5z" />
              </svg>
              Search
            </button>
          </form>
        </div>

        {/* Icons */}
        <div className="flex items-center space-x-4">
          {token && (
            <Link href="/user-account/dashboard" className="relative text-gray-700 hover:text-[#ff9900] transition-colors duration-200">
              <svg xmlns="http://www.w3.org/2000/svg" width="30" height="30" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                <circle cx="12" cy="8" r="4" />
                <path d="M4 20c0-4 4-6 8-6s8 2 8 6" />
              </svg>
            </Link>
          )}

          {/* Wishlist */}
           {token && (
          <Link href="/user-account/wishlist" className="relative text-gray-700 hover:text-[#ff9900]">
            {loading ? (
              <div className="w-6 h-6 rounded-full border-2 border-t-[#ff9900] border-gray-200 animate-spin" />
            ) : (
              <svg width="30" height="30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
            )}

            {!loading && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#ff9900] text-white text-xs rounded-full flex items-center justify-center">
                {wishlistCount}
              </span>
            )}
          </Link>

           )}

          {/* Cart */}
          <Link href="/checkout-tab" className="relative text-gray-700 hover:text-[#ff9900]">
            <svg width="30" height="30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-2.293 2.293A1 1 0 005 16v0a1 1 0 001 1h11M7 13v4a2 2 0 002 2h2a2 2 0 002-2v-4" />
            </svg>
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#ff9900] text-white text-xs rounded-full flex items-center justify-center">
              {totalUnique}
            </span>
          </Link>
        </div>
      </div>
    </header>
  );
};

export default Header;
