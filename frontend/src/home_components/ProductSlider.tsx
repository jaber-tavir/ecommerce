"use client";
import React, { useRef, useEffect } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Autoplay } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import { siteData } from "../data/siteData";
import { Heart, Eye, RefreshCcw, ShoppingCart } from "lucide-react";

const ProductSlider = ({slider_title}) => {
  const newArrivals = siteData.newArrivals;
  const prevRef = useRef(null);
  const nextRef = useRef(null);

  const renderStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);

    for (let i = 0; i < fullStars; i++) {
      stars.push(
        <span key={i} className="text-warning">
          ★
        </span>
      );
    }

    const remainingStars = 5 - fullStars;
    for (let i = 0; i < remainingStars; i++) {
      stars.push(
        <span key={`empty-${i}`} className="text-border">
          ★
        </span>
      );
    }

    return stars;
  };

  return (
    <div className=" relative mt-1">
        {/* Banner Image */}
      <div className="relative group bg-white rounded-xl shadow overflow-hidden hover:shadow-md transition-all duration-300 mt-5">
        <div className="p-5">
          <img
            src= {slider_title ==='BESTSELLERS'? "https://demo.wpthemego.com/themes/sw_xtore6/wp-content/uploads/2024/06/banner-62.jpg" : " https://demo.wpthemego.com/themes/sw_xtore6/wp-content/uploads/2024/07/Banner_Sidebar.jpg"}
            alt=""
            className="w-full h-auto object-contain transition-transform duration-300 group-hover:scale-105 rounded-xl"
          />
        </div>
      </div>
      {/* Header */}
      <div className="flex items-center justify-between mb-3 relative z-10 mt-5 p-2 bg-white rounded-md">
        <h2 className="font-bold text-base uppercase text-gray-800">
         {slider_title}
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

      {/* Swiper Slider */}
      <Swiper
        modules={[Navigation, Autoplay]}
        spaceBetween={20}
        slidesPerView={1}
        loop={true}
        autoplay={{
          delay: 3000,
          disableOnInteraction: false,
        }}
        navigation={{
          prevEl: prevRef.current,
          nextEl: nextRef.current,
        }}
        onBeforeInit={(swiper) => {
          // @ts-ignore
          swiper.params.navigation.prevEl = prevRef.current;
          // @ts-ignore
          swiper.params.navigation.nextEl = nextRef.current;
        }}
      >
        {newArrivals.map((product) => (
          <SwiperSlide key={product.id}>
            <div className="relative group bg-white rounded-xl shadow overflow-hidden hover:shadow-md transition-all duration-300">
              {/* Product Image */}
              <div className="relative p-5">
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-60 object-contain mx-auto transition-transform duration-300 group-hover:scale-105"
                />

                {/* Hover Buttons */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 flex flex-col justify-center items-center gap-3 transition-all duration-300 bg-transparent">
                  <button className="flex items-center gap-2 bg-[#FF9900] text-white text-sm font-semibold px-5 py-2 rounded-full shadow transition">
                    <ShoppingCart className="w-4 h-4 text-[#FF9900]" />
                    Add to Cart
                  </button>

                  <div className="flex gap-3">
                    <button className="bg-white w-9 h-9 rounded-full flex items-center justify-center shadow hover:bg-gray-100 transition">
                      <Heart className="w-4 h-4 text-[#FF9900]" />
                    </button>
                    <button className="bg-white w-9 h-9 rounded-full flex items-center justify-center shadow hover:bg-gray-100 transition">
                      <Eye className="w-4 h-4 text-[#FF9900]" />
                    </button>
                    <button className="bg-white w-9 h-9 rounded-full flex items-center justify-center shadow hover:bg-gray-100 transition">
                      <RefreshCcw className="w-4 h-4 text-[#FF9900]" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Product Info */}
              <div className="p-4 text-left">
                <p className="text-gray-700 font-medium truncate">
                  {product.name}
                </p>
                <span>{renderStars(product.rating)}</span>
                <p className="text-gray-900 font-semibold mt-1">
                  ৳{product.price.toFixed(2)}
                </p>
              </div>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>

    
    </div>
  );
};

export default ProductSlider;
