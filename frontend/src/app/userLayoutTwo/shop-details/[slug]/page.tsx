"use client";
import React, { useEffect, useState } from "react";
import Header from "../../../../home_components/Header";
import Footer from "../../../../home_components/Footer";
import ProductGrid from "../../../../home_components/ProductGrid";
import { useParams } from "next/navigation";
import "./../../../tailwind.css";
import { Star } from "lucide-react";

import AvatarImage from "@/components/AvatarImage";

const ShopDetails = () => {
  const { slug } = useParams();
  const [shop, setShop] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;

    const controller = new AbortController();

    const fetchData = async () => {
      try {
        setLoading(true);
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/common/get-shop-by-slug/${slug}`,
          {
            method: "GET",
            headers: { "Content-Type": "application/json" },
            signal: controller.signal,
          }
        );

        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
        const json = await res.json();
        const data = json?.data;

        if (!data) {
          setShop(null);
          setProducts([]);
        } else {
          setShop(data.shop);
         
          if (data.products) {
            setProducts(data.products);
          }
        }
      } catch (error) {
        if (error.name !== "AbortError") {
          console.error("Error fetching shop data:", error);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    return () => controller.abort();
  }, [slug]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen text-gray-500">
        Loading shop details...
      </div>
    );
  }

  if (!shop) {
    return (
      <div className="flex items-center justify-center min-h-screen text-gray-500">
        Shop not found
      </div>
    );
  }

  const renderStars = (rating = 0) => {
  const fullStars = Math.floor(rating);
  return [...Array(5)].map((_, i) => (
    <Star
      key={i}
      className={`h-4 w-4 ${
        i < fullStars ? "text-yellow-500 fill-yellow-500" : "text-gray-300"
      }`}
    />
  ));
};
  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        {/* 🔹 Shop Header */}
        <section className="bg-white rounded-2xl shadow-sm p-8 flex flex-col md:flex-row items-center md:items-start gap-8 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-orange-50 to-transparent pointer-events-none rounded-2xl"></div>

 <AvatarImage
          src={
            shop?.logo
              ? `${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${shop?.logo}`
              : "/assets/img/placeholder.jpg"
          }
          fallbackSrc="/assets/img/placeholder.jpg"
          alt={shop?.name}
          className="w-28 h-28 rounded-full border-4 border-white shadow-md object-cover relative z-10"
        />

      

          <div className="flex-1 text-center md:text-left relative z-10">
            <h1 className="text-3xl font-bold text-gray-800">{shop?.name}</h1>
            {shop?.description && (
              <p className="text-gray-600 mt-2">
                {shop.description.slice(0, 100)}...
              </p>
            )}

            <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 mt-4 text-sm text-gray-500">
              {shop?.rating && (
                <span className="flex items-center gap-1 text-yellow-500 font-medium">
                  {renderStars(shop?.rating || 0)}
                  
                </span>
              )}
              <span className="hidden sm:block text-gray-400">|</span>
              {shop?.created_at && (
  <span>
    Member since{" "}
    {new Date(shop.created_at)
      .toLocaleDateString("en-GB")
      .replace(/\//g, "-")}
  </span>
)}

            </div>

            <button className="mt-5 px-5 py-2 bg-[#ff9900] hover:bg-[#b97206] text-white rounded-full transition shadow">
              Contact Seller
            </button>
          </div>
        </section>

        {/* 🔹 About Shop */}
        {shop?.description && (
          <section className="bg-white shadow-sm rounded-2xl p-8">
            <h2 className="text-2xl font-semibold text-gray-800 mb-3">
              About This Shop
            </h2>
            <p className="text-gray-600 leading-relaxed">{shop.description}</p>
          </section>
        )}

        {/* 🔹 Shop Products */}
        <section className="bg-white shadow-sm rounded-2xl p-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-semibold text-gray-800">
              Shop Products
            </h2>
            <select className="border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-600 focus:ring-[#ff9900] focus:border-[#ff9900]">
              <option>Sort by: Popular</option>
              <option>Price: Low to High</option>
              <option>Price: High to Low</option>
              <option>Newest</option>
            </select>
          </div>

          {products.length === 0 ? (
            <p className="text-gray-500 text-center py-6">
              No products found in this shop.
            </p>
          ) : (
            <ProductGrid title="" products={products} />
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default ShopDetails;
