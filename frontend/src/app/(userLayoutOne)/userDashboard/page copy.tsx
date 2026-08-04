"use client";
import React, { useState } from 'react';
import { ChevronLeft, CreditCard, Plus, Trash2, Edit, User, Search } from 'lucide-react';
import { useTheme } from "../hooks/useTheme";
import Header from "../components/layout/Header";
import Footer from "../components/layout/Footer";
import "./../../tailwind.css";
import UserCardItem from '../components/ui/UserCardItem';

const UserDashboard = () => {
    const { darkMode, toggleDarkMode, isLoaded } = useTheme();

    // Theme variables
    const themeClasses = darkMode
        ? "bg-[#0e1a1f] text-white"
        : "bg-white text-gray-900";

    const [activeTab, setActiveTab] = useState('dashboard');
    const [notifications, setNotifications] = useState({
        orderUpdates: true,
        promotionalEmails: true,
        newArrivals: false
    });

    // Mock data
    const stats = {
        activeOrders: 4,
        wishlistItems: 7,
        nodeMetaPoints: 1280
    };

    const paymentMethods = [
        {
            id: 1,
            type: 'Node Meta',
            last4: '1234',
            cardHolder: 'Tasif Zabed',
            expiry: '08/2026',
            isPrimary: false
        },
        {
            id: 2,
            type: 'Visa',
            last4: '1234',
            cardHolder: 'Tasif Zabed',
            expiry: '08/2026',
            isPrimary: true
        }
    ];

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

    const orders = [
        {
            id: 1,
            orderNumber: 'Order#Meta31241251',
            date: '24/11/2025, 11:23 AM',
            status: 'Pending',
            items: [
                { name: 'iPhone 17 Pro Max', details: 'White | 256GB', price: '$1,599.00', image: '📱' },
                { name: 'Wool mouliné jacket', details: 'Grey | Size 42', price: '$899.00', image: '🧥' }
            ],
            total: '$2,599.00'
        },
        {
            id: 2,
            orderNumber: 'Order#Meta31241251',
            date: '24/11/2025, 11:23 AM',
            status: 'Delivered',
            items: [
                { name: 'iPhone 17 Pro Max', details: 'White | 256GB', price: '$1,599.00', image: '📱' },
                { name: 'Wool mouliné jacket', details: 'Grey | Size 42', price: '$899.00', image: '🧥' }
            ],
            total: '$2,599.00'
        },
        {
            id: 3,
            orderNumber: 'Order#Meta31241251',
            date: '24/11/2025, 11:23 AM',
            status: 'Cancelled',
            items: [
                { name: 'iPhone 17 Pro Max', details: 'White | 256GB', price: '$1,599.00', image: '📱' },
                { name: 'Wool mouliné jacket', details: 'Grey | Size 42', price: '$899.00', image: '🧥' }
            ],
            total: '$2,599.00'
        }
    ];

    const wishlistItems = [
        { id: 1, name: 'iPhone 17 Pro Max', details: 'White | 256GB', price: '$1,599.00', stock: 'In Stock', qty: 1, image: '📱' },
        { id: 2, name: 'Wool mouliné jacket', details: 'Grey | Size 42', price: '$899.00', stock: 'In Stock', qty: 1, image: '🧥' },
        { id: 3, name: 'Nike Air Max Plus VII', details: 'White | Size EU 42', price: '$720.00', stock: 'Out of stock', qty: 1, image: '👟' },
        { id: 4, name: 'Nike Air Max Plus VII', details: 'White | Size EU 42', price: '$720.00', stock: 'Out of stock', qty: 1, image: '👟' },
        { id: 5, name: 'Wool mouliné jacket', details: 'Grey | Size 42', price: '$899.00', stock: 'In Stock', qty: 1, image: '🧥' },
        { id: 6, name: 'Nike Air Max Plus VII', details: 'White | Size EU 42', price: '$720.00', stock: 'Out of stock', qty: 1, image: '👟' }
    ];

    const cards = [
        {
            id: 1,
            type: 'Node Meta',
            number: '•••• •••• •••• 4242',
            holder: 'Tasif Zabed',
            expiry: '12/26',
            isPrimary: false,
            color: 'bg-gradient-to-br from-slate-700 to-slate-800'
        },
        {
            id: 2,
            type: 'Mastercard',
            number: '•••• •••• •••• 4242',
            holder: 'Tasif Zabed',
            expiry: '12/26',
            isPrimary: true,
            color: 'bg-gradient-to-br from-blue-600 to-blue-800'
        }
    ];

    const getStatusColor = (status) => {
        switch (status) {
            case 'Pending': return 'bg-blue-500';
            case 'Delivered': return 'bg-green-500';
            case 'Cancelled': return 'bg-red-500';
            default: return 'bg-gray-500';
        }
    };
    const getStatusStyles = (status) => {
        switch (status) {
            case "In Transit":
                return "bg-cyan-500 text-white";
            case "Delivered":
                return "bg-lime-500 text-white";
            case "Cancelled":
                return "bg-red-600 text-white";
            default:
                return "bg-gray-500 text-white";
        }
    };

    const renderDashboard = () => (
        <div className="space-y-6">
            <div>
                <h2 className="text-2xl font-semibold mb-2">User Dashboard</h2>
                <p className="text-gray-400 text-sm">Manage your orders and track performance</p>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-teal-800 bg-opacity-50 rounded-lg p-6 border border-[#004D57]">
                    <div className="text-sm text-gray-300 mb-2">Active Orders</div>
                    <div className="text-4xl font-bold">{stats.activeOrders}</div>
                </div>
                <div className="bg-teal-800 bg-opacity-50 rounded-lg p-6 border border-[#004D57]">
                    <div className="text-sm text-gray-300 mb-2">Wishlist Items</div>
                    <div className="text-4xl font-bold">{stats.wishlistItems}</div>
                </div>
                <div className="bg-teal-800 bg-opacity-50 rounded-lg p-6 border border-[#004D57]">
                    <div className="text-sm text-gray-300 mb-2">Node Meta Points</div>
                    <div className="text-4xl font-bold">{stats.nodeMetaPoints.toLocaleString()}</div>
                </div>
            </div>

            {/* Payment Methods */}
            <div>
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xl font-semibold">Payment Methods</h3>
                    <button className="bg-cyan-500 hover:bg-cyan-600 text-white px-4 py-2 rounded-lg text-sm font-medium">
                        + Add New Card
                    </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {paymentMethods.map((method) => (
                        <div key={method.id} className="bg-teal-800 bg-opacity-50 rounded-lg p-6 border border-[#004D57]">
                            <div className="flex items-start gap-4">
                                <div className="w-12 h-12 bg-cyan-500 rounded-lg flex items-center justify-center flex-shrink-0">
                                    <CreditCard className="w-6 h-6" />
                                </div>
                                <div className="flex-1">
                                    <div className="flex items-center justify-between mb-2">
                                        <h4 className="font-semibold">{method.type} ending in {method.last4}</h4>
                                        {method.isPrimary && (
                                            <span className="bg-green-500 text-white text-xs px-2 py-1 rounded">Primary</span>
                                        )}
                                    </div>
                                    <p className="text-sm text-gray-400 mb-4">Expires on {method.expiry}</p>
                                    <div className="flex gap-2">
                                        <button className="text-cyan-400 hover:text-cyan-300 text-sm">Edit</button>
                                        <button className="text-red-400 hover:text-red-300 text-sm">Remove</button>
                                        {!method.isPrimary && (
                                            <button className="text-cyan-400 hover:text-cyan-300 text-sm ml-auto">Set Primary</button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Recent Orders */}
            <div>
                <h3 className="text-xl font-semibold mb-4">Recent Orders</h3>
                <div className="bg-teal-800 bg-opacity-50 rounded-lg overflow-hidden border border-[#004D57]">
                    <table className="w-full">
                        <thead>
                            <tr className="bg-cyan-500 text-white">
                                <th className="px-6 py-3 text-left text-sm font-semibold text-nowrap">Seller</th>
                                <th className="px-6 py-3 text-left text-sm font-semibold text-nowrap">Order Number</th>
                                <th className="px-6 py-3 text-left text-sm font-semibold text-nowrap">Order Placed on</th>
                                <th className="px-6 py-3 text-left text-sm font-semibold text-nowrap">Delivery on</th>
                                <th className="px-6 py-3 text-left text-sm font-semibold text-nowrap">Total Payment</th>
                                <th className="px-6 py-3 text-left text-sm font-semibold text-nowrap">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#004D57]">
                            {recentOrders.map((order, idx) => (
                                <tr key={idx} className="hover:bg-[#004D57] hover:bg-opacity-30">
                                    <td className="px-6 py-4 text-sm">{order.seller}</td>
                                    <td className="px-6 py-4 text-sm">{order.orderNumber}</td>
                                    <td className="px-6 py-4 text-sm text-gray-300">{order.orderDate}</td>
                                    <td className="px-6 py-4 text-sm text-gray-300">{order.deliveryDate}</td>
                                    <td className="px-6 py-4 text-sm font-semibold">{order.total}</td>
                                    <td className="px-6 py-4 text-sm">
                                        <button className="text-cyan-400 hover:text-cyan-300">View Details</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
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
                        image: "/images/18.jpg", // Placeholder
                    },
                    {
                        name: "Wool mouliné jacket",
                        brand: "Gucci",
                        details: "Grey | Size 42 | Qty 1",
                        price: "$899.00",
                        image: "/images/product_18.png", // Placeholder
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

        // Helper for status badge styling


        return (
            <div className="">
                <div className="max-w-4xl mx-auto space-y-8">

                    {/* Page Header */}
                    <div className="space-y-4">
                        <div>
                            <h2 className="text-2xl font-bold text-white mb-1">My Orders</h2>
                            <p className="text-gray-400 text-sm">Track and manage your orders</p>
                        </div>

                        {/* Search Bar */}
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Search className="h-4 w-4 text-cyan-500" />
                            </div>
                            <input
                                type="text"
                                placeholder="Search Orders"
                                className="w-full pl-10 pr-4 py-2.5 bg-[#022c33] border-none rounded-md text-sm text-white placeholder-cyan-700 focus:ring-1 focus:ring-cyan-500 outline-none"
                            />
                        </div>
                    </div>

                    {/* Orders List */}
                    <div className="space-y-8">
                        {orders.map((order) => (
                            <div key={order.id} className="border-b border-[#0f3f47] pb-8 last:border-0 last:pb-0">

                                {/* Order Header */}
                                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4 border-b border-[#0f3f47] pb-4">
                                    <div className="space-y-1 ">
                                        <h3 className="text-lg font-medium text-white">{order.orderNumber}</h3>
                                        <div className="flex flex-col text-sm text-gray-400">
                                            <span>{order.date}</span>
                                            <span className="text-cyan-500 mt-1 md:mt-0">{order.estimatedDelivery}</span>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-6 w-full md:w-auto justify-between md:justify-end">
                                        <span className={`${getStatusStyles(order.status)} px-4 py-2 rounded-md text-xs font-bold uppercase tracking-wide min-w-[90px] text-center`}>
                                            {order.status}
                                        </span>
                                        <div className="text-right">
                                            <div className="text-xs text-gray-400 uppercase tracking-wider mb-0.5">Total</div>
                                            <div className="text-lg font-medium text-white">{order.total}</div>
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
                                                <h4 className="font-medium text-white truncate">{item.name}</h4>
                                                <p className="text-xs text-gray-400">{item.brand}</p>
                                                <p className="text-xs text-gray-500 mt-1">{item.details}</p>
                                            </div>

                                            {/* Product Price */}
                                            <div className="flex items-center text-sm font-medium text-gray-300">
                                                {item.price}
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                {/* Action Buttons Footer */}
                                <div className="flex flex-col md:flex-row gap-3">
                                    {order.status === "In Transit" && (
                                        <button className="w-full bg-cyan-500 hover:bg-cyan-400 text-black font-semibold py-2.5 rounded transition-colors text-sm">
                                            Track Order
                                        </button>
                                    )}

                                    {order.status === "Delivered" && (
                                        <>
                                            <button className="flex-1 bg-cyan-500 hover:bg-cyan-400 text-black font-semibold py-2.5 rounded transition-colors text-sm">
                                                Write Review
                                            </button>
                                            <button className="flex-1 border border-cyan-900 text-gray-300 hover:bg-[#022c33] hover:text-white py-2.5 rounded transition-colors text-sm">
                                                View Detail
                                            </button>
                                        </>
                                    )}

                                    {order.status === "Cancelled" && (
                                        <>
                                            <button className="flex-1 bg-cyan-500 hover:bg-cyan-400 text-black font-semibold py-2.5 rounded transition-colors text-sm">
                                                Reorder
                                            </button>
                                            <button className="flex-1 border border-cyan-900 text-gray-300 hover:bg-[#022c33] hover:text-white py-2.5 rounded transition-colors text-sm">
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

    }

    const renderWishlist = () => (
        <div className="space-y-6">
            <div>
                <h2 className="text-2xl font-semibold mb-2">My Wishlist</h2>
                <p className="text-gray-400 text-sm">{wishlistItems.length} items saved</p>
            </div>

            <div className="">
                {wishlistItems.map((item) => (
                    // <div key={item.id} className=" bg-opacity-50 p-4 border-b-[.6px] border-[#686868] flex items-center gap-4">
                    //     <div className="w-20 h-20 bg-white bg-opacity-10 rounded-lg flex items-center justify-center text-3xl flex-shrink-0">
                    //         {item.image}
                    //     </div>
                    //     <div className="flex-1">
                    //         <h3 className="font-semibold mb-1">{item.name}</h3>
                    //         <p className="text-sm text-gray-400">{item.details}</p>
                    //     </div>
                    //     <div className="flex items-center gap-2 bg-teal-900 rounded-lg px-3 py-2">
                    //         <button className="text-cyan-400 hover:text-cyan-300 text-xl leading-none">-</button>
                    //         <span className="w-8 text-center">{item.qty}</span>
                    //         <button className="text-cyan-400 hover:text-cyan-300 text-xl leading-none">+</button>
                    //     </div>
                    //     <div className="text-xl font-semibold w-32 text-right">{item.price}</div>
                    //     <div className={`w-24 text-sm ${item.stock === 'In Stock' ? 'text-green-400' : 'text-red-400'}`}>
                    //         {item.stock}
                    //     </div>
                    //     <button className="bg-cyan-500 hover:bg-cyan-600 text-white px-4 py-2 rounded-lg text-sm font-medium">
                    //         Add to Cart
                    //     </button>
                    //     <button className="text-red-400 hover:text-red-300 p-2">
                    //         <Trash2 className="w-5 h-5" />
                    //     </button>
                    // </div>
                    <UserCardItem key={item.id} item={item} darkMode={darkMode} updateQty={() => { }} removeFromCart={() => { }} />
                ))}
            </div>
        </div>
    );

    const renderPayment = () => (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-semibold mb-2">Payment Methods</h2>
                    <p className="text-gray-400 text-sm">Manage your saved payment methods</p>
                </div>
                <button className="bg-cyan-500 hover:bg-cyan-600 text-white px-4 py-2 rounded-lg font-medium">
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
                            <div className="text-sm opacity-75 mb-1">{card.type}</div>
                            <div className="text-2xl font-mono tracking-wider">{card.number}</div>
                        </div>
                        <div className="flex justify-between items-end">
                            <div>
                                <div className="text-xs opacity-75 mb-1">Card Holder</div>
                                <div className="font-medium">{card.holder}</div>
                            </div>
                            <div className="text-right">
                                <div className="text-xs opacity-75 mb-1">Expires</div>
                                <div className="font-medium">{card.expiry}</div>
                            </div>
                        </div>
                    </div>
                ))}

                {/* Add New Card */}
                <div className="border-2 border-dashed border-cyan-500 rounded-xl p-6 flex flex-col items-center justify-center min-h-[200px] hover:bg-teal-800 hover:bg-opacity-30 cursor-pointer transition">
                    <div className="w-16 h-16 bg-cyan-500 rounded-full flex items-center justify-center mb-4">
                        <Plus className="w-8 h-8" />
                    </div>
                    <h3 className="text-lg font-semibold mb-1">Add New Card</h3>
                    <p className="text-sm text-gray-400">Save a new payment method</p>
                </div>
            </div>
        </div>
    );

    const renderSettings = () => (
        <div className="space-y-10">

            {/* Header */}
            <div>
                <h2 className="text-3xl font-semibold mb-1">Account Settings</h2>
                <p className="text-gray-400 text-sm">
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
                            className="w-full bg-[#003639] text-gray-200 border border-[#004D57] rounded-lg px-4 py-3 focus:outline-none focus:border-cyan-500 placeholder-gray-400"
                        />
                    </div>
                    <div>
                        <input
                            type="text"
                            placeholder="Last Name"
                            className="w-full bg-[#003639] text-gray-200 border border-[#004D57] rounded-lg px-4 py-3 focus:outline-none focus:border-cyan-500 placeholder-gray-400"
                        />
                    </div>
                </div>

                <div className="mb-6">
                    <select className="w-full bg-[#003639] border border-[#004D57] rounded-lg px-4 py-3 text-gray-300 focus:outline-none focus:border-cyan-500">
                        <option>Select Country / Region</option>
                        <option>United States</option>
                        <option>United Kingdom</option>
                    </select>
                </div>

                <div className="mb-6">
                    <input
                        type="text"
                        placeholder="Address"
                        className="w-full bg-[#003639] text-gray-200 border border-[#004D57] rounded-lg px-4 py-3 focus:outline-none focus:border-cyan-500 placeholder-gray-400"
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                    <input
                        type="text"
                        placeholder="City"
                        className="bg-[#003639] text-gray-200 border border-[#004D57] rounded-lg px-4 py-3 focus:outline-none focus:border-cyan-500 placeholder-gray-400"
                    />

                    <select className="bg-[#003639] text-gray-200 border border-[#004D57] rounded-lg px-4 py-3 focus:outline-none focus:border-cyan-500">
                        <option>Select State</option>
                    </select>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                    <input
                        type="text"
                        placeholder="Postal Code"
                        className="bg-[#003639] text-gray-200 border border-[#004D57] rounded-lg px-4 py-3 focus:outline-none focus:border-cyan-500 placeholder-gray-400"
                    />

                    <input
                        type="text"
                        placeholder="Phone Number"
                        className="bg-[#003639] text-gray-200 border border-[#004D57] rounded-lg px-4 py-3 focus:outline-none focus:border-cyan-500 placeholder-gray-400"
                    />
                </div>

                <button className="bg-cyan-500 hover:bg-cyan-600 text-black px-8 py-3 rounded-lg font-medium">
                    Save Changes
                </button>
            </div>

            {/* Security */}
            <div className="">
                <h3 className="text-xl font-semibold mb-6">Security</h3>

                {/* Change Password */}
                <div className="flex items-center justify-between mb-0">
                    <div className='flex gap-3 items-center'>
                        <div className='bg-[#004D57] w-10 h-10 rounded-lg'></div>
                        <div>
                            <div className="font-medium">Change Password</div>
                            <div className="text-sm text-gray-400">Last changed 3 months ago</div>
                        </div>
                    </div>
                    <button className="px-4 py-2 rounded-lg border border-gray-500 text-gray-200 hover:bg-gray-700 text-sm">
                        Change
                    </button>
                </div>

                {/* Two Factor */}
                <div className="flex items-center justify-between  pt-3 mb-6">
                    <div className='flex gap-3 items-center'>
                        <div className='bg-[#004D57] w-10 h-10 rounded-lg'></div>
                        <div>
                            <div className="font-medium">Two-Factor Authentication</div>
                            <div className="text-sm text-gray-400">Add an extra layer of security</div>
                        </div>
                    </div>

                    <button className="bg-cyan-500 hover:bg-cyan-600 text-white px-5 py-2 rounded-lg text-sm font-medium">
                        Enable
                    </button>
                </div>
            </div>

            {/* Notifications */}
            <div className="">
                <h3 className="text-xl font-semibold mb-6">Notifications</h3>

                {Object.entries(notifications).map(([key, value]) => (
                    <div key={key} className="flex items-center justify-between mb-3">
                        <div className='flex gap-3 items-center'>
                            <div className='bg-[#004D57] w-10 h-10 rounded-lg'></div>
                            <div>
                                <div className="font-medium capitalize">
                                    {key.replace(/([A-Z])/g, " $1").trim()}
                                </div>
                                <div className="text-sm text-gray-400">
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
                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${value ? "bg-cyan-500" : "bg-gray-600"
                                }`}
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
            <div className="bg-[#004D57] bg-opacity-40 rounded-xl py-4 px-6 ">
                <h3 className="text-xl font-semibold mb-2 text-white">Delete Account</h3>
                <p className="text-sm text-gray-300 mb-4">
                    Once you delete your account, there is no going back. Please be certain.
                </p>

                <button className="bg-cyan-500 hover:bg-cyan-600 text-black px-8 py-3 rounded-lg font-medium">
                    Delete Account
                </button>
            </div>
        </div>

    );

    return (
        <div className={`min-h-screen transition-colors duration-300 ${themeClasses}`}>
            <Header darkMode={darkMode} toggleDarkMode={toggleDarkMode} />

            <div className="max-w-7xl mx-auto px-4 md:px-6 py-6 md:py-8 lg:py-12 space-y-6 md:space-y-8 lg:space-y-12">
                {/* Header */}
                <div className="flex items-center gap-2 mb-8">
                    <ChevronLeft className="w-6 h-6" />
                    <h1 className="text-2xl font-bold">My Account</h1>
                </div>
                <div className="flex gap-2">
                    {/* Sidebar */}
                    <div className="w-80 ">
                        <div className='bg-[#011F23] border rounded-tl-lg rounded-bl-lg border-[#07B6CD]  p-6'>
                            <div className="mb-8 pb-6 border-b border-[#07B6CD]">
                                <p className="text-2xl text-white">Welcome, Tasif Zabed</p>
                            </div>

                            <nav className="space-y-2">
                                <button
                                    onClick={() => setActiveTab('dashboard')}
                                    className={`w-full text-left px-4 py-3 rounded-lg transition ${activeTab === 'dashboard' ? 'bg-cyan-500 text-white' : 'hover:bg-teal-800 hover:bg-opacity-50'
                                        }`}
                                >
                                    Dashboard
                                </button>
                                <button
                                    onClick={() => setActiveTab('orders')}
                                    className={`w-full text-left px-4 py-3 rounded-lg transition ${activeTab === 'orders' ? 'bg-cyan-500 text-white' : 'hover:bg-teal-800 hover:bg-opacity-50'
                                        }`}
                                >
                                    Orders
                                </button>
                                <button
                                    onClick={() => setActiveTab('wishlist')}
                                    className={`w-full text-left px-4 py-3 rounded-lg transition ${activeTab === 'wishlist' ? 'bg-cyan-500 text-white' : 'hover:bg-teal-800 hover:bg-opacity-50'
                                        }`}
                                >
                                    Wishlist
                                </button>
                                <button
                                    onClick={() => setActiveTab('payment')}
                                    className={`w-full text-left px-4 py-3 rounded-lg transition ${activeTab === 'payment' ? 'bg-cyan-500 text-white' : 'hover:bg-teal-800 hover:bg-opacity-50'
                                        }`}
                                >
                                    Payment
                                </button>
                                <button
                                    onClick={() => setActiveTab('settings')}
                                    className={`w-full text-left px-4 py-3 rounded-lg transition ${activeTab === 'settings' ? 'bg-cyan-500 text-white' : 'hover:bg-teal-800 hover:bg-opacity-50'
                                        }`}
                                >
                                    Settings
                                </button>
                            </nav>

                            <div className="mt-8 pt-6 border-t border-[#07B6CD]">
                                <button className="w-full text-left px-4 py-3 rounded-lg hover:bg-teal-800 hover:bg-opacity-50 transition text-red-400">
                                    Logout
                                </button>
                            </div>

                        </div>

                    </div>

                    {/* Main Content */}
                    <div className="flex-1 p-8 pt-4 bg-[#011F23]">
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