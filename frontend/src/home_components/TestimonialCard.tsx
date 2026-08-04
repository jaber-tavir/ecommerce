"use client";
import React from "react";

interface TestimonialCardProps {
  quote: string;
  name: string;
  role: string;
  image: string;
}

const TestimonialCard: React.FC<TestimonialCardProps> = ({
  quote,
  name,
  role,
  image,
}) => {
  return (
    <div className="bg-white rounded-2xl shadow-md overflow-hidden text-center w-full max-w-sm mx-auto">
      {/* Quote Section */}
      <div className="bg-blue-600 text-white px-6 py-10 rounded-t-2xl relative">
        <div className="text-5xl leading-none mb-4">“</div>
        <p className="text-base leading-relaxed">{quote}</p>
      </div>

      {/* Image Section */}
      <div className=" flex justify-center">
        <div className="w-20 h-20 rounded-full border-4 border-white overflow-hidden shadow-lg bg-white flex items-center justify-center">
          <img
            src={image}
            alt={name}
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      {/* Info Section */}
      <div className="mt-4 pb-6">
        <h3 className="text-lg font-bold text-gray-900">{name}</h3>
        <p className="text-sm text-gray-500">{role}</p>
      </div>
    </div>
  );
};

export default TestimonialCard;
