"use client";
import React, { useState, useEffect } from 'react';
import { ChevronLeft, CreditCard, Plus, Trash2, Edit, User, Search, Menu, X } from 'lucide-react';
import { useTheme } from "../../hooks/useTheme";
import "./../../../tailwind.css";
import { getCookie } from "cookies-next";
import { useCartStore } from "../../../../store/cartStore";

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



  const getStatusStyles = (status) => {
    switch (status) {
      case "In Transit":
        return darkMode ? "bg-cyan-500 text-white" : "bg-cyan-600 text-white";
      case "Delivered":
        return darkMode ? "bg-lime-500 text-white" : "bg-green-600 text-white";
      case "Cancelled":
        return darkMode ? "bg-red-600 text-white" : "bg-red-500 text-white";
      default:
        return darkMode ? "bg-gray-500 text-white" : "bg-gray-400 text-white";
    }
  };



  const orders = [
    {
      id: 1,
      orderNumber: "Order#Meta31241251",
      date: "Order Placed: 24/11/2025",
      estimatedDelivery: "Estimated Delivery: 28/11/2025",
      status: "In Transit",
      total: "$2,599.00",
      items: [
        {
          name: "iPhone 17 Pro Max",
          brand: "Apple",
          details: "Silver | 256GB | Qty 1",
          price: "$1,599.00",
          image: "/images/18.jpg",
        },
        {
          name: "Wool mouliné jacket",
          brand: "Gucci",
          details: "Grey | Size 42 | Qty 1",
          price: "$899.00",
          image: "/images/product_18.png",
        }
      ]
    },
    {
      id: 2,
      orderNumber: "Order#Meta31241251",
      date: "Order Placed: 24/11/2025",
      estimatedDelivery: "Estimated Delivery: 28/11/2025",
      status: "Delivered",
      total: "$2,599.00",
      items: [
        {
          name: "iPhone 17 Pro Max",
          brand: "Apple",
          details: "Silver | 256GB | Qty 1",
          price: "$1,599.00",
          image: "/images/18.jpg",
        },
        {
          name: "Wool mouliné jacket",
          brand: "Gucci",
          details: "Grey | Size 42 | Qty 1",
          price: "$899.00",
          image: "/images/product_18.png",
        }
      ]
    },
    {
      id: 3,
      orderNumber: "Order#Meta31241251",
      date: "Order Placed: 24/11/2025",
      estimatedDelivery: "Estimated Delivery: 28/11/2025",
      status: "Cancelled",
      total: "$2,599.00",
      items: [
        {
          name: "iPhone 17 Pro Max",
          brand: "Apple",
          details: "Silver | 256GB | Qty 1",
          price: "$1,599.00",
          image: "/images/21.jpg",
        },
        {
          name: "Wool mouliné jacket",
          brand: "Gucci",
          details: "Grey | Size 42 | Qty 1",
          price: "$899.00",
          image: "/images/product_18.png",
        }
      ]
    }
  ];

  return (
    <div className="">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Page Header */}
        <div className="space-y-4">
          <div>
            <h2 className="text-2xl font-bold mb-1">My Orders</h2>
            <p className={darkMode ? "text-gray-400" : "text-gray-600"}>Track and manage your orders</p>
          </div>

          {/* Search Bar */}
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className={`h-4 w-4 ${darkMode ? 'text-cyan-500' : 'text-cyan-600'}`} />
            </div>
            <input
              type="text"
              placeholder="Search Orders"
              className={`w-full pl-10 pr-4 py-2.5 ${darkMode ? 'bg-[#022c33] placeholder-cyan-700 focus:ring-cyan-500' : 'bg-white placeholder-gray-500 focus:ring-cyan-600'} border-none rounded-md text-sm focus:ring-1 outline-none`}
            />
          </div>
        </div>

        {/* Orders List */}
        <div className="space-y-8">
          {orders.map((order) => (
            <div key={order.id} className={`${darkMode ? 'border-b border-[#0f3f47]' : 'border-b border-gray-200'} pb-8 last:border-0 last:pb-0`}>
              {/* Order Header */}
              <div className="flex flex-col md:flex-row justify-between items-start gap-4 pb-4">
                <div className="space-y-1">
                  <h3 className="text-lg font-medium">{order.orderNumber}</h3>
                  <div className="flex flex-col text-sm">
                    <span className={darkMode ? "text-gray-400" : "text-gray-600"}>{order.date}</span>
                    <span className={`${darkMode ? 'text-cyan-500' : 'text-cyan-600'} mt-1 md:mt-0`}>{order.estimatedDelivery}</span>
                  </div>
                </div>

                <div className="flex items-center gap-6 w-full md:w-auto justify-between md:justify-end">
                  <span className={`${getStatusStyles(order.status)} px-4 py-2 rounded-md text-xs font-bold uppercase tracking-wide min-w-[90px] text-center`}>
                    {order.status}
                  </span>
                  <div className="text-right">
                    <div className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'} uppercase tracking-wider mb-0.5`}>Total</div>
                    <div className="text-lg font-medium">{order.total}</div>
                  </div>
                </div>
              </div>

              {/* Order Items */}
              <div className="space-y-6 mb-6">
                {order.items.map((item, idx) => (
                  <div key={idx} className="flex gap-4">
                    {/* Product Image */}
                    <div className="w-16 h-20 bg-white rounded-md overflow-hidden flex-shrink-0">
                      <img src={item.image} alt={item.name} className="w-full h-full object-cover mix-blend-multiply" />
                    </div>

                    {/* Product Details */}
                    <div className="flex-1 min-w-0 flex flex-col justify-center">
                      <h4 className="font-medium truncate">{item.name}</h4>
                      <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>{item.brand}</p>
                      <p className="text-xs text-gray-500 mt-1">{item.details}</p>
                    </div>

                    {/* Product Price */}
                    <div className={`flex items-center text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                      {item.price}
                    </div>
                  </div>
                ))}
              </div>

              {/* Action Buttons Footer */}
              <div className="flex flex-col sm:flex-row gap-3">
                {order.status === "In Transit" && (
                  <button className={`${primaryButton} font-semibold py-2.5 rounded transition-colors text-sm flex-1`}>
                    Track Order
                  </button>
                )}

                {order.status === "Delivered" && (
                  <>
                    <button className={`${primaryButton} font-semibold py-2.5 rounded transition-colors text-sm flex-1`}>
                      Write Review
                    </button>
                    <button className={`${secondaryButton} py-2.5 rounded transition-colors text-sm flex-1`}>
                      View Detail
                    </button>
                  </>
                )}

                {order.status === "Cancelled" && (
                  <>
                    <button className={`${primaryButton} font-semibold py-2.5 rounded transition-colors text-sm flex-1`}>
                      Reorder
                    </button>
                    <button className={`${secondaryButton} py-2.5 rounded transition-colors text-sm flex-1`}>
                      View Detail
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>

         <div>
                <h3 className="text-xl font-semibold mb-4">Recent Orders</h3>
                <div className={`${darkMode ? 'bg-teal-800 bg-opacity-50 border-[#004D57]' : 'bg-white border-gray-300'} rounded-lg overflow-hidden border`}>
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[768px]">
                            <thead>
                                <tr className={`${darkMode ? 'bg-cyan-500' : 'bg-cyan-600'} text-white`}>
                                    <th className="px-4 sm:px-6 py-3 text-left text-sm font-semibold">Seller</th>
                                    <th className="px-4 sm:px-6 py-3 text-left text-sm font-semibold">Order Number</th>
                                    <th className="px-4 sm:px-6 py-3 text-left text-sm font-semibold">Order Placed on</th>
                                    <th className="px-4 sm:px-6 py-3 text-left text-sm font-semibold">Delivery on</th>
                                    <th className="px-4 sm:px-6 py-3 text-left text-sm font-semibold">Total Payment</th>
                                    <th className="px-4 sm:px-6 py-3 text-left text-sm font-semibold">Action</th>
                                </tr>
                            </thead>
                            <tbody className={`${darkMode ? 'divide-y divide-[#004D57]' : 'divide-y divide-gray-300'}`}>
                                {recentOrders.map((order, idx) => (
                                    <tr key={idx} className={`${darkMode ? 'hover:bg-[#004D57] hover:bg-opacity-30' : 'hover:bg-gray-50'}`}>
                                        <td className="px-4 sm:px-6 py-4 text-sm">{order.seller}</td>
                                        <td className="px-4 sm:px-6 py-4 text-sm">{order.orderNumber}</td>
                                        <td className={`px-4 sm:px-6 py-4 text-sm ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>{order.orderDate}</td>
                                        <td className={`px-4 sm:px-6 py-4 text-sm ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>{order.deliveryDate}</td>
                                        <td className="px-4 sm:px-6 py-4 text-sm font-semibold">{order.total}</td>
                                        <td className="px-4 sm:px-6 py-4 text-sm">
                                            <button className={`${darkMode ? 'text-cyan-400 hover:text-cyan-300' : 'text-cyan-600 hover:text-cyan-700'}`}>View Details</button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
      </div>
    </div>
  );

}

export default UserDashboard;