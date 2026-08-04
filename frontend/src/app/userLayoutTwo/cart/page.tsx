"use client";
import React, { useState } from "react";
import "./../../tailwind.css";
import Header from "../../../home_components/Header";
import Footer from "../../../home_components/Footer";
import { ChevronDown, ChevronUp } from "lucide-react"; 
import { toast } from "react-hot-toast";
const CartPage = () => {
  const [cartItems, setCartItems] = useState([
    {
      id: 1,
      name: "Fit Long Poplin Shirt",
      image:
        "https://images.unsplash.com/photo-1512436991641-6745cdb1723f?w=600&h=400&fit=crop",
      price: 150,
      oldPrice: 239,
      save: 89,
      qty: 1,
      desc: "Phasellus pretium enim vel feugiat porta. Duis ultricies accumsan volutpat. Morbi congue id libero ut...",
    },
    {
      id: 2,
      name: "Nulla mollis vulpu",
      image:
        "https://images.unsplash.com/photo-1603791440384-56cd371ee9a7?w=800&h=800&fit=crop",
      price: 225,
      oldPrice: 330,
      save: 105,
      qty: 1,
      desc: "Ut ac consectetur urna. Curabitur sollicitudin pretium porttitor. Vestibulum porta viverra turpis vitae dictum.",
    },
    {
      id: 3,
      name: "Sit amet cursus",
      image:
        "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=300&h=300&fit=crop",
      price: 300,
      oldPrice: 379,
      save: 79,
      qty: 1,
      desc: "Donec congue cursus elit, a tempus odio congue nec. Suspendisse pulvinar nibh et venenatis sagittis.",
    },
  ]);

  const [couponOpen, setCouponOpen] = useState(false);
  const [couponCode, setCouponCode] = useState("");
  const [discount, setDiscount] = useState(0);


  const handleQtyChange = (id, delta) => {
    setCartItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, qty: Math.max(1, item.qty + delta) } : item
      )
    );
  };

  const handleRemove = (id) => {
    setCartItems((prev) => prev.filter((item) => item.id !== id));
  };

  const subtotal = cartItems.reduce((sum, i) => sum + i.price * i.qty, 0);
  const total = subtotal - discount;

  const handleApplyCoupon = () => {
    if (couponCode.trim().toLowerCase() === "save10") {
      setDiscount(subtotal * 0.1);
      alert("Coupon applied! You got 10% off.");
    } else {
      setDiscount(0);
      alert("Invalid coupon code!");
    }
  };

  return (
    <section>
      <Header />

      <div className="bg-white min-h-screen px-6 py-10 md:px-16 lg:px-24">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
      
          <div className="lg:col-span-2">
            <h2 className="text-lg font-bold mb-4">PRODUCT</h2>

            {cartItems.map((item) => (
              <div
                key={item.id}
                className="border-b py-6 flex flex-col md:flex-row gap-6"
              >
            
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-18 h-18 object-cover "
                />

                {/* DETAILS */}
                <div className="flex-1">
                  <h3 className="font-medium text-gray-800">{item.name}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="line-through text-gray-400 text-sm">
                      ${item.oldPrice.toFixed(2)}
                    </span>
                    <span className="text-[#ff9900] font-semibold">
                      ${item.price.toFixed(2)}
                    </span>
                  </div>
                  <div className="bg-red-100 text-[#ff9900] text-xs font-semibold px-2 py-1 inline-block mt-1 rounded">
                    SAVE ${item.save}
                  </div>
                  <p className="text-sm text-gray-500 mt-2">{item.desc}</p>

                  {/* Quantity */}
                  <div className="flex items-center gap-3 mt-4">
                    <button
                      onClick={() => handleQtyChange(item.id, -1)}
                      className="px-3 py-1 border text-[#ff9900] rounded hover:bg-gray-100"
                    >
                      -
                    </button>
                    <span>{item.qty}</span>
                    <button
                      onClick={() => handleQtyChange(item.id, 1)}
                      className="px-3 py-1 border text-[#ff9900] rounded hover:bg-gray-100"
                    >
                      +
                    </button>
                  </div>

                  {/* Remove */}
                  <button
                    onClick={() => handleRemove(item.id)}
                    className="text-xs text-gray-500 underline mt-2"
                  >
                    Remove item
                  </button>
                </div>

                {/* PRICE */}
                <div className="md:w-24 text-right font-semibold text-gray-800">
                  ${(item.price * item.qty).toFixed(2)}
                </div>
              </div>
            ))}
          </div>

        
          <div>
            <h2 className="text-lg font-bold mb-4 border-b">CART TOTALS</h2>
            <div className=" divide-y ">
             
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

          
              {couponOpen && (
                <div className="p-4 border-t flex items-center gap-2 transition-all duration-300 animate-fadeIn">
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
                <span className="font-semibold">${subtotal.toFixed(2)}</span>
              </div>

              {/* Discount (if applied) */}
              {discount > 0 && (
                <div className="flex justify-between items-center p-4 text-green-600">
                  <span>Discount</span>
                  <span>- ${discount.toFixed(2)}</span>
                </div>
              )}

              {/* Total */}
              <div className="flex justify-between items-center p-4 font-semibold">
                <span>Total</span>
                <span>${total.toFixed(2)}</span>
              </div>
            </div>

            {/* Checkout Button */}
            <button className="mt-5 w-full bg-[#ff9900] hover:bg-[#dfa247] text-white py-3 rounded-lg font-semibold transition-colors">
              Proceed to Checkout
            </button>
          </div>
        </div>
      </div>

      <Footer />
    </section>
  );
};

export default CartPage;
