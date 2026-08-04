// components/StripePayment.js
import { useState, useEffect } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import { getCookie } from "cookies-next";
import { Toaster, toast } from "react-hot-toast";
import { useCartStore } from "@/store/cartStore";

const StripePayment = ({
  amount,
  currency = 'usd',
  productName,
  quantity = 1,
  customerEmail,
  checkoutData,
  orderPayload,
  onSuccess,
  onCancel,
  darkMode
}) => {
  const [stripePromise, setStripePromise] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { deleteCouponDiscount } = useCartStore();
  // Load Stripe configuration from backend
  useEffect(() => {
    const initializeStripe = async () => {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/payment-methods/stripe-config`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${getCookie("token")}`,
          },
        });
        const config = await response.json();

        if (config.status === 'success') {
          const stripe = await loadStripe(config.publishableKey);
          setStripePromise(stripe);
        } else {
          throw new Error(config.message || 'Failed to load Stripe config');
        }
      } catch (err) {
        console.error('Error loading Stripe:', err);
        setError('Failed to load payment system');
      }
    };

    initializeStripe();
  }, []);

  const handleStripePayment = async () => {
    if (!stripePromise) {
      setError('Payment system not ready. Please try again.');
      return;
    }

    // if (!checkoutData) {
    //   toast.error("Please fill in your checkout information first.");
    //   return;
    // }

    setLoading(true);
    setError('');

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/payment-methods/create-checkout-session`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${getCookie("token")}`,
        },
        body: JSON.stringify({
          amount: Math.round(amount * 100), // Convert to cents
          currency,
          productName: productName || `Payment of ${amount}`,
          quantity,
          customerEmail,
          orderPayload,
          successUrl: ``,
          cancelUrl: ``,
        }),
      });

      const data = await response.json();

      if (data.status !== 'success') {
        throw new Error(data.message || 'Failed to create payment session');
      }

      // Redirect to Stripe Checkout
      if (data.url) {
        deleteCouponDiscount();
        window.location.href = data.url;
      } else {
        // Alternative: Use Stripe.js redirect (for older Stripe versions)
        const { error: redirectError } = await stripePromise.redirectToCheckout({
          sessionId: data.id,
        });

        if (redirectError) {
          throw new Error(redirectError.message);
        }
      }
    } catch (err) {
      console.error('Payment error:', err);
      setError(err.message || 'Payment failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="stripe-payment">
      <button
        onClick={handleStripePayment}
        disabled={loading || !stripePromise}
        className="w-full py-3 rounded-xl bg-primary hover:bg-primary/90 text-white font-semibold transition shadow-lg shadow-primary/20 disabled:opacity-60"
      >
        {loading
          ? "Processing..."
          : !stripePromise && !error
          ? "Initializing payment system..."
          : "Place Order"}
      </button>

      {error && (
        <p className="text-red-500 text-sm mt-2">{error}</p>
      )}

      {/* {!stripePromise && !error && (
        <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-blue-800 text-sm">Initializing payment system...</p>
        </div>
      )} */}
    </div>
  );
};

export default StripePayment;