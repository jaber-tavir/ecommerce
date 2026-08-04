"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useParams } from "next/navigation";
import { getCookie } from "cookies-next";
import { Printer, Download, ArrowLeft, Package, CreditCard, Truck, Calendar, User, Mail, Phone, MapPin } from "lucide-react";
import Skeleton, { SkeletonTheme } from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import "./../../../../../tailwind.css";
import { useRouter } from "next/navigation";
import { useTheme } from "../../../../hooks/useTheme";
import { useIsDark } from "../../../../hooks/useIsDark";

const OrderDetails = () => {
  // const { darkMode } = useTheme();
  const darkMode = useIsDark();
  const router = useRouter();
  const pdfRef = useRef<HTMLDivElement>(null);
  const params = useParams();
  const code = params.code;

  // Theme variables
  const pageBg = darkMode 
    ? "bg-gradient-to-br from-gray-900 to-[#0e1a1f]" 
    : "bg-gray-50";
  
  const containerBg = darkMode 
    ? "bg-gray-800/90 backdrop-blur-sm border-gray-700" 
    : "bg-white border-gray-200";
  
  const textPrimary = darkMode 
    ? "text-white" 
    : "text-gray-900";
  
  const textSecondary = darkMode 
    ? "text-gray-300" 
    : "text-gray-600";
  
  const textTertiary = darkMode 
    ? "text-gray-400" 
    : "text-gray-500";
  
  const borderColor = darkMode 
    ? "border-gray-700" 
    : "border-gray-300";
  
  const cardBg = darkMode 
    ? "bg-gray-800/50" 
    : "bg-gray-50";
  
  const tableHeaderBg = darkMode 
    ? "bg-gray-700" 
    : "bg-gray-50";
  
  const tableRowBg = darkMode 
    ? "bg-gray-800/30" 
    : "bg-white";

  const [orderDetails, setOrderDetails] = useState<any>(null);
  const [shippingAddress, setShippingAddress] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  let formattedDate = "";

  // Fetch order details
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);

    const fetchOrder = async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/orders/code/${code}`,
          {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${getCookie("token")}`,
            },
            signal: controller.signal,
          }
        );

        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
        const json = await res.json();

        setOrderDetails(json);
        if (json.shipping_address) {
          try {
            setShippingAddress(JSON.parse(json.shipping_address));
          } catch (e) {
            console.error("Failed to parse shipping address:", e);
          }
        }
      } catch (err: any) {
        if (err.name !== "AbortError") console.error("Failed to fetch order details:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();

    return () => controller.abort();
  }, [code]);

  // Format date
  if (orderDetails?.date) {
    const date = new Date(orderDetails.date * 1000);
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    formattedDate = `${day}/${month}/${year}`;
  }

  const formatText = (text: string) => {
    if (!text) return "";
    return text
      .split("_")
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  };

  const getStatusColor = (status: string) => {
    const statusLower = status?.toLowerCase();
    if (statusLower === 'delivered') return darkMode ? 'text-green-400' : 'text-green-600';
    if (statusLower === 'pending' || statusLower === 'processing') return darkMode ? 'text-yellow-400' : 'text-yellow-600';
    if (statusLower === 'cancelled' || statusLower === 'failed') return darkMode ? 'text-red-400' : 'text-red-600';
    if (statusLower === 'shipped') return darkMode ? 'text-blue-400' : 'text-blue-600';
    return textPrimary;
  };


  const handleBack = () => {
    router.back();
  };

   const getStatusBadge = (item: any) => {
  if (!item.delivery_type && !item.admin_pickup_status) {
    return {
      label: "Pending",
      color: "bg-gray-200 text-gray-800",
    };
  }

  if (item.delivery_type && item.admin_pickup_status === null) {
    return {
      label: "Send to Hub",
      color: "bg-blue-100 text-blue-700",
    };
  }

  if (item.admin_pickup_status === "completed") {
    return {
      label: "Received by Hub",
      color: "bg-green-100 text-green-700",
    };
  }

  if (item.admin_pickup_status === "cancelled") {
    return {
      label: "Cancelled by Hub",
      color: "bg-red-100 text-red-700",
    };
  }

  return {
    label: "-",
    color: "bg-gray-100 text-gray-600",
  };
};

  return (
    <div className={`min-h-screen transition-colors duration-500 ${pageBg}`}>
      <div className="max-w-6xl mx-auto px-4 py-6 md:px-6 md:py-8">
        {/* Header with Actions */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6 md:mb-8">
          <div>
            {loading ? (
              <Skeleton width={200} height={28} baseColor={darkMode ? "#374151" : "#e2e8f0"} highlightColor={darkMode ? "#4b5563" : "#f8fafc"} />
            ) : (
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg ${darkMode ? 'bg-gray-700' : 'bg-gray-100'}`}>
                  <Package className={`w-6 h-6 ${darkMode ? 'text-blue-400' : 'text-blue-500'}`} />
                </div>
                <div>
                  <h1 className={`text-2xl md:text-3xl font-bold ${textPrimary}`}>
                    Order Details
                  </h1>
                  <p className={`text-sm ${textSecondary} mt-1`}>
                    Order Code: <span className="font-medium">{orderDetails?.code}</span>
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
            <button
              onClick={handleBack}
              className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg ${darkMode ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'} ${textPrimary} transition-colors duration-200 font-medium`}
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </button>
        
          </div>
        </div>

        <SkeletonTheme baseColor={darkMode ? "#374151" : "#e2e8f0"} highlightColor={darkMode ? "#4b5563" : "#f8fafc"}>
          {loading ? (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Skeleton height={150} />
                <Skeleton height={150} />
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                  <Skeleton height={250} />
                </div>
                <div>
                  <Skeleton height={200} />
                </div>
              </div>
            </div>
          ) : (
            <>
              {/* Order Summary Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6 md:mb-8">
                {/* Order Date */}
                <div className={`p-4 rounded-xl ${cardBg} border ${borderColor}`}>
                  <div className="flex items-center gap-3 mb-2">
                    <Calendar className={`w-5 h-5 ${textTertiary}`} />
                    <span className={`text-sm font-medium ${textSecondary}`}>Order Date</span>
                  </div>
                  <p className={`text-lg font-semibold ${textPrimary}`}>{formattedDate}</p>
                </div>

                {/* Order Status */}
                <div className={`p-4 rounded-xl ${cardBg} border ${borderColor}`}>
                  <div className="flex items-center gap-3 mb-2">
                    <Truck className={`w-5 h-5 ${textTertiary}`} />
                    <span className={`text-sm font-medium ${textSecondary}`}>Status</span>
                  </div>
                  <p className={`text-lg font-semibold ${getStatusColor(orderDetails?.delivery_status)}`}>
                    {formatText(orderDetails?.delivery_status)}
                  </p>
                </div>

                {/* Payment Status */}
                <div className={`p-4 rounded-xl ${cardBg} border ${borderColor}`}>
                  <div className="flex items-center gap-3 mb-2">
                    <CreditCard className={`w-5 h-5 ${textTertiary}`} />
                    <span className={`text-sm font-medium ${textSecondary}`}>Payment</span>
                  </div>
                  <p className={`text-lg font-semibold ${orderDetails?.payment_status === 'paid' ? (darkMode ? 'text-green-400' : 'text-green-600') : (darkMode ? 'text-red-400' : 'text-red-600')}`}>
                    {formatText(orderDetails?.payment_status)}
                  </p>
                </div>

                {/* Total Amount */}
                <div className={`p-4 rounded-xl ${cardBg} border ${borderColor}`}>
                  <div className="flex items-center gap-3 mb-2">
                    <CreditCard className={`w-5 h-5 ${textTertiary}`} />
                    <span className={`text-sm font-medium ${textSecondary}`}>Total Amount</span>
                  </div>
                  <p className={`text-2xl font-bold ${darkMode ? 'text-green-400' : 'text-green-600'}`}>
                    ${orderDetails?.grand_total}
                  </p>
                </div>
              </div>

              {/* Customer & Order Info */}
              <div ref={pdfRef} className={`${containerBg} p-4 md:p-6 rounded-xl shadow-sm border ${borderColor} mb-6 md:mb-8`}>
                <h2 className={`text-xl font-bold mb-6 ${textPrimary} flex items-center gap-2`}>
                  <User className="w-5 h-5" />
                  Order Information
                </h2>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
                  {/* Customer Information */}
                  <div className="space-y-4">
                    <h3 className={`text-lg font-semibold ${textPrimary} mb-4`}>Customer Details</h3>
                    <div className="space-y-3">
                      <div className="flex items-start gap-3">
                        <User className={`w-5 h-5 ${textTertiary} mt-0.5`} />
                        <div>
                          <p className={`text-sm ${textSecondary} mb-1`}>Customer Name</p>
                          <p className={`font-medium ${textPrimary}`}>{orderDetails?.customer?.name}</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <Mail className={`w-5 h-5 ${textTertiary} mt-0.5`} />
                        <div>
                          <p className={`text-sm ${textSecondary} mb-1`}>Email</p>
                          <p className={`font-medium ${textPrimary}`}>{orderDetails?.customer?.email}</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <Phone className={`w-5 h-5 ${textTertiary} mt-0.5`} />
                        <div>
                          <p className={`text-sm ${textSecondary} mb-1`}>Phone</p>
                          <p className={`font-medium ${textPrimary}`}>{shippingAddress?.phone || 'N/A'}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Shipping Information */}
                  <div className="space-y-4">
                    <h3 className={`text-lg font-semibold ${textPrimary} mb-4`}>Shipping Details</h3>
                    <div className="space-y-3">
                      <div className="flex items-start gap-3">
                        <MapPin className={`w-5 h-5 ${textTertiary} mt-0.5`} />
                        <div>
                          <p className={`text-sm ${textSecondary} mb-1`}>Shipping Address</p>
                          <p className={`font-medium ${textPrimary}`}>
                            {shippingAddress ? 
                              `${shippingAddress.address}, ${shippingAddress.city}, ${shippingAddress.state}, ${shippingAddress.country}${shippingAddress.postal_code ? ` - ${shippingAddress.postal_code}` : ''}` 
                              : 'No shipping address available'}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <CreditCard className={`w-5 h-5 ${textTertiary} mt-0.5`} />
                        <div>
                          <p className={`text-sm ${textSecondary} mb-1`}>Payment Method</p>
                          <p className={`font-medium ${textPrimary}`}>{formatText(orderDetails?.payment_type)}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Order Details & Summary */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Order Items Table */}
                <div className="lg:col-span-2">
                  <div className={`${containerBg} p-4 md:p-6 rounded-xl border ${borderColor}`}>
                    <h3 className={`text-lg font-bold mb-4 ${textPrimary} flex items-center gap-2`}>
                      <Package className="w-5 h-5" />
                      Order Items 
                    </h3>
                    <div className="overflow-x-auto -mx-4 md:mx-0">
                      <table className="w-full text-sm">
                        <thead className={`${tableHeaderBg} border-b ${borderColor}`}>
                          <tr>
                            <th className={`p-3 text-left font-semibold ${textSecondary}`}>#</th>
                            <th className={`p-3 text-left font-semibold ${textSecondary}`}>Product</th>
                            <th className={`p-3 text-left font-semibold ${textSecondary}`}>Quantity</th>
                            <th className={`p-3 text-left font-semibold ${textSecondary}`}>Price</th>
                             <th className={`p-3 text-left font-semibold ${textSecondary}`}>Status</th>
                          </tr>
                        </thead>

                       

                       <tbody>
  {orderDetails?.order_details?.map((item: any, i: number) => {
    const status = getStatusBadge(item);

    return (
      <tr
        key={i}
        className={`border-b ${borderColor} ${
          i % 2 === 0 ? tableRowBg : ""
        }`}
      >
        {/* SL */}
        <td className={`p-3 ${textPrimary}`}>{i + 1}</td>

        {/* Product */}
        <td className={`p-3 ${textPrimary}`}>
          <div>
            <p className="font-medium">{item.product?.name}</p>
            {item.variation && (
              <p className={`text-xs ${textTertiary} mt-1`}>
                {item.variation}
              </p>
            )}
          </div>
        </td>

        {/* Quantity */}
        <td className={`p-3 ${textPrimary}`}>
          <span
            className={`inline-flex items-center justify-center w-8 h-8 rounded-full ${
              darkMode ? "bg-gray-700 text-white" : "bg-gray-200"
            } font-medium`}
          >
            {item.quantity}
          </span>
        </td>

        {/* Price */}
        <td className={`p-3 ${textPrimary} font-semibold`}>
          ${item.price}
        </td>

        {/* Status */}
        <td className={`p-3 ${textPrimary}`}>
          <span
            className={`px-3 py-1 rounded-full text-xs font-medium ${status.color}`}
          >
            {status.label}
          </span>
        </td>
      </tr>
    );
  })}
</tbody>

                      </table>
                    </div>
                  </div>
                </div>

                {/* Order Summary */}
                <div>
                  <div className={`${containerBg} p-4 md:p-6 rounded-xl border ${borderColor} sticky top-6`}>
                    <h3 className={`text-lg font-bold mb-4 ${textPrimary}`}>Order Summary</h3>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center py-2 border-b border-gray-700/30 dark:border-gray-300/30">
                        <span className={`text-sm ${textSecondary}`}>Subtotal</span>
                        <span className={`font-medium ${textPrimary}`}>${orderDetails?.sub_total}</span>
                      </div>
                      <div className="flex justify-between items-center py-2 border-b border-gray-700/30 dark:border-gray-300/30">
                        <span className={`text-sm ${textSecondary}`}>Shipping Cost</span>
                        <span className={`font-medium ${textPrimary}`}>${orderDetails?.shipping_amount || 0}</span>
                      </div>
                      <div className="flex justify-between items-center py-2 border-b border-gray-700/30 dark:border-gray-300/30">
                        <span className={`text-sm ${textSecondary}`}>Coupon Discount</span>
                        <span className={`font-medium ${darkMode ? 'text-green-400' : 'text-green-600'}`}>-${orderDetails?.coupon_discount || 0}</span>
                      </div>
                      <div className="flex justify-between items-center pt-3 mt-3 border-t-2 border-gray-700/50 dark:border-gray-300/50">
                        <span className={`text-lg font-bold ${textPrimary}`}>Total</span>
                        <span className={`text-2xl font-bold ${darkMode ? 'text-green-400' : 'text-green-600'}`}>${orderDetails?.grand_total}</span>
                      </div>
                    </div>

                    {/* Additional Info */}
                    <div className={`mt-6 pt-6 border-t ${borderColor}`}>
                      <div className="space-y-2">
                        <div className="flex justify-between items-center">
                          <span className={`text-xs ${textTertiary}`}>Items Count</span>
                          <span className={`text-sm font-medium ${textPrimary}`}>{orderDetails?.order_details?.length || 0}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className={`text-xs ${textTertiary}`}>Order ID</span>
                          <span className={`text-sm font-medium ${textPrimary}`}>{orderDetails?.code}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

         
            </>
          )}
        </SkeletonTheme>
      </div>

      {/* Print Styles */}
      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #printable-area,
          #printable-area * {
            visibility: visible;
          }
          #printable-area {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            padding: 20px;
            background: white !important;
            color: black !important;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
};

export default OrderDetails;