"use client";
import React, { useState, useEffect } from 'react';
import { ChevronLeft, CreditCard, Plus, Trash2, Edit, User, Search, Menu, X } from 'lucide-react';
import { useTheme } from "../../hooks/useTheme";
import "./../../../tailwind.css";
import { getCookie } from "cookies-next";
import { useCartStore } from "../../../../store/cartStore";
import UserCardItem from '../../components/ui/UserCardItem';

const UserDashboard = () => {

  const { darkMode, toggleDarkMode, isLoaded, cardBg, inputBg } = useTheme();
  // if (!isLoaded) return null;
  console.log(darkMode);
  

  const [loading, setLoading] = useState(true);

    const [notifications, setNotifications] = useState({
        orderUpdates: true,
        promotionalEmails: true,
        newArrivals: false
    });

  const primaryButton = darkMode
    ? "bg-cyan-500 hover:bg-cyan-600 text-white"
    : "bg-cyan-600 hover:bg-cyan-700 text-white";

  return (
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

}

export default UserDashboard;