"use client";

import { useState,useEffect } from "react";
import { ShoppingCart, Trash2, User, Search, Eye, ArrowUp } from "lucide-react";
import Link from "next/link";
import { useCartStore } from "@/store/cartStore";
import { deleteCookie, getCookie } from "cookies-next";

import EmptyCart from "./EmptyCart";
import { checkQty } from "@/utils/checkQty";

export default function FloatingCart() {
  const [open, setOpen] = useState(false);
  const { items, removeFromCart, updateQuantity, totalPrice } = useCartStore();

   const [token, setToken] = useState<string | null>(null);
  
    useEffect(() => {
      const savedToken = getCookie("token");
      setToken(savedToken ? savedToken.toString() : null);
  
    }, []);

  const handleScrollUp = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };
    

 const updateQty = async (product_id: number, variant_id: number | undefined, delta: number) => {
  const item = items.find(i => i.product_id === product_id && i.variant_id === variant_id);
  if (!item) return;
  const newQty = Math.max(1, item.quantity + delta);

  const stock = await checkQty(newQty, variant_id);
  
   if (stock) {
    
    updateQuantity(product_id, newQty, variant_id);

  }

};


  return (
    <>
      {/* Vertical Floating Buttons */}
      <div className="fixed right-2 top-1/2 -translate-y-1/2 flex flex-col  z-50">
        <button
          onClick={() => setOpen(true)}
          className="w-12 h-12 bg-[#ff9900] text-white flex items-center justify-center  shadow hover:bg-[#b97206] transition"
          title="Cart"
        >
          <ShoppingCart className="w-6 h-6" />
        </button>
          {token && (
        <Link href="/wishlist"
          className="w-12 h-12 bg-[#ff9900] text-white flex items-center justify-center  shadow hover:bg-[#b97206] transition"
          title="Wishlist"
        >
          <Eye className="w-6 h-6" />
        </Link>

          )}

        {token && (
          <Link
            href="/my-account"
            className="w-12 h-12 bg-[#ff9900] text-white flex items-center justify-center shadow hover:bg-[#b97206] transition"
            title="Account"
          >
            <User className="w-6 h-6" />
          </Link>
        )}

       
        <button
          className="w-12 h-12 bg-[#ff9900] text-white flex items-center justify-center shadow hover:bg-[#b97206] transition"
          title="Search"
        >
          <Search className="w-6 h-6" />
        </button>
        <button onClick={handleScrollUp}
          className="w-12 h-12 bg-[#ff9900] text-white flex items-center justify-center shadow hover:bg-[#b97206] transition"
          title="Scroll Up"
        >
          <ArrowUp className="w-6 h-6" />
        </button>
      </div>

      {/* Right Side Drawer */}
      <div
        className={`fixed top-0 right-0 h-full w-80 sm:w-96 bg-white shadow-2xl transform transition-transform duration-500 ${open ? "translate-x-0" : "translate-x-full"
          } z-50 flex flex-col`}
      >
        {/* Header */}
        <div className="flex justify-between items-center p-4 border-b bg-gray-50">
          <h2 className="text-lg font-semibold">
            Shopping Cart ({items.length})
          </h2>
          <button
            onClick={() => setOpen(false)}
            className="text-gray-500 hover:text-gray-700"
          >
            ✕
          </button>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {items.length === 0 ? (
            <p className="text-gray-500 text-center mt-10">Your cart is empty 😔</p>
          ) : (
            items.map((item) => (
              <div
                key={`${item.product_id}-${item.variant_id || "default"}`}
                className="flex items-center justify-between rounded-lg p-2 border"
              >
                {item.image && (
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-14 h-14 object-cover rounded-md"
                  />
                )}
                <div className="flex-1 ml-3">
                  <h3 className="font-semibold text-gray-800">{item.name}</h3>
                  {item.variant && (
                    <p className="text-gray-500 text-sm">Variant: {item.variant}</p>
                  )}
                  <div className="flex items-center gap-2 mt-1">
                    <button
                        onClick={() => updateQty(item.product_id, item.variant_id, -1)}
                        className="px-3 py-1 border text-[#ff9900] rounded hover:bg-gray-100"
                      >-</button>

                      <span>{item.quantity}</span>

                      <button
                        onClick={() => updateQty(item.product_id, item.variant_id, 1)}
                        className="px-3 py-1 border text-[#ff9900] rounded hover:bg-gray-100"
                      >+</button>

                    
                  </div>
                  <p className="text-[#ff9900] text-sm mt-1">
                    ৳{(item.price * item.quantity).toFixed(2)}
                  </p>
                </div>
                <button
                  onClick={() => removeFromCart(item.product_id, item.variant_id)}
                  className="text-gray-500 hover:text-red-500"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="border-t p-4 space-y-3 bg-white">
          <div className="flex justify-between text-base font-semibold">
            <span>SUBTOTAL:</span>
            <span className="text-[#ff9900]">৳{totalPrice().toFixed(2)}</span>
          </div>

          <div className="flex space-x-2 pt-2">
            <Link
              onClick={() => setOpen(false)}
              href="/checkout-tab"
              className="flex-1 bg-[#ff9900] text-center text-white p-3 py-2 rounded-md hover:bg-[#d8880f] transition"
            >
              VIEW CART
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
