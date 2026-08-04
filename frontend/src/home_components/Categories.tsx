"use client";
import React, { useRef, useState, useEffect } from "react";
import { siteData } from "../data/siteData";
import CategoryCard from "./CategoryCard";
import { Navigation, Autoplay, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import { getCookie } from "cookies-next";
import Skeleton, { SkeletonTheme } from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

const Categories = () => {
  const [loading, setLoading] = useState(true);
  const [allCategories, setAllCategories] = useState<any[]>([]);
  const prevRef = useRef(null);
  const nextRef = useRef(null);

  useEffect(() => {
    const controller = new AbortController();

    const fetchData = async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/common/get-category`,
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
        setAllCategories(json);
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
    <section aria-labelledby="categories-heading">
      {/* Header */}
      <div className="flex items-center justify-between mb-3 relative z-10 p-2 bg-white rounded-md">
        <h2 className="font-bold text-base uppercase text-gray-800">
          Top categories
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

      {/* Slider / Loader */}
      {loading ? (
        <SkeletonTheme baseColor="#f3f4f6" highlightColor="#e5e7eb">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4 p-2">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-white rounded-md p-3 shadow-sm">
                <Skeleton circle height={80} width={80} className="mx-auto" />
                <Skeleton height={14} width="60%" className="mx-auto mt-3" />
              </div>
            ))}
          </div>
        </SkeletonTheme>
      ) : (
        <Swiper
          modules={[Navigation, Autoplay, Pagination]}
          spaceBetween={20}
          slidesPerView={2} // mobile default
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
            swiper.params.navigation.prevEl = prevRef.current;
            swiper.params.navigation.nextEl = nextRef.current;
          }}
          breakpoints={{
            480: { slidesPerView: 2 },
            640: { slidesPerView: 3 },
            768: { slidesPerView: 6 },
            1024: { slidesPerView: 6 },
            1280: { slidesPerView: 6 },
          }}
        >
          {allCategories.map((category, index) => (
            <SwiperSlide key={index}>
              <div className="shrink-0 bg-white rounded-md p-3 shadow-sm hover:shadow-md transition">
                <CategoryCard category={category} />
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      )}
    </section>
  );
};

export default Categories;
