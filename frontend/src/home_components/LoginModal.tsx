"use client";
import React, { useEffect } from "react";

const LoginModal = ({ open, onClose }) => {
//   useEffect(() => {
//     if (open) {
//       document.body.classList.add("overflow-hidden");
//     } else {
//       document.body.classList.remove("overflow-hidden");
//     }
//     return () => document.body.classList.remove("overflow-hidden");
//   }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-[9999] flex items-center justify-center xoverflow-y-auto p-4">
  <div className="bg-white rounded-lg shadow-lg w-[90%] max-w-[750px] max-h-[90vh] xoverflow-y-auto p-6 relative">

        {/* Close Button */}
      

        {/* Modal Title */}
        <h2 className="text-center text-2xl font-semibold mb-5">
          SIGN IN OR REGISTER
        </h2>

        {/* Content Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Login Form */}
          <div>
            <div className="mb-4">
              <label className="block text-gray-600 mb-1">Username</label>
              <input
                type="text"
                className="w-full border p-2 rounded"
                placeholder="Enter username"
              />
            </div>

            <div className="mb-3">
              <label className="block text-gray-600 mb-1">Password</label>
              <input
                type="password"
                className="w-full border p-2 rounded"
                placeholder="Enter password"
              />
            </div>

            <p className="text-sm text-blue-600 mb-4 cursor-pointer">
              Forgot your password?
            </p>

            <button className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700">
              LOGIN
            </button>
          </div>

          {/* Register Info */}
          <div className="md:border-l md:pl-6">
            <h3 className="text-lg font-semibold mb-2">NEW HERE?</h3>
            <p className="text-gray-600 mb-5">Registration is free and easy!</p>

            <ul className="space-y-2 text-gray-600 text-sm">
              <li>• Faster checkout</li>
              <li>• Save multiple shipping addresses</li>
              <li>• View and track orders and more</li>
            </ul>

            <button className="w-full mt-6 bg-blue-600 text-white py-2 rounded hover:bg-blue-700">
              CREATE ACCOUNT
            </button>
          </div>

        </div>
      </div>
    </div>
  );
};

export default LoginModal;
