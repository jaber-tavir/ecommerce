"use client";
import React from "react";
import AvatarImage from "../../../../components/AvatarImage";

const Brand = ({ img, title, content, darkMode }) => {
  return (
    <div
      className={`group h-full flex items-start gap-4 p-4 md:p-5 rounded-2xl border transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg
        ${
          darkMode
            ? "bg-theme-card border-primary/20 hover:border-primary/50 hover:shadow-primary/10"
            : "bg-surface border-border/60 hover:border-primary/30 hover:shadow-primary/5"
        }`}>
      {/* Icon */}
      <div
        className={`flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center overflow-hidden
          ${darkMode ? "bg-primary/20" : "bg-primary-50"}`}>
        <AvatarImage
          src={
            img
              ? `${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${img}`
              : "/assets/img/placeholder.jpg"
          }
          fallbackSrc="/assets/img/placeholder.jpg"
          alt={title}
          className="w-7 h-7 object-contain"
        />
      </div>
      {/* Text */}
      <div className="flex-1 min-w-0">
        <p
          className={`text-sm font-bold leading-tight mb-1
            ${darkMode ? "text-primary-100" : "text-text-primary"}`}>
          {title}
        </p>
        <p
          className={`text-xs leading-relaxed
            ${darkMode ? "text-theme-gray" : "text-text-secondary"}`}>
          {content}
        </p>
      </div>
    </div>
  );
};

export default Brand;
