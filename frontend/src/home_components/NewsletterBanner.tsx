import React from "react";

const NewsletterBanner = () => {
  return (
    <div className="text-white py-8 px-6 md:px-16 flex flex-col md:flex-row items-center justify-between gap-4">
      {/* Left Text */}
      <h2 className="text-md font-semibold text-center md:text-left leading-tight">
        NEWSLETTER SIGNUP
      </h2>

      {/* Right Input + Button */}
      <form className="flex w-full md:w-1/2 bg-white rounded-md overflow-hidden">
        <input
          type="email"
          placeholder="Email address"
          className="flex-grow px-4 py-3 text-black outline-none"
        />
        <button
          type="submit"
          className="bg-[#ff9900] hover:bg-[#f39d1c] text-white px-6 font-semibold transition"
        >
          SUBSCRIBE
        </button>
      </form>
    </div>
  );
};

export default NewsletterBanner;
