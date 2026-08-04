"use client"
import React from "react";
import { Trash2,ShoppingCart, Eye  } from "lucide-react";
import Header from "../../../home_components/Header";
import Footer from "../../../home_components/Footer";
import "./../../tailwind.css";
import { useCartStore } from "@/store/cartStore";
import AvatarImage from "@/components/AvatarImage";
import Link from "next/link";
const Wishlist = () => {

  const wishLists = useCartStore((state) => state.wishLists);
  const removeFromWishlist = useCartStore((state) => state.removeFromWishlist);


  return (
    <>
      <Header />

    <main className="px-6 py-12 ">
         <div className="p-6 bg-white ">
      <h2 className="text-2xl font-bold mb-6">My wishlist</h2>

      <div className="grid grid-cols-12 text-sm font-semibold border-b border-b-[#ff9900] border-gray-200 pb-2 mb-4">
        <div className="col-span-6 md:col-span-6">Product name</div>
        <div className="col-span-3 md:col-span-3">Unit price</div>
        <div className="col-span-3 md:col-span-3">Action</div>
      </div>

      {wishLists.map((item) => (
        <div
          key={item.product_id}
          className="grid grid-cols-12 items-center border-b border-gray-100 py-4"
        >
          {/* Trash Icon */}
          <div className="col-span-1 flex justify-center">
            <button onClick={() => removeFromWishlist(item.product_id)} className="text-gray-400 hover:text-red-500 transition">
              <Trash2 className="w-5 h-5" />
            </button>
          </div>

          {/* Product Info */}
          <div className="col-span-5 flex items-center gap-4">
           
           <AvatarImage
              src={
                item.image
                  ? `${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${item.image}`
                  : "/assets/img/placeholder.jpg"
              }
              fallbackSrc='/assets/img/placeholder.jpg'
              width={50}
              height={50}
              alt={item?.name}
              className='w-16 h-16 object-contain rounded-md'
            />

            <span className="font-medium text-gray-700">{item?.name}</span>
          </div>

          {/* Price */}
          <div className="col-span-3">
            
            <span className="text-pink-500 font-semibold">
              ৳{item?.price?.toFixed(2)}
            </span>
          </div>

          {/* Stock & Button */}
          <div className="col-span-3 flex items-center justify-between md:justify-start md:gap-6">
            {/* <span className="text-gray-800">{item.stock}</span> */}
            <Link href={`/product-details/${item?.slug}`} title="add to cart" className="bg-[#ff9900] hover:bg-[##f89e18] text-white px-5 py-2 rounded-md font-semibold transition">
              <Eye  className="w-5 h-5" />
            </Link>
          </div>
        </div>
      ))}
    </div>
      </main>

      <Footer />
    </>
  );
};

export default Wishlist;
