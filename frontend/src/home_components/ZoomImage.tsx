import React, { useState } from "react";

const ZoomImage = ({ src, alt }) => {
  const [zoom, setZoom] = useState(false);
  const [transformOrigin, setTransformOrigin] = useState("center center");

  const handleMouseMove = (e) => {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;
    setTransformOrigin(`${x}% ${y}%`);
  };

  return (
    <div
      onMouseEnter={() => setZoom(true)}
      onMouseLeave={() => setZoom(false)}
      onMouseMove={handleMouseMove}
      className="relative w-full max-w-md rounded-2xl overflow-hidden border border-gray-200 shadow-sm mb-5 aspect-[4/3]"
    >
      <img
        src={src}
        alt={alt}
        className={`w-full h-full object-cover transition-transform duration-500 ease-out ${
          zoom ? "scale-175" : "scale-100"
        }`}
        style={{ transformOrigin }}
      />
    </div>
  );
};

export default ZoomImage;
