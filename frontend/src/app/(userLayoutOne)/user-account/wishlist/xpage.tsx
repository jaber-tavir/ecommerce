"use client";
import React, { useState, useEffect } from 'react';
import { ChevronLeft, CreditCard, Plus, Trash2, Edit, User, Search, Menu, X } from 'lucide-react';
import { useTheme } from "../../hooks/useTheme";
import "./../../../tailwind.css";
import { getCookie } from "cookies-next";
import { useCartStore } from "../../../../store/cartStore";
import UserCardItem from '../../components/ui/UserCardItem';

const UserDashboard = () => {


  const totalItems = useCartStore((state) => state.totalItems());
  const { darkMode, toggleDarkMode, isLoaded, cardBg } = useTheme();

  const [dashboardData, setDashboardData] = useState();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);

    const fetchDashboard = async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/users/me`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${getCookie("token")}`,
            },
            signal: controller.signal,
          }
        );

        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
        const json = await res.json();

        setDashboardData(json);
      } catch (err: any) {
        if (err.name !== "AbortError") console.error("Failed to fetch order details:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();

    return () => controller.abort();
  }, []);


  const primaryButton = darkMode
    ? "bg-cyan-500 hover:bg-cyan-600 text-white"
    : "bg-cyan-600 hover:bg-cyan-700 text-white";

  const secondaryButton = darkMode
    ? "border border-cyan-900 text-gray-300 hover:bg-[#022c33]"
    : "border border-gray-300 text-gray-700 hover:bg-gray-50";







    const wishlistItems = [
        { id: 1, name: 'iPhone 17 Pro Max', details: 'White | 256GB', price: '$1,599.00', stock: 'In Stock', qty: 1, image: '/images/product_14.png' },
        { id: 2, name: 'Wool mouliné jacket', details: 'Grey | Size 42', price: '$899.00', stock: 'In Stock', qty: 1, image: '/images/product_1.png' },
        { id: 3, name: 'Nike Air Max Plus VII', details: 'White | Size EU 42', price: '$720.00', stock: 'Out of stock', qty: 1, image: '/images/product_3.png' },
        { id: 4, name: 'Nike Air Max Plus VII', details: 'White | Size EU 42', price: '$720.00', stock: 'Out of stock', qty: 1, image: '/images/product_23.png' },
        { id: 5, name: 'Wool mouliné jacket', details: 'Grey | Size 42', price: '$899.00', stock: 'In Stock', qty: 1, image: '/images/product_14.png' },
        { id: 6, name: 'Nike Air Max Plus VII', details: 'White | Size EU 42', price: '$720.00', stock: 'Out of stock', qty: 1, image: '/images/product_14.png' }
    ];

  return (
     <div className="space-y-6">
            <div>
                <h2 className="text-2xl font-semibold mb-2">My Wishlist</h2>
                <p className={darkMode ? "text-gray-400" : "text-gray-600"}>{wishlistItems.length} items saved</p>
            </div>

            <div className="space-y-4">
                {wishlistItems.map((item) => (
                    <UserCardItem
                        key={item.id}
                        item={item}
                        darkMode={darkMode}
                        updateQty={() => { }}
                        removeFromCart={() => { }}
                    />
                ))}
            </div>
        </div>
  );

}

export default UserDashboard;