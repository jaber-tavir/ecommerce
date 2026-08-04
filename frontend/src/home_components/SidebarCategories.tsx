"use client";
import React, { useState, useEffect } from "react";
import { ChevronRight, Grid } from "lucide-react";
import { getCookie } from "cookies-next";
import Skeleton, { SkeletonTheme } from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import AvatarImage from "@/components/AvatarImage";
import Link from "next/link";
const SidebarCategories = () => {
  const [hovered, setHovered] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [allCategories, setAllCategories] = useState<any[]>([]);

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
    <div className="hidden md:block md:col-span-3 bg-white rounded-xl shadow-sm relative">
      {/* Header */}
      <div className="bg-[#ff9900] text-white px-4 py-3 rounded-t-xl flex items-center gap-3">
        <Grid className="w-5 h-5" />
        <p className="font-semibold text-sm uppercase tracking-wide">
          Shop by Categories
        </p>
      </div>

      {/* Category List */}
      <ul className="space-y-1 py-3">
        {loading ? (
          <SkeletonTheme baseColor="#f3f4f6" highlightColor="#e5e7eb">
            {[...Array(8)].map((_, i) => (
              <li
                key={i}
                className="flex items-center gap-3 px-4 py-2 border-b border-gray-100"
              >
                <Skeleton circle width={40} height={40} />
                <div className="flex-1">
                  <Skeleton height={12} width="80%" />
                </div>
              </li>
            ))}
          </SkeletonTheme>
        ) : (
          allCategories.map((cat) => (
            <li
              key={cat.id}
              className="relative group cursor-pointer"
              onMouseEnter={() => setHovered(cat.id)}
              onMouseLeave={() => setHovered(null)}
            >
              <div className="flex items-center gap-3 px-4 py-2 hover:bg-gray-100 hover:text-[#ff9900] transition">
                <div className="w-10 h-10 flex items-center justify-center rounded-full bg-gray-100 overflow-hidden">
                 
                 <AvatarImage
											src={
												cat.banner
													? `${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${cat.banner}`
													: "/assets/img/placeholder.jpg"
											}
											fallbackSrc='/assets/img/placeholder.jpg'
											width={50}
											height={50}
											alt={cat.name}
											className='rounded-full'
										/>
                  {/* <img
                    src={cat.image || "https://via.placeholder.com/40"}
                    alt={cat.name}
                    className="w-6 h-6 object-contain"
                  /> */}
                </div>

                <div className="flex-1 flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-800">
                    {cat.name}
                  </span>
                  {cat.sub_categories && cat.sub_categories.length > 0 && (
                    <ChevronRight className="w-4 h-4 text-gray-400" />
                  )}
                </div>
              </div>

              {/* Subcategory Panel */}
              {cat.sub_categories &&
                cat.sub_categories.length > 0 &&
                hovered === cat.id && (
                  <div className="absolute top-0 left-full ml-0 bg-white shadow-lg rounded-lg p-5 w-[700px] z-20 grid grid-cols-3 gap-5">
                    <div className="col-span-2 grid grid-cols-2 gap-4">
                      {cat.sub_categories.map((group, gi) => (
                        <div key={gi}>
                          <h4 className="font-semibold text-gray-800 mb-2 text-sm">
                            {group.name}
                          </h4>
                          <ul className="space-y-1">
                            {(group.child_categories || []).map((item, ii) => (
                              <li
                                key={ii}
                                className="text-sm text-gray-600 hover:text-[#ff9900] cursor-pointer"
                                >
                              <Link href={`/product-category/${item.slug}`} className="">
                                {item.name}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>

                    {/* {cat.banner && (
                      <div
                        className="col-span-1 rounded-lg flex flex-col items-center justify-center text-center text-white p-4"
                        style={{ backgroundColor: "#ffcc00" }}
                      >
                        <h3 className="text-2xl font-bold">{cat.banner}</h3>
                        <p className="text-sm mb-3">Special Offer</p>
                        <img
                          src={"https://via.placeholder.com/100"}
                          alt="banner"
                          className="w-24 h-24 object-contain mx-auto"
                        />
                      </div>
                    )} */}
                  </div>
                )}
            </li>
          ))
        )}
      </ul>
    </div>
  );
};

export default SidebarCategories;
