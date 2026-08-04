"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useParams } from "next/navigation";
import { getCookie } from "cookies-next";
import Skeleton, { SkeletonTheme } from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import "./../../../../../tailwind.css";

const OrderDetails = () => {
  const pdfRef = useRef<HTMLDivElement>(null);
  const params = useParams();
  const code = params.code;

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
        setShippingAddress(JSON.parse(json.shipping_address));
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

  const formatText = (text) => {
    if (!text) return "";
    return text
      .split("_")
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  };
  console.log('orderDetails', orderDetails)

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-6">
      <SkeletonTheme baseColor="#e2e8f0" highlightColor="#f8fafc">
        {loading ? (
          <>
            <Skeleton width={200} height={28} className="mb-6" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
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
          </>
        ) : (
          <>

            {/* Invoice content */}
            <div ref={pdfRef} className="bg-white p-6 rounded-lg shadow-sm print-break">
              <h2 className="text-2xl font-semibold mb-6">
                Order Code: <span className="font-normal">{orderDetails?.code}</span>
              </h2>

              {/* Customer info */}
              <div className="border rounded-lg p-5 mb-6 grid grid-cols-1 md:grid-cols-2 gap-6 print-break">
                <div className="space-y-2 text-sm text-gray-700">
                  <p><span className="font-medium">Order Code:</span> {orderDetails?.code}</p>
                  <p><span className="font-medium">Customer:</span> {orderDetails?.customer?.name}</p>
                  <p><span className="font-medium">Phone:</span> {shippingAddress?.phone}</p>
                  <p><span className="font-medium">Email:</span> {orderDetails?.customer?.email}</p>
                  <p>
                    <span className="font-medium">Shipping address:</span>{" "}
                    {shippingAddress?.union}, {shippingAddress?.upazilla}, {shippingAddress?.division}, {shippingAddress?.district}, {shippingAddress?.address}
                  </p>
                </div>
                <div className="space-y-2 text-sm text-gray-700">
                  <p><span className="font-medium">Order date:</span> {formattedDate}</p>
                  <p><span className="font-medium">Delivery Status:</span> {formatText(orderDetails?.delivery_status)}</p>
                  <p><span className="font-medium">Payment Method:</span> {formatText(orderDetails?.payment_type)}</p>
                  <p><span className="font-medium">Payment Status:</span> {formatText(orderDetails?.payment_status)}</p>
                  <p><span className="font-medium">Total order amount:</span> ৳{orderDetails?.grand_total}</p>
                </div>
              </div>

              {/* Order details table */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 print-break">
                <div className="lg:col-span-2 border rounded-lg p-5">
                  <h3 className="text-lg font-semibold mb-4">Order Details</h3>
                  <div className="overflow-x-auto">
                    <table className="w-full border-t border-gray-200 text-sm">
                      <thead className="text-gray-600 bg-gray-50">
                        <tr>
                          <th className="p-3 text-left">#</th>
                          <th className="p-3 text-left">Product</th>
                          <th className="p-3 text-left">Quantity</th>
                          <th className="p-3 text-left">Price</th>
                        </tr>
                      </thead>
                      <tbody>
                        {orderDetails?.order_details?.map((item: any, i: number) => (
                          <tr key={i} className="border-t text-gray-700">
                            <td className="p-3">{i + 1}</td>
                            <td className="p-3">{item.product?.name}
                              <br />
                              <small>{item.variation ? item.variation : ""}</small>
                            </td>
                            <td className="p-3">{item.quantity}</td>
                            <td className="p-3">৳{item.price}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="border rounded-lg p-5 h-fit">
                  <h3 className="text-lg font-semibold mb-4">Order Amount</h3>
                  <div className="space-y-2 text-sm text-gray-700">
                    <div className="flex justify-between"><span>Subtotal</span><span>৳{orderDetails?.sub_total}</span></div>
                    <div className="flex justify-between"><span>Shipping Cost</span><span>৳{orderDetails?.shipping_amount || 0}</span></div>
                    <div className="flex justify-between"><span>Coupon Discount</span><span>৳{orderDetails?.coupon_discount || 0}</span></div>
                    <div className="flex justify-between font-semibold text-base"><span>Total</span><span>৳{orderDetails?.grand_total}</span></div>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </SkeletonTheme>
    </div>
  );
};

export default OrderDetails;