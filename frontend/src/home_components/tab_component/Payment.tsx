"use client";
import React, { useState, useEffect } from "react";
import { CreditCard, Wallet, Banknote, Lock } from "lucide-react";
import { useCartStore } from "@/store/cartStore";
import { Toaster, toast } from "react-hot-toast";
import { getCookie } from "cookies-next";


import StripePayment from "@/components/payments/StripePayment";
interface PaymentProps {
  onBack: () => void;
  onNext: () => void;
}

const Payment: React.FC<PaymentProps> = ({ onBack, onNext }) => {
  const { items, totalPrice, couponDiscount, setCouponDiscount, setShippingCost, checkoutData, paymentType, setPaymentType, clearCart, shippingCost } = useCartStore();
  const [loading, setLoading] = useState(false);
  const [reload, setReload] = useState(0);
  const [orderToken, setOrderToken] = useState<string | null>(null);
  const [paymentInformation, setPaymentInformation] = useState([]);
  const formattedItems = items.map(i => `${i.name} x${i.quantity}`).join(" → ");
  const [paymentDetails] = useState({
    amount: Number(totalPrice()) + Number(shippingCost) - Number(couponDiscount),
    productName: formattedItems,
    currency: 'bdt',
    // customerEmail: 'customer@example.com'
  });

  let payload = {
    customer: {
      ...checkoutData,
    },
    cart: items.map((i) => ({
      product_id: i.product_id,
      variant_id: i.variant_id,
      qty: i.quantity,
      price: i.price,
    })),
    payment_type: paymentType,
    shipping_cost: shippingCost,
    subtotal: totalPrice(),
    discount: couponDiscount,
    order_token: orderToken,
    total: Number(totalPrice()) + Number(shippingCost) - Number(couponDiscount),
  };

  useEffect(() => {
    if (!orderToken) {
      const token = Math.random().toString(36).substring(2, 12);
      setOrderToken(token);
    }
  }, [orderToken]);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);

    const fetchData = async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL
          }/payment-methods/information`,
          {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${getCookie("token")}`,
            },
            signal: controller.signal,
          },
        );

        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
        const data = await res.json();
        setPaymentInformation(data)
      } catch (err: any) {
        if (err.name !== "AbortError") {
          console.error("Failed to fetch items:", err);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchData();

    return () => {
      controller.abort();
    };
  }, [reload]);


  const checkOutConfirm = async () => {

    if (!checkoutData) {
      toast.error("Please fill in your checkout information first.");
      return;
    }

    payload = {
      customer: {
        ...checkoutData,
      },
      cart: items.map((i) => ({
        product_id: i.product_id,
        variant_id: i.variant_id,
        qty: i.quantity,
        price: i.price,
      })),
      payment_type: paymentType,
      shipping_cost: shippingCost,
      subtotal: totalPrice(),
      discount: couponDiscount,
      order_token: orderToken,
      total: Number(totalPrice()) + Number(shippingCost) - Number(couponDiscount),
    };
    setLoading(true);

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/orders/checkout-confirm`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getCookie("token")}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || "Something went wrong");
        throw new Error(`HTTP error! status: ${res.status}`);
      }


      toast.success("Order confirmed successfully!");

      // Optionally clear cart or redirect

      clearCart();
      setCouponDiscount(0);
      setShippingCost(0);

      // router.push("/order-success");

    } catch (err: any) {
      toast.error(err.message || "Request failed");

    } finally {
      setLoading(false);
    }
  };
  
  const [selected, setSelected] = useState("cash_on_delivery");

  const handleSSLPayment = async () => {
    try {
      setLoading(true);
      const bodyData = {
        total_amount: Number(totalPrice()) + Number(shippingCost) - Number(couponDiscount),
        orderPayload: payload
      };

      // Basic validation
      if (!bodyData.total_amount || bodyData.total_amount <= 0) {
        return toast.error("Invalid total amount.");
      }

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/payment-methods/ssl-init`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${getCookie("token")}`,
          },
          body: JSON.stringify(bodyData),
        }
      );

      // Handle server errors
      if (!response.ok) {
        const error = await response.json();
        console.error("SSLCommerz Init Error:", error);
        return toast.error(error.error || "Payment initialization failed.");
      }

      const data = await response.json();

      if (!data.url) {
        return toast.error("Unable to connect to SSLCommerz gateway.");
      }

      // Redirect to SSLCommerz hosted checkout page
      // clearCart();
      // setCouponDiscount(0);
      // setShippingCost(0);
      window.location.href = data.url;

    } catch (error) {
      console.error("SSL Payment Error:", error);
      toast.error(error.message);
    }
    finally {
      setLoading(false);
    }
  };

  const handlePay = async () => {
    setLoading(true);
    try {
      // Validate input
      const amount = Number(totalPrice()) + Number(shippingCost) - Number(couponDiscount);
      if (!amount || amount <= 0) {
        throw new Error('Invalid payment amount');
      }

      // Make API request
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/payment-methods/create-paypal-order`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getCookie("token")}`,
        },
        body: JSON.stringify({
          amount: amount,
          orderPayload: payload,
          currency: "USD", // Add currency
          productName: formattedItems // Add product info
        }),
      });

      // Check if response is ok
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Network response was not ok' }));
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }

      // Parse response data
      const data = await response.json();

      // Validate response structure
      if (!data.approvalUrl) {
        throw new Error('Invalid response from server: missing approvalUrl');
      }

      // Validate URL before redirecting
      try {
        new URL(data.approvalUrl);
      } catch (urlError) {
        throw new Error('Invalid PayPal approval URL');
      }

      // Redirect to PayPal
      window.location.href = data.approvalUrl;

    } catch (error) {
      let userMessage = 'Payment failed. Please try again.';
      userMessage = error.message || userMessage;
      if (error.name === 'TypeError' && error.message.includes('fetch')) {
        userMessage = 'Network error. Please check your connection.';
      } else if (error.message.includes('HTTP error')) {
        userMessage = 'Server error. Please try again later.';
      } else if (error.message.includes('Invalid PayPal')) {
        userMessage = 'Payment service temporarily unavailable.';
      }

      toast.error(userMessage);
    }
    finally{
      setLoading(false);
    }
  };


  return (
    <div className="space-y-6 py-4">
      <h2 className="text-lg font-semibold text-gray-800 mb-2">
        Select Your Payment Method
      </h2>

      {/* Payment Methods */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {paymentInformation?.map((item, index) => (
          <>
            <button
              onClick={() => { setPaymentType(item.name); setSelected(item.name) }}
              className={`border rounded-xl p-4 flex flex-col items-center transition hover:shadow-md ${selected === item.name
                ? "border-[#ff9900] bg-orange-50"
                : "border-gray-200 bg-white"
                }`}
            >
              <CreditCard size={26} className="mb-2 text-[#ff9900]" />
              <span className="font-medium">{item.name.charAt(0).toUpperCase() + item.name.slice(1)}</span>
            </button>
          </>
        ))}
        

        <button
          onClick={() => { setPaymentType('cash_on_delivery'); setSelected("cash_on_delivery") }}
          className={`border rounded-xl p-4 flex flex-col items-center transition hover:shadow-md ${selected === "cash_on_delivery"
            ? "border-[#ff9900] bg-orange-50"
            : "border-gray-200 bg-white"
            }`}
        >
          <Banknote size={26} className="mb-2 text-[#ff9900]" />
          <span className="font-medium">Cash on Delivery</span>
        </button>
      </div>

      {/* Payment Details */}
      <div className="mt-6 border rounded-xl p-5 bg-gray-50">


        {/* {selected === "stripe" && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">
                Card Number
              </label>
              <input
                type="text"
                className="w-full border rounded-lg p-2"
                placeholder="1234 5678 9012 3456"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Expiry</label>
                <input
                  type="text"
                  className="w-full border rounded-lg p-2"
                  placeholder="MM/YY"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">CVV</label>
                <input
                  type="text"
                  className="w-full border rounded-lg p-2"
                  placeholder="***"
                />
              </div>
            </div>
          </div>
        )} */}

        

        {selected === "cash_on_delivery" && (
          <p className="text-gray-600 text-sm">
            You will pay in cash upon delivery. Please ensure your phone number
            and address are correct.
          </p>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex justify-between items-center pt-4">
        <button
          onClick={onBack}
          className="px-5 py-2 bg-gray-200 rounded-lg hover:bg-gray-300 transition"
        >
          Back
        </button>

        {selected === 'sslcommerz' ? (
          // SSLCommerz Payment
          <button
            onClick={handleSSLPayment}
            disabled={loading}
            className="px-6 py-2 bg-[#ff9900] text-white rounded-lg hover:bg-orange-600 transition flex items-center space-x-2"
          >
            {loading ? (
              <>
                <span className='spinner-border spinner-border-sm me-2'></span>
                Processing...
              </>
            ) : (
              <>
                <Lock size={16} />
                <span>Pay with SSLCommerz</span>
              </>
            )}

          </button>


        ) : selected === 'stripe' ? (
          // Stripe Payment
          <div className="mt-6">
            <StripePayment
              amount={paymentDetails.amount}
              productName={paymentDetails.productName}
              currency={paymentDetails.currency}
              customerEmail={paymentDetails?.customerEmail || ''}
              orderPayload={payload}
              checkoutData={checkoutData}
            />
          </div>
        ) : selected === 'paypal' ? (
          // Paypal Payment
          <button
            onClick={handlePay}
            disabled={loading}
            className="px-6 py-2 bg-[#ff9900] text-white rounded-lg hover:bg-orange-600 transition flex items-center space-x-2"
          >
            {loading ? (
              <>
                <span className='spinner-border spinner-border-sm me-2'></span>
                Processing...
              </>
            ) : (
              <>
                <Lock size={16} />
                <span>Pay with PayPal</span>
              </>
            )}

          </button>
        ) : (
          // Default Button (if no payment selected)
          <button
            onClick={() => {
              checkOutConfirm();
              onNext();
            }}
            className="px-6 py-2 bg-[#ff9900] text-white rounded-lg hover:bg-orange-600 transition flex items-center space-x-2"
          >
            <Lock size={16} />
            <span>Continue to Confirmation</span>
          </button>
        )}
      </div>
    </div>
  );
};

export default Payment;
