"use client";

import { Star } from "lucide-react";
import Link from "next/link";
import AvatarImage from "@/components/AvatarImage";
import { useParams } from "next/navigation";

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

export default function ShopCard({ shop }) {


  const params = useParams();
  const slug = params?.slug;

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-4 max-w-sm mx-auto shadow-sm">
      {/* Shop image + name */}
      <div className="flex items-center gap-3 mb-2">
        <AvatarImage
          src={
            shop?.logo
              ? `${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${shop?.logo}`
              : "/assets/img/placeholder.jpg"
          }
          fallbackSrc="/assets/img/placeholder.jpg"
          alt={shop?.name}
          className="rounded-full border w-10 h-10"
        />
        <h2 className="text-lg font-semibold text-gray-800">
          {shop?.name || "Shop Name"}
        </h2>
      </div>

      {/* Rating */}
      <div className="flex items-center gap-1 mb-3">
        {renderStars(shop?.rating || 0)}
      </div>

     {shop?.slug && (
         
          <Link
        href={`/shop-details/${shop?.slug}`}
        className="inline-block text-yellow-600 hover:text-yellow-700 font-medium text-sm"
      >
        Visit Shop →
      </Link>
     )}
     
    </div>
  );
}
