"use client";

import React, { useState, useEffect } from 'react';
import ProductCard from './ProductCard';
import { getCookie } from "cookies-next";
import Skeleton, { SkeletonTheme } from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

const INITIAL_VISIBLE_PRODUCTS = 6;
const PRODUCTS_TO_LOAD = 6;

const ProductGrid = ({ title = "" }) => {

  const [loading, setLoading] = useState(true);
  const [allProducts, setAllProducts] = useState<any[]>([]);


  useEffect(() => {
    const controller = new AbortController();

    const fetchData = async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/common/get-product/all`,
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
        setAllProducts(json.data || []);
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


  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE_PRODUCTS);

  const handleLoadMore = () => {
    setVisibleCount(prevCount => prevCount + PRODUCTS_TO_LOAD);
  };

  const visibleProducts = allProducts.slice(0, visibleCount);
  const hasMoreProducts = visibleCount < allProducts.length;

  return (
    <section className="mt-6">
      <div className="flex items-center justify-between mb-3 relative z-10 p-2 bg-white rounded-md">
        <h2 className="font-bold text-base uppercase text-gray-800">{title}</h2>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6">
        {loading ? (
          <SkeletonTheme baseColor="#f2f2f2" highlightColor="#e5e5e5">
            {Array(INITIAL_VISIBLE_PRODUCTS)
              .fill(0)
              .map((_, idx) => (
                <div key={idx} className="space-y-2">
                  <Skeleton height={180} borderRadius={12} />
                  <Skeleton width={`80%`} height={20} />
                  <Skeleton width={`60%`} height={16} />
                </div>
              ))}
          </SkeletonTheme>
        ) : (
          visibleProducts.map((product) => {
            const lowestPrice = Math.min(...(product.items).map(item => item.price));
            return (
              <ProductCard
                key={product.id}
                product={product.product}
                price={lowestPrice}
                showReviews={true}
              />
            );
          })

        )}
      </div>

      {!loading && hasMoreProducts && (
        <div className="text-center my-7">
          <button
            onClick={handleLoadMore}
            className="bg-primary text-white px-8 py-3 rounded-md font-semibold hover:bg-primary-hover transition-colors text-base shadow-md hover:shadow-lg"
          >
            LOAD MORE
          </button>
        </div>
      )}
    </section>


  );
};

export default ProductGrid;