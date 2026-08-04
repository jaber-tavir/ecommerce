"use client"; 

import { useState, useEffect } from "react";
import "./../../../tailwind.css";
import { toast } from "react-hot-toast";
import {getCookie } from "cookies-next";
import { ShoppingCart, Heart, Package } from "lucide-react";
import ProductCard from "./../../../../home_components/ProductCard";


const Wishlist = () => {
   const [loading, setLoading] =useState(true);
   const [wishlist, setWishlist] =useState();

useEffect(() => {
    const controller = new AbortController();

    const fetchData = async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/wishlists`,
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
        setWishlist(json.data)
    
        // setAllCategories(json);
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
    <div className="max-w-6xl mx-auto py-10 px-4">
      <div className="flex justify-center mb-10">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 w-full max-w-4xl">
          
        </div>
      </div>

      {/* Wishlist Section */}
      <div className="border-t pt-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-lg font-semibold text-gray-800">My Wishlist</h2>
          
        </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 xl:grid-cols-4 gap-3 sm:gap-4 md:gap-5">
     

              {wishlist?.map((product, idx) => {
                 const sold = ((idx * 3) % 10) + 1; // derived, 1..10
          const pct = Math.min(100, Math.round((sold / 10) * 100));
          const lowestPrice = Math.min(...product.main_product?.items.map((item: any) => item.price));
          return (
            <div key={product.id} className="space-y-2">
              <ProductCard
                sold={sold}
                pct={pct}
                product={product.main_product.product}
                price={lowestPrice}
                showReviews={true}
                showDeleteButton={true}
              />
            </div>
          );
                  })}
       
      </div>
      </div>
    </div>
  );
};

export default Wishlist;
