"use client";
import React, { useRef } from "react";
import { Navigation, Autoplay, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import TestimonialCard from "./TestimonialCard";

// Testimonial data
const testimonials = [
  {
    id: 1,
    quote:
      "This is a great design and I hope that we will create a website with a good signature. CHM team is reactive and kind. Thanks for the help so far.",
    name: "CASEY",
    role: "Stylist",
    image:
      "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=300&h=300&fit=crop",
  },
  {
    id: 2,
    quote:
      "Excellent support and quick delivery! The team was professional and met all expectations. Highly recommended!",
    name: "ALEX",
    role: "Designer",
    image:
      "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=300&h=300&fit=crop",
  },
  {
    id: 3,
    quote:
      "Absolutely love the final result. Great attention to detail and fast response from the support team.",
    name: "EMILY",
    role: "Developer",
    image:
      "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=300&h=300&fit=crop",
  },
];

const TestimonialSlider = () => {
  const prevRef = useRef(null);
  const nextRef = useRef(null);

  return (
    <div className="relative w-full max-w-md mx-auto py-10">
      {/* Navigation Buttons */}

      <div className="flex items-center justify-between mb-3 relative z-10 mt-5 p-2 bg-white rounded-md">
        <h2 className="font-bold text-base uppercase text-gray-800">
          Testimonial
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
      {/* <div className="flex justify-between mb-4">
        <button
          ref={prevRef}
          className="text-gray-600 bg-white border rounded-full w-8 h-8 flex items-center justify-center shadow hover:bg-gray-100"
        >
          &#8249;
        </button>
        <button
          ref={nextRef}
          className="text-gray-600 bg-white border rounded-full w-8 h-8 flex items-center justify-center shadow hover:bg-gray-100"
        >
          &#8250;
        </button>
      </div> */}

      {/* Swiper Slider */}
      <Swiper
        modules={[Navigation, Autoplay, Pagination]}
        spaceBetween={20}
        slidesPerView={1}
        loop={true}
        autoplay={{
          delay: 3500,
          disableOnInteraction: false,
        }}
        pagination={{
          clickable: true,
          el: ".custom-pagination", // use external dots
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
        {testimonials.map((item) => (
          <SwiperSlide key={item.id}>
            <TestimonialCard
              quote={item.quote}
              name={item.name}
              role={item.role}
              image={item.image}
            />
          </SwiperSlide>
        ))}
      </Swiper>

      {/* ✅ Real Swiper Dots */}
      <div className="custom-pagination flex justify-center gap-2 mt-5"></div>
    </div>
  );
};

export default TestimonialSlider;
