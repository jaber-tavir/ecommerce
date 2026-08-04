"use client";
import React from "react";
import Image from "next/image";
import AvatarImage from "@/components/AvatarImage";

const EmptyCart = () => {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      {/* Cart Icon */}
      <div className="relative w-32 h-32">
        <div className="absolute inset-0 rounded-full border-[3px] border-yellow-400 animate-spin-slow"></div>
      
         <AvatarImage src={`${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/emptycart.png`
												
                }
                fallbackSrc='/assets/img/placeholder.jpg'
                width={200}
                height={200}
                alt={"dd"}
                className='object-contain p-4 rounded-full'
			/>
      
      </div>

     
      <p className="text-gray-400 text-sm mt-1">
        Add items to your cart to continue shopping.
      </p>
    </div>
  );
};

export default EmptyCart;
