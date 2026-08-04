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
  
  const [dashboardData, setDashboardData] = useState();
  const [loading, setLoading] = useState(true);
  const { darkMode, toggleDarkMode, isLoaded, cardBg } = useTheme();




  const primaryButton = darkMode
    ? "bg-cyan-500 hover:bg-cyan-600 text-white"
    : "bg-cyan-600 hover:bg-cyan-700 text-white";

  const secondaryButton = darkMode
    ? "border border-cyan-900 text-gray-300 hover:bg-[#022c33]"
    : "border border-gray-300 text-gray-700 hover:bg-gray-50";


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

}

export default UserDashboard;