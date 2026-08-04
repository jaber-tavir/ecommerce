"use client";

import { useState, useEffect } from "react";
import "./../../../tailwind.css";
import { toast } from "react-hot-toast";
import { getCookie } from "cookies-next";
import { ShoppingCart, Heart, Package } from "lucide-react";
import ProductCard from "./../../components/ui/ProductCard";
import { useTheme } from "./../../hooks/useTheme";
import { useRouter } from "next/navigation";
import { useIsDark } from "../../hooks/useIsDark";

const Wishlist = () => {
  // const { darkMode, toggleDarkMode, isLoaded, cardBg } = useTheme(); // ✅ Top-level hook
  const darkMode = useIsDark();
  const [loading, setLoading] = useState(true);
  const [wishlist, setWishlist] = useState<any[]>([]);
  const router = useRouter();
  useEffect(() => {
    const controller = new AbortController();

    const fetchData = async () => {
      setLoading(true);
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/wishlists`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${getCookie("token")}`,
          },
          signal: controller.signal,
        });

        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);

        const json = await res.json();
        setWishlist(json.data);
      } catch (err: any) {
        if (err.name !== "AbortError") console.error("Failed to fetch wishlist:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    return () => controller.abort();
  }, []);

  const primaryButton = darkMode
    ? "bg-cyan-500 hover:bg-cyan-600 text-white"
    : "bg-cyan-600 hover:bg-cyan-700 text-white";

  const secondaryButton = darkMode
    ? "border border-cyan-900 text-gray-300 hover:bg-[#022c33]"
    : "border border-gray-300 text-gray-700 hover:bg-gray-50";

  const textColor = darkMode ? "text-white" : "text-gray-900";
  const textMuted = darkMode ? "text-gray-300" : "text-gray-600";
  return (
    <div className="max-w-6xl mx-auto p-2">
      <div className="flex justify-center">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 w-full max-w-4xl"></div>
      </div>

      {/* Wishlist Section */}
      <div className="">
        <div className="flex justify-between items-center mb-6">
          <h2 className={`text-lg font-semibold  ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>My Wishlist</h2>
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-3 gap-3 sm:gap-4 md:gap-5">

          {wishlist?.length > 0 && (
            <>
              {wishlist?.map((product, idx) => (
                <div key={product.id} className="space-y-2">
                  <ProductCard key={product.id} product={product?.main_product} darkMode={darkMode} idx={idx} is_fav={true} />
                </div>
              ))}
            </>

          )}
        </div>

        {wishlist?.length == 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div
              className={`w-24 h-24 rounded-full ${darkMode ? "bg-[#1a2a32]" : "bg-gray-100"
                } flex items-center justify-center mb-4`}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-10 h-10 text-gray-400"
              >
                {/* Heart Outline Icon */}
                <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.8 1-1a5.5 5.5 0 0 0 0-7.8z" />
              </svg>
            </div>

            <h2 className={`text-xl font-semibold ${textColor} mb-2`}>
              Your Wishlist is Empty
            </h2>

            <p className={`${textMuted} text-sm max-w-sm mb-6`}>
              You haven’t added any products to your wishlist yet.
            </p>

            <button
              onClick={() => router.push("/")}
              className="px-6 py-2 bg-[#07B6CD] text-black rounded-lg hover:bg-[#0595a8] transition-colors font-medium"
            >
              Browse Products
            </button>
          </div>
        )}


      </div>
    </div>
  );
};

export default Wishlist;
