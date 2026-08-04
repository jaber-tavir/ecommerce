"use client";
import React, { useState } from "react";
import {Menu, ChevronDown,ChevronUp  } from "lucide-react";
const ProductDescription = ({ description, open = true}) => {
    const [isOpen, setIsOpen] = useState(open);
    const handleToggle = () => {
        setIsOpen(!isOpen); // toggle state
    };

	return (
        <section className="border border-gray-200 overflow-hidden w-full mx-auto mt-15">
            <div className="bg-yellow-500 text-white px-4 py-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                {/* You can use Menu or another icon */}
                <Menu className="h-5 w-5" />
                <h2 className="font-semibold text-lg">Description</h2>
                </div>
                <button onClick={handleToggle}>
                {isOpen ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
                </button>
            </div>

            {/* Content */}
            {isOpen && (
                <div className="px-4 py-4 bg-white text-gray-700 text-sm">
                    {description?.replace(/<[^>]+>/g, '')}
                </div>
            )}
        </section>
	);
};

export default ProductDescription;
