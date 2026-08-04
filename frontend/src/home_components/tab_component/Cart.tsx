"use client";
import React, { useState, useEffect } from "react";
import { ChevronDown, ChevronUp, Lock, Trash } from "lucide-react";
import EmptyCart from "./../EmptyCart";
import { useCartStore } from "@/store/cartStore";
import { toast } from "react-hot-toast";
import Skeleton, { SkeletonTheme } from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { usePathname, useRouter } from "next/navigation";
import { deleteCookie, getCookie } from "cookies-next";
import Link from "next/link";
import { checkQty } from "@/utils/checkQty";

interface PaymentProps {
  onNext: () => void;
}

const Cart: React.FC<PaymentProps> = ({ onNext }) => {

  const {
    items,
    totalPrice,
    updateQuantity,
    removeFromCart,
    couponDiscount,
    setCouponDiscount,
  } = useCartStore();
  

  const router = useRouter();
  const [token, setToken] = useState<string | null>(null);
  const [qty, setQty] = useState();
  
    useEffect(() => {
      const savedToken = getCookie("token");
      setToken(savedToken ? savedToken.toString() : null);
  
    }, []);

  const [couponOpen, setCouponOpen] = useState(false);
  const [couponCode, setCouponCode] = useState("");
  const [loading, setLoading] = useState(true);

  const subtotal = totalPrice();
  const total = subtotal - couponDiscount;

  useEffect(() => {
    // Simulate data loading
    const timer = setTimeout(() => setLoading(false), 1000);
    return () => clearTimeout(timer);
  }, []);


  const updateQty = async (product_id: number, variant_id: number | undefined, delta: number) => {
  const item = items.find(i => i.product_id === product_id && i.variant_id === variant_id);
  if (!item) return;
  const newQty = Math.max(1, item.quantity + delta);

  const stock = await checkQty(newQty, variant_id);
  
   if (stock) {
    
    updateQuantity(product_id, newQty, variant_id);

  }

};



  const handleApplyCoupon = () => {
    if (couponCode.trim().toLowerCase() === "save10") {
      const discount = subtotal * 0.1;
      setCouponDiscount(discount);
      toast.success("Coupon added successfully");
    } else {
      setCouponDiscount(0);
      toast.error("Invalid coupon code!");
    }
  };

  console.log('items',items);
  return (
    <section>
      <div className="bg-white min-h-screen px-2 py-10 md:px-10 lg:px-20">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">

          {/* Product List */}
          <div className="lg:col-span-2">
            <h2 className="text-lg font-bold mb-4">PRODUCT</h2>

            {/* 🟡 Skeleton while loading */}
            {loading ? (
              <SkeletonTheme baseColor="#f3f3f3" highlightColor="#ecebeb">
                {[1, 2, 3].map(i => (
                  <div key={i} className="border-b py-6 flex flex-col md:flex-row gap-6">
                    <Skeleton width={100} height={100} />
                    <div className="flex-1">
                      <Skeleton width={200} height={20} />
                      <Skeleton width={150} height={15} />
                      <Skeleton width={100} height={15} />
                      <div className="mt-4 flex gap-3">
                        <Skeleton width={30} height={30} />
                        <Skeleton width={30} height={30} />
                        <Skeleton width={30} height={30} />
                      </div>
                    </div>
                  </div>
                ))}
              </SkeletonTheme>
            ) : items.length === 0 ? (
              <EmptyCart />
            ) : (
              items.map(item => (
                <div
                  key={`${item.product_id}-${item.variant_id || "default"}`}
                  className="border-b py-6 flex flex-col md:flex-row gap-6"
                >
                  {item.image && (
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-18 h-18 object-cover"
                    />
                  )}

                  <div className="flex-1">
                    <h3 className="font-medium text-gray-800">{item.name}</h3>
                    {item.variant && (
                      <p className="text-sm text-gray-500">Variant: {item.variant}</p>
                    )}
                    <p className="text-sm text-gray-600 mt-2">Price: ৳{item.price.toFixed(2)}</p>

                    <div className="flex items-center gap-3 mt-4">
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

                    <button
                      onClick={() => removeFromCart(item.product_id, item.variant_id)}
                      className="text-xs text-gray-500 underline mt-2"
                    >
                      Remove item
                    </button>
                  </div>

                  <div className="md:w-24 text-right font-semibold text-gray-800">
                    ৳{(item.price * item.quantity).toFixed(2)}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Cart Summary */}
          <div>
            <h2 className="text-lg font-bold mb-4 border-b">CART TOTALS</h2>

            <div className="divide-y">
              {!couponDiscount && (
                <div
                  className="flex justify-between items-center p-2 cursor-pointer select-none"
                  onClick={() => setCouponOpen(!couponOpen)}
                >
                  <span className="font-medium">Add a coupon</span>
                  {couponOpen ? (
                    <ChevronUp className="w-4 h-4 text-gray-500" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-gray-500" />
                  )}
                </div>
              )}

              {!couponDiscount && couponOpen && (
                <div className="p-4 border-t flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="Enter coupon code"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    className="border rounded-lg px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-[#ff9900]"
                  />
                  <button
                    onClick={handleApplyCoupon}
                    className="bg-[#ff9900] hover:bg-[#dfa247] text-white px-4 py-2 rounded-lg font-semibold"
                  >
                    Apply
                  </button>
                </div>
              )}

              <div className="flex justify-between items-center p-4">
                <span>Subtotal</span>
                <span className="font-semibold">
                  {loading ? <Skeleton width={50} /> : `৳${subtotal.toFixed(2)}`}
                </span>
              </div>

              {couponDiscount > 0 && (
                <div className="flex justify-between items-center p-4">
                  <span className="text-green-600">Discount</span>
                  <span className="text-green-600 flex items-center gap-1">
                    - ৳{couponDiscount.toFixed(2)}
                    <Trash
                      size={16}
                      className="cursor-pointer text-[#e96d6d] hover:text-red-600 transition"
                      onClick={() => {
                        setCouponDiscount(0);
                        toast.success("Coupon removed");
                      }}
                    />
                  </span>
                </div>
              )}

              <div className="flex justify-between items-center p-4 font-semibold">
                <span>Total</span>
                <span>
                  {loading ? <Skeleton width={50} /> : `৳${total.toFixed(2)}`}
                </span>
              </div>
            </div>
          </div>

        </div>

        {/* Bottom Navigation Buttons */}

       {token ? (
  <div className="flex justify-end items-center pt-4">
    <button
      onClick={onNext}
      disabled={items.length === 0}
      className={`px-6 py-2 rounded-lg flex items-center space-x-2 transition 
        ${items.length === 0
          ? "bg-gray-300 text-gray-500 cursor-not-allowed"
          : "bg-[#ff9900] text-white hover:bg-orange-600"
        }`}
    >
      <Lock size={16} />
      <span>Continue</span>
    </button>
  </div>
) : (
  <div className="flex justify-end items-center pt-4">
    <Link
      href="/my-account"
      className={`px-6 py-2 rounded-lg flex items-center space-x-2 transition 
        ${items.length === 0
          ? "bg-gray-300 text-gray-500 cursor-not-allowed"
          : "bg-[#ff9900] text-white hover:bg-orange-600"
        }`}
    >
      <Lock size={16} />
      <span>Continue</span>
    </Link>
  </div>
)}

        
      </div>
    </section>
  );
};

export default Cart;
