"use client";
import React from "react";
import { CheckCircle, Truck, Home, CreditCard } from "lucide-react";
import { useCartStore } from "@/store/cartStore";
import Link from "next/link";
interface ConfirmationProps {
  onBack: () => void;
  onFinish: () => void;
}

const Confirmation: React.FC<ConfirmationProps> = ({ onBack, onFinish }) => {

  const {checkoutData, paymentType } = useCartStore();

  return (
    <div className="space-y-6 text-center py-4">
      {/* Success Icon */}
      <div className="flex justify-center">
        <CheckCircle size={80} className="text-[#ff9900]" />
      </div>

      <h2 className="text-2xl font-semibold text-gray-800">
        Order Confirmed!
      </h2>

      <p className="text-gray-600 max-w-md mx-auto">
        Thank you for your purchase. Your order has been successfully placed and will be processed soon.
        You’ll receive an update once your package is shipped.
      </p>

      {/* Order Summary */}
      <div className="border rounded-xl p-5 bg-gray-50 text-left max-w-lg mx-auto space-y-3">
        <div className="flex items-center space-x-2 text-gray-700">
          <Truck className="text-[#ff9900]" size={20} />
          <span>Estimated Delivery: <strong>3–5 Business Days</strong></span>
        </div>
        <div className="flex items-center space-x-2 text-gray-600">
          <Home className="text-[#ff9900]" size={32} />
          <span>Shipping Address: <strong>{checkoutData.division}, {checkoutData.district},{checkoutData.upazilla},{checkoutData.union}</strong></span>
        </div>
        <div className="flex items-center space-x-2 text-gray-700">
          <CreditCard className="text-[#ff9900]" size={20} />
          <span>Payment Method: <strong>{paymentType==='cash_on_delivery'? "Cash On Delivery" : paymentType}</strong></span>
        </div>
      </div>

      {/* Buttons */}
      <div className="flex justify-between items-center max-w-md mx-auto pt-4">
     

        <Link href="/"
          className="px-6 py-2 bg-[#ff9900] text-white rounded-lg hover:bg-orange-600 transition"
        >
          Finish
        </Link>
      </div>
    </div>
  );
};

export default Confirmation;
