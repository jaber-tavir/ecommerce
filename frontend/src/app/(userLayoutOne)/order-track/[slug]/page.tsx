"use client";
import React, { useRef, useState, useEffect } from 'react';
import { ChevronLeft } from 'lucide-react';
import { useTheme } from '../../hooks/useTheme';
import Header from '../../components/layout/Header';
import Footer from '../../components/layout/Footer';
import "./../../../tailwind.css";
import { useParams } from "next/navigation";
import Link from "next/link";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { getCookie } from "cookies-next";
import AvatarImage from "../../../../components/AvatarImage";
import { useIsDark } from '../../hooks/useIsDark';

const OrderTrack = () => {
  const params = useParams();
  const code = params.slug;

  const [orderData, setOrderData] = useState();
  const [shippingAddress, setShippingAddress] = useState();
  const [sellerAddress, setSellerAddress] = useState();
  const [loading, setLoading] = useState(true);

  // const { darkMode, toggleDarkMode, isLoaded } = useTheme();
  const darkMode = useIsDark();
  const [isLoaded, setIsLoaded] = useState(true);
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoaded(false);
    }, 500);

    return () => clearTimeout(timer);
  }, []);

  const steps = ["pending", "processing", "in_courier", "delivered"];
  const stepLabels = ["Order Placed", "Processing", "In Courier", "Delivered"];

  const themeClasses = darkMode ? "bg-[#0e1a1f] text-white" : "bg-white text-gray-900";
  const mainCardBg = darkMode ? "bg-[#011F23]" : "bg-white";
  const cardBorder = darkMode ? "border-cyan-500" : "border-[#07B6CD]";
  const progressCircleBg = darkMode ? "bg-[#0e1a1f]" : "bg-white";
  const progressLineBg = darkMode ? "bg-cyan-500" : "bg-[#07B6CD]";
  const progressLineInactive = darkMode ? "bg-slate-700" : "bg-gray-300";
  const progressBorder = darkMode ? "border-cyan-500" : "border-[#07B6CD]";
  const dividerColor = darkMode ? "border-[#07B6CD]" : "border-[#07B6CD]";
  const textMuted = darkMode ? "text-gray-300" : "text-gray-600";
  const textColor = darkMode ? "text-white" : "text-gray-900";
  const itemImageBg = darkMode ? "bg-white" : "bg-gray-100";

  useEffect(() => {
    const controller = new AbortController();
    const fetchData = async () => {
      setLoading(true);
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/common/code/${code}`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${getCookie("token")}`,
          },
          signal: controller.signal,
        });
        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
        const json = await res.json();

        setOrderData(json ?? []);
        setSellerAddress(json?.order_details?.[0]?.seller);
        setShippingAddress(json.shipping_address ? JSON.parse(json.shipping_address) : {});
      } catch (err) {
        if (err.name !== "AbortError") console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
    return () => controller.abort();
  }, [code]);

  if (isLoaded) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#07B6CD]"></div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen transition-colors duration-300 ${themeClasses}`}>
      <Header darkMode={darkMode} toggleDarkMode={""} />

      <div className="max-w-7xl mx-auto px-4 md:px-6 py-6 md:py-8 lg:py-12 space-y-6 md:space-y-8 lg:space-y-12">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6 md:mb-8">
          <button className={`p-1 rounded-full ${darkMode ? "hover:bg-gray-800" : "hover:bg-gray-200"}`}>
            <ChevronLeft className="w-5 h-5 md:w-6 md:h-6" />
          </button>
          <h1 className={`text-2xl md:text-3xl font-semibold ${textColor}`}>Track Your Order</h1>
        </div>

        {/* Main Card */}
        <div className={`border-2 ${cardBorder} rounded-xl md:rounded-2xl p-4 md:p-6 lg:p-8 ${mainCardBg} shadow-lg`}>
          <h2 className={`text-xl md:text-2xl font-normal mb-6 md:mb-8 lg:mb-12 ${textColor}`}>
            Order Code: {code}
          </h2>

          {/* Progress Tracker */}
          <div className="mb-8 md:mb-12 lg:mb-16 relative px-0 md:px-6">
            {/* Desktop inactive line */}
            <div className={`hidden md:block absolute right-0 h-0.5 left-[12.5%] w-[75%] ${progressLineInactive}`} style={{ top: '24px' }}></div>
            {/* Desktop active line */}
            <div
              className={`hidden md:block absolute left-[12.5%] h-0.5 ${progressLineBg}`}
              style={{ top: '24px', width: `${((steps.indexOf(orderData?.delivery_status) + 1) / steps.length) * 75}%` }}
            ></div>

            {/* Steps */}
            <div className="relative flex flex-col md:flex-row justify-between items-start md:items-start gap-8 md:gap-0">
              {steps.map((status, index) => (
                <div key={status} className="flex items-start md:flex-col md:items-center w-full md:w-1/4">
                  <div className={`w-8 h-8 md:w-12 md:h-12 rounded-full border-2 ${progressBorder} ${progressCircleBg} flex items-center justify-center mr-4 md:mr-0 md:mb-4 flex-shrink-0 relative z-10`}>
                    {steps.indexOf(orderData?.delivery_status) >= index && (
                      <div className="w-5 h-5 md:w-7 md:h-7 rounded-full bg-cyan-500"></div>
                    )}
                  </div>
                  <div className="flex-1 md:text-center">
                    <div className={`font-medium ${textColor}`}>{stepLabels[index]}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Mobile vertical line */}
            <div className="md:hidden absolute left-4 top-0" style={{ height: '100%', width: '2px' }}>
              {steps.map((status, index) => {
                const stepHeight = 100 / steps.length;
                const isActive = steps.indexOf(orderData?.delivery_status) >= index;
                return (
                  <div
                    key={status}
                    className={`absolute left-0 w-0.5 ${isActive ? progressLineBg : progressLineInactive}`}
                    style={{ top: `${stepHeight * index}%`, height: `${stepHeight}%` }}
                  ></div>
                );
              })}
            </div>
          </div>

          {/* Divider */}
          <div className={`border-t ${dividerColor} mb-6 md:mb-8`}></div>

          {/* Shipping Addresses */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 mb-6 md:mb-8">
            <div>
              <h3 className={`text-lg md:text-xl font-normal mb-3 md:mb-4 ${textColor}`}>Shipping Address (Seller)</h3>
              <div className="space-y-2">
                <div className={`font-semibold ${textColor}`}>{sellerAddress?.name}</div>
                <div className={`leading-relaxed ${textMuted}`}>
                  {sellerAddress?.address}<br />
                </div>
              </div>
            </div>

            <div>
              <h3 className={`text-lg md:text-xl font-normal mb-3 md:mb-4 ${textColor}`}>Shipping Address (Buyer)</h3>
              <div className="space-y-2">
                <div className={`font-semibold ${textColor}`}>
                  {shippingAddress?.name} <br />
                  <small>({shippingAddress?.phone})</small>
                </div>
                <div className={`leading-relaxed ${textMuted}`}>
                  {shippingAddress?.address}, {shippingAddress?.city}<br />
                  {shippingAddress?.state}, {shippingAddress?.country}
                </div>
              </div>
            </div>
          </div>

          {/* Order Items */}
          <div className="mb-6 md:mb-8">
            <h3 className={`text-xl md:text-2xl font-normal mb-4 md:mb-6 ${textColor}`}>Order Items</h3>
            <div className="space-y-4 md:space-y-6">
              {orderData?.order_details?.map((order, index) => (
                <div key={index} className="flex flex-col sm:flex-row items-start gap-4">
                  <div className={`w-16 h-16 md:w-20 md:h-20 rounded-lg flex items-center justify-center flex-shrink-0 ${itemImageBg}`}>
                    <AvatarImage
                      src={order?.product?.thumbnail_img ? `${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${order?.product?.thumbnail_img}` : "/assets/img/placeholder.jpg"}
                      fallbackSrc='/assets/img/placeholder.jpg'
                      width={50}
                      height={20}
                      alt={order?.product?.name}
                      className='w-full h-full object-cover rounded-lg'
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className={`font-medium text-base md:text-lg mb-1 ${textColor}`}>{order?.product?.name}</h4>
                    <div className={`text-sm mb-1 ${textMuted}`}>{order?.product?.brand?.name}</div>
                    <div className={`text-sm ${textMuted}`}>Qty {order?.quantity}</div>
                  </div>
                  <div className={`text-lg md:text-xl font-normal ${textColor} self-end sm:self-center`}>
                    ${(order.quantity * order.price).toFixed(2)}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Divider */}
          <div className={`border-t ${dividerColor} mb-6 md:mb-8`}></div>

          {/* Order Summary */}
          <div>
            <h3 className={`text-xl md:text-2xl font-normal mb-4 md:mb-6 ${textColor}`}>Order Summary</h3>
            <div className="space-y-3 md:space-y-4">
              <div className="flex justify-between text-base md:text-lg">
                <span className={textMuted}>Subtotal</span>
                <span className={textColor}>${orderData?.sub_total}</span>
              </div>
              <div className="flex justify-between text-base md:text-lg">
                <span className={textMuted}>Shipping</span>
                <span className={textColor}>${orderData?.shipping_amount}</span>
              </div>
              <div className={`flex justify-between text-xl md:text-2xl font-semibold pt-4 ${textColor}`}>
                <span>Grand Total</span>
                <span>${orderData?.grand_total}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer darkMode={darkMode} />
    </div>
  );
};

export default OrderTrack;
