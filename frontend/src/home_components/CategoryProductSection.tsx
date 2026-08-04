"use client";
import React, { useState, useEffect } from "react";
import ProductCard from "./ProductCard";
import { getCookie } from "cookies-next";
import Skeleton, { SkeletonTheme } from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

const CategoryProductSection = () => {
  const [loading, setLoading] = useState(true);
  const [categories, setAllCategories] = useState<{ id: number; name: string }[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedCategoryId, setSelectedCategoryID] = useState<string | null>(null);
  const [allProducts, setAllProduct] = useState<any[]>([]);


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

        const categoryData = json.map((item: any) => ({
          id: item.id,
          name: item.name,
        }));

        setAllCategories(categoryData);

        if (categoryData.length > 0) {
          setSelectedCategory(categoryData[0].name);
          setSelectedCategoryID(categoryData[0].id);
        }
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


  useEffect(() => {
    if (!selectedCategory) return;
    const controller = new AbortController();

    const getCategoryProduct = async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/common/get-product/by-category?category-id=${selectedCategoryId}`,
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
        setAllProduct(json.data || []);
      } catch (err: any) {
        if (err.name !== "AbortError") {
          console.error("Failed to fetch products:", err);
        }
      } finally {
        setLoading(false);
      }
    };

    getCategoryProduct();
    return () => controller.abort();
  }, [selectedCategory]);


  const filteredProducts = allProducts?.filter(
    (p) => p.product.category_id === selectedCategoryId
  );


  return (
    <div className="mt-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-3 p-3 bg-white rounded-md shadow-sm">
        <h2 className="font-bold text-base uppercase text-gray-800">
          Featured Products
        </h2>
        <a
          href="#"
          className="text-primary hover:text-primary-hover font-semibold transition-colors text-sm sm:text-base"
        >
          View All
        </a>
      </div>

      {/* 🟢 Category Tabs */}
      <div className="flex flex-wrap gap-3 mb-6">
        {loading ? (
          <SkeletonTheme baseColor="#f2f2f2" highlightColor="#e5e5e5">
            {Array(5)
              .fill(0)
              .map((_, idx) => (
                <Skeleton key={idx} width={100} height={35} borderRadius={8} />
              ))}
          </SkeletonTheme>
        ) : (
          categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => {setSelectedCategory(cat.name),setSelectedCategoryID(cat.id)}}
              className={`px-4 py-2 rounded-lg font-medium transition-all ${
                selectedCategory === cat.name
                  ? "bg-[#ff9900] text-white shadow-md"
                  : "bg-white text-gray-600 border hover:bg-gray-100"
              }`}
            >
              {cat.name}
            </button>
          ))
        )}
      </div>

      {/* 🟢 Product Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {loading ? (
          <SkeletonTheme baseColor="#f2f2f2" highlightColor="#e5e5e5">
            {Array(5)
              .fill(0)
              .map((_, idx) => (
                <div key={idx} className="space-y-2">
                  <Skeleton height={180} borderRadius={12} />
                  <Skeleton width={`80%`} height={20} />
                  <Skeleton width={`60%`} height={16} />
                </div>
              ))}
          </SkeletonTheme>
        ) : filteredProducts?.length > 0 ? (
          filteredProducts.map((product, idx) => {
            const sold = ((idx * 3) % 10) + 1;
            const pct = Math.min(100, Math.round((sold / 10) * 100));
              const lowestPrice = Math.min(...(product.items).map(item => item.price));

            return (
              <div key={product.id} className="space-y-2">
                <ProductCard
                  sold={sold}
                  pct={pct}
                  product={product.product} price={lowestPrice} showReviews={true}
                />
              </div>
            );
          })
        ) : (
          <p className="col-span-full text-center text-gray-500">
            No products found.
          </p>
        )}
      </div>
    </div>
  );
};

export default CategoryProductSection;
