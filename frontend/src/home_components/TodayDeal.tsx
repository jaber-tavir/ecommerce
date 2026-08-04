"use client";

import React, { useEffect, useState } from "react";
import { getCookie } from "cookies-next";
import Skeleton, { SkeletonTheme } from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import ProductCard from "./ProductCard";

const TodayDeal = () => {
  const [loading, setLoading] = useState(true);
  const [todaysDeal, setTodaysDeal] = useState<any[]>([]);

  const [endAt] = useState<number>(() => Date.now() + 1000 * 60 * 60 * 6);
  const [remaining, setRemaining] = useState(endAt - Date.now());

  useEffect(() => {
    const t = setInterval(() => setRemaining(Math.max(0, endAt - Date.now())), 1000);
    return () => clearInterval(t);
  }, [endAt]);

  useEffect(() => {
    const controller = new AbortController();

    const fetchData = async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/common/get-product/todays_deal`,
          {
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
        setTodaysDeal(json.data || []);
      } catch (err: any) {
        if (err.name !== "AbortError") {
          console.error("Failed to fetch products:", err);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    return () => controller.abort();
  }, []);

  const hours = String(Math.floor(remaining / (1000 * 60 * 60))).padStart(2, "0");
  const minutes = String(Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60))).padStart(2, "0");
  const seconds = String(Math.floor((remaining % (1000 * 60)) / 1000)).padStart(2, "0");

  return (
    <section className="p-2 sm:p-4 md:p-6 bg-surface rounded-2xl mt-6">
      {/* Header + Timer */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4 p-2 bg-white rounded-md shadow-sm">
        <h2 className="font-bold text-base sm:text-lg uppercase text-gray-800">
          Today’s Best Deals
        </h2>

        <div className="flex items-center gap-3 flex-wrap" aria-live="polite">
          <span className="font-medium text-sm sm:text-base">Ending in:</span>
          <div className="flex items-center gap-1.5">
            <span className="bg-background text-text-primary text-base sm:text-lg font-mono font-bold px-3 py-1.5 rounded-md">
              {hours}
            </span>
            <span className="text-lg font-bold text-text-secondary">:</span>
            <span className="bg-background text-text-primary text-base sm:text-lg font-mono font-bold px-3 py-1.5 rounded-md">
              {minutes}
            </span>
            <span className="text-lg font-bold text-text-secondary">:</span>
            <span className="bg-background text-text-primary text-base sm:text-lg font-mono font-bold px-3 py-1.5 rounded-md">
              {seconds}
            </span>
          </div>
        </div>

        <a
          href="#"
          className="text-primary hover:text-primary-hover font-semibold transition-colors text-sm sm:text-base"
        >
          View All
        </a>
      </div>

      {/* Product Grid / Skeleton */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-5 gap-3 sm:gap-4 md:gap-5">
        {loading ? (
          // 🔹 Show Skeleton placeholders
          <SkeletonTheme baseColor="#e4e4e7" highlightColor="#f4f4f5">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="space-y-2">
                <Skeleton height={180} className="rounded-md" /> {/* image placeholder */}
                <Skeleton height={20} width="80%" /> {/* title */}
                <Skeleton height={16} width="50%" /> {/* price */}
              </div>
            ))}
          </SkeletonTheme>
        ) : (
          // 🔹 Render real products
          todaysDeal.map((product, idx) => {
            const sold = ((idx * 3) % 10) + 1;
            const pct = Math.min(100, Math.round((sold / 10) * 100));
            const lowestPrice = Math.min(...(product.items).map(item => item.price));
            return (
              <div key={product.id} className="space-y-2">
                <ProductCard sold={sold} pct={pct} product={product.product} price={lowestPrice} showReviews={true} />
              </div>
            );
          })
        )}
      </div>
    </section>
  );
};

export default TodayDeal;
