"use client";
import React, { useState, useEffect } from 'react';
import { ChevronLeft, CreditCard, Plus, Trash2, Edit, User, Search, Menu, X } from 'lucide-react';
// import { useTheme } from "../../hooks/useTheme";
import "./../../../tailwind.css";
import { getCookie } from "cookies-next";
import { useCartStore } from "../../../../store/cartStore";
import { useIsDark } from '../../hooks/useIsDark';

const UserDashboard = () => {


    const totalItems = useCartStore((state) => state.totalItems());
    // const { darkMode, toggleDarkMode, isLoaded, cardBg } = useTheme();
    const darkMode = useIsDark();
    
    const [activeTab, setActiveTab] = useState('dashboard');
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [isMobile, setIsMobile] = useState(false);
    // console.log(darkMode, cardBg);

    const cardBg = darkMode  
    ? "bg-teal-800 bg-opacity-50 border-[#004D57]"
    : "bg-gray-50 border-gray-300";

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

    const [notifications, setNotifications] = useState({
        orderUpdates: true,
        promotionalEmails: true,
        newArrivals: false
    });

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


    return (
        <>
            <div className="space-y-6 p-4">
                <div>
                    <h2 className="text-2xl font-semibold mb-2">User Dashboard</h2>
                    <p className={darkMode ? "text-gray-400" : "text-gray-600"}>Manage your orders and track performance</p>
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
                <div className="hidden">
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
        </>
    );
}

export default UserDashboard;