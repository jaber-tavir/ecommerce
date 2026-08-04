"use client";
import React, { useState, useEffect } from 'react';
import { ChevronLeft, CreditCard, Plus, Trash2, Edit, User, Search, Menu, X } from 'lucide-react';
import { useTheme } from "../hooks/useTheme";
import Header from "../components/layout/Header";
import Footer from "../components/layout/Footer";
import "./../../tailwind.css";
import UserCardItem from '../components/ui/UserCardItem';
import { getCookie } from "cookies-next";
import { useCartStore } from "../../../store/cartStore";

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


    console.log('dashboardData', dashboardData)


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

    // Check mobile viewport
    useEffect(() => {
        const checkMobile = () => {
            setIsMobile(window.innerWidth < 768);
        };

        checkMobile();
        window.addEventListener('resize', checkMobile);

        return () => window.removeEventListener('resize', checkMobile);
    }, []);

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

    const renderDashboard = () => (
        <div className="space-y-6">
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
    );

    const renderOrders = () => {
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
                                        <button className={`${primaryButton} font-semibold py-2.5 rounded transition-colors text-sm`}>
                                            Track Order
                                        </button>
                                    )}

                                    {order.status === "Delivered" && (
                                        <>
                                            <button className={`${primaryButton} font-semibold py-2.5 rounded transition-colors text-sm`}>
                                                Write Review
                                            </button>
                                            <button className={`${secondaryButton} py-2.5 rounded transition-colors text-sm`}>
                                                View Detail
                                            </button>
                                        </>
                                    )}

                                    {order.status === "Cancelled" && (
                                        <>
                                            <button className={`${primaryButton} font-semibold py-2.5 rounded transition-colors text-sm`}>
                                                Reorder
                                            </button>
                                            <button className={`${secondaryButton} py-2.5 rounded transition-colors text-sm`}>
                                                View Detail
                                            </button>
                                        </>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        );
    };

    const renderWishlist = () => (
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

    const renderPayment = () => (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-semibold mb-2">Payment Methods</h2>
                    <p className={darkMode ? "text-gray-400" : "text-gray-600"}>Manage your saved payment methods</p>
                </div>
                <button className={`${primaryButton} px-4 py-2 rounded-lg font-medium w-full sm:w-auto`}>
                    + Add New Card
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {cards.map((card) => (
                    <div key={card.id} className={`${card.color} rounded-xl p-6 text-white shadow-lg relative`}>
                        {card.isPrimary && (
                            <span className="absolute top-4 right-4 bg-green-500 text-white text-xs px-3 py-1 rounded-full font-medium">
                                Primary
                            </span>
                        )}
                        <div className="mb-8">
                            <div className="text-sm opacity-90 mb-1">{card.type}</div>
                            <div className="text-xl sm:text-2xl font-mono tracking-wider">{card.number}</div>
                        </div>
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
                            <div>
                                <div className="text-xs opacity-90 mb-1">Card Holder</div>
                                <div className="font-medium">{card.holder}</div>
                            </div>
                            <div className="text-right">
                                <div className="text-xs opacity-90 mb-1">Expires</div>
                                <div className="font-medium">{card.expiry}</div>
                            </div>
                        </div>
                    </div>
                ))}

                {/* Add New Card */}
                <div className={`${darkMode ? 'border-cyan-500 hover:bg-teal-800 hover:bg-opacity-30' : 'border-cyan-600 hover:bg-gray-100'} border-2 border-dashed rounded-xl p-6 flex flex-col items-center justify-center min-h-[200px] cursor-pointer transition`}>
                    <div className={`${darkMode ? 'bg-cyan-500' : 'bg-cyan-600'} w-16 h-16 rounded-full flex items-center justify-center mb-4`}>
                        <Plus className="w-8 h-8 text-white" />
                    </div>
                    <h3 className="text-lg font-semibold mb-1">Add New Card</h3>
                    <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Save a new payment method</p>
                </div>
            </div>
        </div>
    );

    const renderSettings = () => (
        <div className="space-y-10">
            {/* Header */}
            <div>
                <h2 className="text-2xl sm:text-3xl font-semibold mb-1">Account Settings</h2>
                <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                    Manage your account preferences and security
                </p>
            </div>

            {/* Personal Information */}
            <div className="">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                    <div>
                        <input
                            type="text"
                            placeholder="First Name"
                            className={`w-full ${inputBg} text-gray-900 rounded-lg px-4 py-3 focus:outline-none focus:border-cyan-500 placeholder-gray-500`}
                        />
                    </div>
                    <div>
                        <input
                            type="text"
                            placeholder="Last Name"
                            className={`w-full ${inputBg} text-gray-900 rounded-lg px-4 py-3 focus:outline-none focus:border-cyan-500 placeholder-gray-500`}
                        />
                    </div>
                </div>

                <div className="mb-6">
                    <select className={`w-full ${inputBg} rounded-lg px-4 py-3 ${darkMode ? 'text-gray-300' : 'text-gray-900'} focus:outline-none focus:border-cyan-500`}>
                        <option>Select Country / Region</option>
                        <option>United States</option>
                        <option>United Kingdom</option>
                    </select>
                </div>

                <div className="mb-6">
                    <input
                        type="text"
                        placeholder="Address"
                        className={`w-full ${inputBg} text-gray-900 rounded-lg px-4 py-3 focus:outline-none focus:border-cyan-500 placeholder-gray-500`}
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                    <input
                        type="text"
                        placeholder="City"
                        className={`${inputBg} text-gray-900 rounded-lg px-4 py-3 focus:outline-none focus:border-cyan-500 placeholder-gray-500`}
                    />

                    <select className={`${inputBg} ${darkMode ? 'text-gray-300' : 'text-gray-900'} rounded-lg px-4 py-3 focus:outline-none focus:border-cyan-500`}>
                        <option>Select State</option>
                    </select>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                    <input
                        type="text"
                        placeholder="Postal Code"
                        className={`${inputBg} text-gray-900 rounded-lg px-4 py-3 focus:outline-none focus:border-cyan-500 placeholder-gray-500`}
                    />

                    <input
                        type="text"
                        placeholder="Phone Number"
                        className={`${inputBg} text-gray-900 rounded-lg px-4 py-3 focus:outline-none focus:border-cyan-500 placeholder-gray-500`}
                    />
                </div>

                <button className={`${primaryButton} px-8 py-3 rounded-lg font-medium`}>
                    Save Changes
                </button>
            </div>

            {/* Security */}
            <div className="">
                <h3 className="text-xl font-semibold mb-6">Security</h3>

                {/* Change Password */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
                    <div className='flex gap-3 items-center'>
                        <div className={`${darkMode ? 'bg-[#004D57]' : 'bg-gray-200'} w-10 h-10 rounded-lg`}></div>
                        <div>
                            <div className="font-medium">Change Password</div>
                            <div className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Last changed 3 months ago</div>
                        </div>
                    </div>
                    <button className={`${darkMode ? 'border-gray-500 text-gray-200 hover:bg-gray-700' : 'border-gray-400 text-gray-700 hover:bg-gray-100'} px-4 py-2 rounded-lg border text-sm w-full sm:w-auto`}>
                        Change
                    </button>
                </div>

                {/* Two Factor */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-3 mb-6">
                    <div className='flex gap-3 items-center'>
                        <div className={`${darkMode ? 'bg-[#004D57]' : 'bg-gray-200'} w-10 h-10 rounded-lg`}></div>
                        <div>
                            <div className="font-medium">Two-Factor Authentication</div>
                            <div className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Add an extra layer of security</div>
                        </div>
                    </div>

                    <button className={`${primaryButton} px-5 py-2 rounded-lg text-sm font-medium w-full sm:w-auto`}>
                        Enable
                    </button>
                </div>
            </div>

            {/* Notifications */}
            <div className="">
                <h3 className="text-xl font-semibold mb-6">Notifications</h3>

                {Object.entries(notifications).map(([key, value]) => (
                    <div key={key} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
                        <div className='flex gap-3 items-center'>
                            <div className={`${darkMode ? 'bg-[#004D57]' : 'bg-gray-200'} w-10 h-10 rounded-lg`}></div>
                            <div>
                                <div className="font-medium capitalize">
                                    {key.replace(/([A-Z])/g, " $1").trim()}
                                </div>
                                <div className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                                    {key === "orderUpdates" && "Get notified about order status"}
                                    {key === "promotionalEmails" && "Receive offers and discounts"}
                                    {key === "newArrivals" && "Updates on new products"}
                                </div>
                            </div>
                        </div>

                        <button
                            onClick={() =>
                                setNotifications({ ...notifications, [key]: !value })
                            }
                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${value ? (darkMode ? "bg-cyan-500" : "bg-cyan-600") : "bg-gray-600"}`}
                        >
                            <span
                                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${value ? "translate-x-6" : "translate-x-1"
                                    }`}
                            />
                        </button>
                    </div>
                ))}
            </div>

            {/* Delete Account */}
            <div className={`${darkMode ? 'bg-[#004D57] bg-opacity-40' : 'bg-red-50 border border-red-200'} rounded-xl py-4 px-6`}>
                <h3 className="text-xl font-semibold mb-2">Delete Account</h3>
                <p className={`text-sm ${darkMode ? 'text-gray-300' : 'text-red-600'} mb-4`}>
                    Once you delete your account, there is no going back. Please be certain.
                </p>

                <button className="bg-red-600 hover:bg-red-700 text-white px-8 py-3 rounded-lg font-medium">
                    Delete Account
                </button>
            </div>
        </div>
    );

    // Mobile menu overlay
    const MobileMenu = () => (
        <div className={`fixed inset-0 z-50 md:hidden ${darkMode ? 'bg-black bg-opacity-50' : 'bg-gray-900 bg-opacity-50'}`}>
            <div className={`absolute top-0 left-0 h-full w-64 ${containerBg} p-6 transform transition-transform duration-300 ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                <div className="flex items-center justify-between mb-8">
                    <p className="text-xl font-bold">Tasif Zabed</p>
                    <button
                        onClick={() => setMobileMenuOpen(false)}
                        className="p-2"
                    >
                        <X className="w-6 h-6" />
                    </button>
                </div>

                <nav className="space-y-2">
                    {['dashboard', 'orders', 'wishlist', 'payment', 'settings'].map((tab) => (
                        <button
                            key={tab}
                            onClick={() => {
                                setActiveTab(tab);
                                setMobileMenuOpen(false);
                            }}
                            className={`w-full text-left px-4 py-3 rounded-lg transition capitalize ${activeTab === tab
                                ? 'bg-cyan-500 text-white'
                                : darkMode
                                    ? 'hover:bg-teal-800 hover:bg-opacity-50'
                                    : 'hover:bg-gray-100'
                                }`}
                        >
                            {tab}
                        </button>
                    ))}
                </nav>

                <div className="mt-8 pt-6 border-t border-gray-200">
                    <button className="w-full text-left px-4 py-3 rounded-lg hover:bg-red-50 text-red-600 transition">
                        Logout
                    </button>
                </div>
            </div>
        </div>
    );

    return (
        <div className={`min-h-screen transition-colors duration-300 ${themeClasses}`}>
            <Header darkMode={darkMode} toggleDarkMode={toggleDarkMode} />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 md:py-8 lg:py-12 space-y-6 md:space-y-8 lg:space-y-12">
                {/* Mobile Header */}
                <div className="flex items-center justify-between md:hidden">
                    <div className="flex items-center gap-2">
                        <ChevronLeft className="w-6 h-6" />
                        <h1 className="text-2xl font-bold">My Account</h1>
                    </div>
                    <button
                        onClick={() => setMobileMenuOpen(true)}
                        className="p-2"
                    >
                        <Menu className="w-6 h-6" />
                    </button>
                </div>

                {/* Desktop Header */}
                <div className="hidden md:flex items-center gap-2 mb-8">
                    <ChevronLeft className="w-6 h-6" />
                    <h1 className="text-2xl font-bold">My Account</h1>
                </div>

                <div className="flex flex-col md:flex-row gap-6">
                    {/* Sidebar - Desktop */}
                    <div className="hidden md:block w-full md:w-80">
                        <div className={`${containerBg} border  rounded-tl-lg rounded-bl-lg p-6 `}>
                            <div className="mb-8 pb-6 border-b border-[#07B6CD]">
                                <p className="text-2xl font-bold">Welcome, Tasif Zabed </p>
                                <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'} mt-1`}>Premium Member</p>
                            </div>

                            <nav className="space-y-2">
                                {['dashboard', 'orders', 'wishlist', 'payment', 'settings'].map((tab) => (
                                    <button
                                        key={tab}
                                        onClick={() => setActiveTab(tab)}
                                        className={`w-full text-left px-4 py-3 rounded-lg transition capitalize ${activeTab === tab
                                            ? 'bg-cyan-500 text-white'
                                            : darkMode
                                                ? 'hover:bg-teal-800 hover:bg-opacity-50'
                                                : 'hover:bg-gray-100'
                                            }`}
                                    >
                                        {tab}
                                    </button>
                                ))}
                            </nav>

                            <div className="mt-8 pt-6 border-t border-[#07B6CD]">
                                <button className="w-full text-left px-4 py-3 rounded-lg hover:bg-red-50 text-red-600 transition">
                                    Logout
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Mobile Menu */}
                    <MobileMenu />

                    {/* Main Content */}
                    <div className={`flex-1 p-4 sm:p-6 md:p-8 rounded-lg md:rounded-none md:rounded-tr-lg md:rounded-br-lg ${containerBg}`}>
                        {activeTab === 'dashboard' && renderDashboard()}
                        {activeTab === 'orders' && renderOrders()}
                        {activeTab === 'wishlist' && renderWishlist()}
                        {activeTab === 'payment' && renderPayment()}
                        {activeTab === 'settings' && renderSettings()}
                    </div>
                </div>
            </div>
            <Footer darkMode={darkMode} />
        </div>
    );
};

export default UserDashboard;