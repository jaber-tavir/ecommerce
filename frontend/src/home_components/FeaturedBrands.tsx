"use client";
import React, { useRef, useEffect, useState } from "react";
import { Navigation, Autoplay, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import BrandCart from "./BrandCart";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import Link from "next/link";

import { getCookie } from "cookies-next";
import Skeleton, { SkeletonTheme } from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
const FeaturedBrands = () => {

  const [loading, setLoading] = useState(true);
  const prevRef = useRef<HTMLButtonElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const [allBrands, setAllBrands] = useState<any[]>([]);

  useEffect(() => {
    const controller = new AbortController();

    const fetchData = async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/common/get-brand`,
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

         setAllBrands(Array.isArray(json.data) ? json.data : []);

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

  return (
    <section aria-labelledby="featured-brands-heading" className="mt-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-3 relative z-10 p-2 bg-white rounded-md">
        <h2 className="font-bold text-base uppercase text-gray-800">
          Featured Brands
        </h2>
        <div className="flex gap-2">
          <button
            ref={prevRef}
            className="text-[#ff9900] bg-white border rounded-md w-8 h-8 flex items-center justify-center shadow-sm hover:bg-gray-100 z-20"
          >
            &#8249;
          </button>
          <button
            ref={nextRef}
            className="text-[#ff9900] bg-white border rounded-md w-8 h-8 flex items-center justify-center shadow-sm hover:bg-gray-100 z-20"
          >
            &#8250;
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex gap-4 px-2 overflow-hidden">
          <SkeletonTheme baseColor="#f2f2f2" highlightColor="#e5e5e5">
            {Array(6)
              .fill(0)
              .map((_, idx) => (
                <div key={idx} className="flex flex-col items-center">
                  <Skeleton
                    circle
                    width={80}
                    height={80}
                    borderRadius="50%"
                  />
                  <Skeleton width={60} height={15} style={{ marginTop: 10 }} />
                </div>
              ))}
          </SkeletonTheme>
        </div>
      ) : (
    
        <Swiper
          modules={[Navigation, Autoplay, Pagination]}
          spaceBetween={20}
          loop={true}
          autoplay={{
            delay: 3500,
            disableOnInteraction: false,
          }}
          pagination={{
            clickable: true,
            el: ".custom-pagination",
          }}
          navigation={{
            prevEl: prevRef.current,
            nextEl: nextRef.current,
          }}
          onBeforeInit={(swiper) => {
            if (typeof swiper.params.navigation !== "boolean") {
              swiper.params.navigation.prevEl = prevRef.current;
              swiper.params.navigation.nextEl = nextRef.current;
            }
          }}
          breakpoints={{
            0: { slidesPerView: 2 },
            640: { slidesPerView: 3 },
            768: { slidesPerView: 4 },
            1024: { slidesPerView: 6 },
          }}
          className="px-2"
        >
          {allBrands?.map((brand, index) => (
            <SwiperSlide key={index}>
              <Link href={`/product-brand/${brand.slug}`}>
                <BrandCart brand={brand} />
              </Link>
            </SwiperSlide>
          ))}
        </Swiper>
      )}
    </section>
  );

};

export default FeaturedBrands;
