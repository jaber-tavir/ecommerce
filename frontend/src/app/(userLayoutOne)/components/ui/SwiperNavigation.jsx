import { ArrowLeft, ArrowRight } from "lucide-react";

export default function SwiperNavigation({ prevRef, nextRef, darkMode }) {
  return (
    <div className="flex items-center justify-end mt-6 relative z-10 p-2 rounded-md">
      <div className="flex gap-2 items-center">
        <button 
          ref={prevRef} 
          className={`rounded-full border p-2 font-semibold ${
            darkMode 
              ? "bg-[#373738] text-[#07B6CD] border-[#373738]" 
              : "bg-gray-200 text-[#07B6CD] border-gray-300"
          }`}
        >
          <ArrowLeft size={16} />
        </button>
        <button 
          ref={nextRef} 
          className={`rounded-full border p-2 font-semibold ${
            darkMode 
              ? "bg-[#373738] text-[#07B6CD] border-[#373738]" 
              : "bg-gray-200 text-[#07B6CD] border-gray-300"
          }`}
        >
          <ArrowRight size={16} />
        </button>
      </div>
    </div>
  );
}