"use client";

import React from "react";
import ProductCard from "./ProductCard";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

const CategoryBaseProduct = ({ products, loading }: { products?: any[], loading?: boolean }) => {

  if (loading) {
 
    return (
      <section className="p-2 sm:p-4 md:p-4 bg-surface">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 xl:grid-cols-4 gap-3 sm:gap-4 md:gap-5">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div key={idx} className="space-y-2">
              <Skeleton height={180} className="rounded-md" />
              <Skeleton height={20} width={`80%`} />
              <Skeleton height={20} width={`60%`} />
            </div>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section className="p-2 sm:p-4 md:p-4 bg-surface">
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 xl:grid-cols-4 gap-3 sm:gap-4 md:gap-5">
        {products?.map((product, idx) => {
          const sold = ((idx * 3) % 10) + 1; // derived, 1..10
          const pct = Math.min(100, Math.round((sold / 10) * 100));
          const lowestPrice = Math.min(...product.items.map((item: any) => item.price));
          return (
            <div key={product.id} className="space-y-2">
              <ProductCard
                sold={sold}
                pct={pct}
                product={product.product}
                price={lowestPrice}
                showReviews={true}
              />
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default CategoryBaseProduct;
