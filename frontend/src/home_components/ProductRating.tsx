"use client";
import React, { useState } from "react";
import {Menu, ChevronDown,ChevronUp  } from "lucide-react";
import Rating from "./Rating";
import { siteData } from "../data/siteData";
import { Star } from "lucide-react";

const ProductRating = ({ product, open = true}) => {
    const [isOpen, setIsOpen] = useState(open);
    const handleToggle = () => {
        setIsOpen(!isOpen); // toggle state
    };

     
    
            const renderStars = (rating) => {
            const stars = [];
            const fullStars = Math.floor(rating);

            for (let i = 0; i < 5; i++) {
                stars.push(
                <Star 
                    key={i}
                    className={`h-4 w-4 ${
                    i < fullStars ? "text-yellow-500 fill-yellow-500" : "text-gray-300"
                    }`}
                />
                );
            }

            return stars;
            };


	return (
        <section className="border border-gray-200 overflow-hidden w-full mx-auto my-5">
            <div className="bg-yellow-500 text-white px-4 py-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                {/* You can use Menu or another icon */}
                <Menu className="h-5 w-5" />
                <h2 className="font-semibold text-lg">Rating</h2>
                </div>
                <button onClick={handleToggle}>
                {isOpen ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
                </button>
            </div>

            {/* Content */}
            {isOpen && (
                
              <div className="px-4 py-4 bg-white text-gray-700 text-sm">
                <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-gray-200">
                  {/* Left side */}
                  <div className="flex flex-col items-center justify-center py-3 md:pr-4 text-center">
                    <h1 className="text-3xl font-semibold text-gray-800 mb-1">{product.rating}</h1>
                    <p className="mt-1 text-gray-500">Out of 5.00</p>
                    <div className="flex items-center justify-center text-gray-500 text-sm mt-1">
                      {renderStars(product.rating)}
                    </div>
                   <p className="mt-1 text-gray-500">{product.reviews?.length || 0} Reviews</p>
                  </div>

                  {/* Right side */}
                  <div className="pt-3 md:pl-4 flex justify-center">
                    <Rating product={product} />
                  </div>
                </div>
              </div>

            )}
        </section>
	);
};

export default ProductRating;
