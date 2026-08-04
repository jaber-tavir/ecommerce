"use client";
import React, { useState } from "react";
import { ShoppingCart, MapPin, CreditCard, CheckCircle } from "lucide-react";
import Header from "../../../home_components/Header";
import Footer from "../../../home_components/Footer";

import "./../../tailwind.css";


import Cart from "../../../home_components/tab_component/Cart";
import ShippingAddress from "../../../home_components/tab_component/ShippingAddress";
import Payment from "../../../home_components/tab_component/Payment";
import Confirmation from "../../../home_components/tab_component/Confirmation";
// import ConfirmationStep from "./ConfirmationStep";

const steps = [
    { id: 1, title: "My Cart", icon: <ShoppingCart size={18} /> },
    { id: 2, title: "Shipping Info", icon: <MapPin size={18} /> },
    { id: 3, title: "Payment", icon: <CreditCard size={18} /> },
    { id: 4, title: "Confirmation", icon: <CheckCircle size={18} /> },
];

export default function CheckoutTabs() {
    const [active, setActive] = useState(1);

    const renderStep = () => {
        switch (active) {
            case 1:
                return <Cart onNext={() => setActive(2)} />;
            case 2:
                return <ShippingAddress onNext={() => setActive(3)} onBack={() => setActive(1)} />;
              case 3:
                return <Payment onNext={() => setActive(4)} onBack={() => setActive(2)} />;
              case 4:
                return <Confirmation onBack={() => setActive(3)} />;
            default:
                return null;
        }
    };

    return (
        <section className="min-h-screen bg-background font-amazon">
            <Header />
            {/* <div className="bg-white min-h-screen px-1 py-10 md:px-8 "> */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 ">
                {/* Step Navigation */}
                <div className="flex justify-between items-center mb-8">
                    {steps.map((step) => (
                        <div
                            key={step.id}
                            className={`flex flex-col items-center w-1/4 text-center cursor-pointer transition-all ${active === step.id ? "text-[#ff9900]" : "text-gray-400"
                                }`}
                            // onClick={() => setActive(step.id)}
                        >
                            <div
                                className={`flex items-center justify-center w-10 h-10 rounded-full border-2 mb-1 ${active === step.id
                                        ? "border-[#ff9900] bg-green-100"
                                        : "border-gray-300 bg-gray-50"
                                    }`}
                            >
                                {step.icon}
                            </div>
                            <span className="text-sm font-medium">{step.title}</span>
                        </div>
                    ))}
                </div>

                {/* Step Content */}
              <div className="border-t border-t-[#ff9900] pt-6">
  {renderStep()}
</div>
            </div>
            <Footer />
        </section>
    );
}
