"use client";
import React, { useState, useEffect } from 'react';
import { ChevronLeft, CreditCard, Plus, Trash2, Edit, User, Search, Menu, X } from 'lucide-react';
import { useTheme } from "../../hooks/useTheme";
import "./../../../tailwind.css";
// import UserCardItem from '../components/ui/UserCardItem';
import { getCookie } from "cookies-next";
import { useCartStore } from "../../../../store/cartStore";

const UserDashboard = () => {


     const totalItems = useCartStore((state) => state.totalItems());
    const { darkMode, toggleDarkMode, isLoaded } = useTheme();
    const [activeTab, setActiveTab] = useState('dashboard');
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [isMobile, setIsMobile] = useState(false);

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

    // Theme variables
    const themeClasses = darkMode
        ? "bg-[#0e1a1f] text-white"
        : "bg-gray-50 text-gray-900";

    const containerBg = darkMode 
        ? "bg-[#011F23] border-[#07B6CD]" 
        : "bg-white border-[#07B6CD]";
    
    const cardBg = darkMode 
        ? "bg-teal-800 bg-opacity-50 border-[#004D57]" 
        : "bg-gray-50 border-gray-300";
    
    const inputBg = darkMode 
        ? "bg-[#003639] border-[#004D57]" 
        : "bg-white border-gray-300";
    
    const primaryButton = darkMode 
        ? "bg-cyan-500 hover:bg-cyan-600 text-white" 
        : "bg-cyan-600 hover:bg-cyan-700 text-white";
    
    const secondaryButton = darkMode 
        ? "border border-cyan-900 text-gray-300 hover:bg-[#022c33]" 
        : "border border-gray-300 text-gray-700 hover:bg-gray-50";

    const [notifications, setNotifications] = useState({
        orderUpdates: true,
        promotionalEmails: true,
        newArrivals: false
    });


    console.log('dashboardData',dashboardData)
   

    const recentOrders = [
        {
            seller: 'Gucci',
            orderNumber: 'Order#Meta31241251',
            orderDate: '24/11/2025, 11:23 AM',
            deliveryDate: '28/11/2025',
            total: '$3,362.00'
        },
        {
            seller: 'Louis Vuitton',
            orderNumber: 'Order#Meta31241251',
            orderDate: '24/11/2025, 11:23 AM',
            deliveryDate: '28/11/2025',
            total: '$3,362.00'
        },
        {
            seller: 'Balenciaga',
            orderNumber: 'Order#Meta31241251',
            orderDate: '24/11/2025, 11:23 AM',
            deliveryDate: '24/11/2025',
            total: '$3,362.00'
        }
    ];

    const wishlistItems = [
        { id: 1, name: 'iPhone 17 Pro Max', details: 'White | 256GB', price: '$1,599.00', stock: 'In Stock', qty: 1, image: '/images/product_14.png' },
        { id: 2, name: 'Wool mouliné jacket', details: 'Grey | Size 42', price: '$899.00', stock: 'In Stock', qty: 1, image: '/images/product_1.png' },
        { id: 3, name: 'Nike Air Max Plus VII', details: 'White | Size EU 42', price: '$720.00', stock: 'Out of stock', qty: 1, image: '/images/product_3.png' },
        { id: 4, name: 'Nike Air Max Plus VII', details: 'White | Size EU 42', price: '$720.00', stock: 'Out of stock', qty: 1, image: '/images/product_23.png' },
        { id: 5, name: 'Wool mouliné jacket', details: 'Grey | Size 42', price: '$899.00', stock: 'In Stock', qty: 1, image: '/images/product_14.png' },
        { id: 6, name: 'Nike Air Max Plus VII', details: 'White | Size EU 42', price: '$720.00', stock: 'Out of stock', qty: 1, image: '/images/product_14.png' }
    ];

    const cards = [
        {
            id: 1,
            type: 'Node Meta',
            number: '•••• •••• •••• 4242',
            holder: 'Tasif Zabed',
            expiry: '12/26',
            isPrimary: false,
            color: darkMode ? 'bg-gradient-to-br from-slate-700 to-slate-800' : 'bg-gradient-to-br from-slate-600 to-slate-700'
        },
        {
            id: 2,
            type: 'Mastercard',
            number: '•••• •••• •••• 4242',
            holder: 'Tasif Zabed',
            expiry: '12/26',
            isPrimary: true,
            color: darkMode ? 'bg-gradient-to-br from-blue-600 to-blue-800' : 'bg-gradient-to-br from-blue-500 to-blue-700'
        }
    ];


    return (
  <>
    <div className="space-y-6">
      {/* header */}
      <div>
        <h2 className="text-2xl font-semibold mb-2">User Dashboard</h2>
        <p className={darkMode ? "text-gray-400" : "text-gray-600"}>
          Manage your orders and track performance
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className={`${cardBg} rounded-lg p-6`}>
          <div className={darkMode ? "text-gray-300" : "text-gray-600"}>In Courier</div>
          <div className="text-4xl font-bold">{dashboardData?.in_courier}</div>
        </div>

        <div className={`${cardBg} rounded-lg p-6`}>
          <div className={darkMode ? "text-gray-300" : "text-gray-600"}>Processing</div>
          <div className="text-4xl font-bold">{dashboardData?.processing}</div>
        </div>

        <div className={`${cardBg} rounded-lg p-6`}>
          <div className={darkMode ? "text-gray-300" : "text-gray-600"}>Return</div>
          <div className="text-4xl font-bold">{dashboardData?.return}</div>
        </div>

        <div className={`${cardBg} rounded-lg p-6`}>
          <div className={darkMode ? "text-gray-300" : "text-gray-600"}>Wishlist Items</div>
          <div className="text-4xl font-bold">{dashboardData?.wishlists}</div>
        </div>

        <div className={`${cardBg} rounded-lg p-6`}>
          <div className={darkMode ? "text-gray-300" : "text-gray-600"}>Cart Items</div>
          <div className="text-4xl font-bold">{totalItems}</div>
        </div>
      </div>

      {/* Recent Orders */}
      <div>
        <h3 className="text-xl font-semibold mb-4">Recent Orders</h3>
        <div className={`${darkMode ? 'bg-teal-800 bg-opacity-50 border-[#004D57]' : 'bg-white border-gray-300'} rounded-lg overflow-hidden border`}>
          
          <div className="overflow-x-auto">
            <table className="w-full min-w-[768px]">
              <thead>
                <tr className={`${darkMode ? 'bg-cyan-500' : 'bg-cyan-600'} text-white`}>
                  <th className="px-4 sm:px-6 py-3">Seller</th>
                  <th className="px-4 sm:px-6 py-3">Order Number</th>
                  <th className="px-4 sm:px-6 py-3">Order Placed</th>
                  <th className="px-4 sm:px-6 py-3">Delivery</th>
                  <th className="px-4 sm:px-6 py-3">Total</th>
                  <th className="px-4 sm:px-6 py-3">Action</th>
                </tr>
              </thead>

              <tbody className={`${darkMode ? 'divide-y divide-[#004D57]' : 'divide-y divide-gray-300'}`}>
                {recentOrders.map((order, idx) => (
                  <tr key={idx} className={darkMode ? 'hover:bg-[#004D57] hover:bg-opacity-30' : 'hover:bg-gray-50'}>
                    <td className="px-4 sm:px-6 py-4">{order.seller}</td>
                    <td className="px-4 sm:px-6 py-4">{order.orderNumber}</td>
                    <td className="px-4 sm:px-6 py-4">{order.orderDate}</td>
                    <td className="px-4 sm:px-6 py-4">{order.deliveryDate}</td>
                    <td className="px-4 sm:px-6 py-4 font-semibold">{order.total}</td>
                    <td className="px-4 sm:px-6 py-4">
                      <button className={darkMode ? "text-cyan-400" : "text-cyan-600"}>View</button>
                    </td>
                  </tr>
                ))}
              </tbody>

            </table>
          </div>

        </div>
      </div>

    </div>
  </>
);
}

    export default UserDashboard;