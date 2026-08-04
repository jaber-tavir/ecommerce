"use client";

import { useState, useEffect } from "react";
import { ShoppingCart, Heart, Package, XCircle } from "lucide-react";
import "./../../../tailwind.css";
import { getCookie } from "cookies-next";
import { useCartStore } from "@/store/cartStore";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

const Dashboard = () => {
  const totalItems = useCartStore((state) => state.totalItems());
  const [dashboardData, setDashboardData] = useState();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);

    const fetchDashboard = async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/users/me`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${getCookie("token")}`,
            },
            signal: controller.signal,
          }
        );

        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
        const json = await res.json();

        setDashboardData(json);
      } catch (err: any) {
        if (err.name !== "AbortError") console.error("Failed to fetch order details:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();

    return () => controller.abort();
  }, []);

  return (
    <div className="max-w-6xl mx-auto py-10 px-4">
      <div className="flex justify-center mb-10">
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-6 w-full max-w-4xl">

          {/* Cart */}
          <div className="flex flex-col items-center justify-center border rounded-xl py-8 shadow-sm hover:shadow-md transition-shadow duration-200">
            <div className="bg-red-100 p-4 rounded-full mb-3">
              <ShoppingCart className="text-red-500 w-6 h-6" />
            </div>

            {loading ? (
              <Skeleton width={40} height={28} />
            ) : (
              <h3 className="text-2xl font-semibold text-gray-800">{totalItems}</h3>
            )}

            {loading ? (
              <Skeleton width={120} height={16} className="mt-2" />
            ) : (
              <p className="text-gray-500 text-sm mt-1">Products in Cart</p>
            )}
          </div>

          {/* Wishlist */}
          <div className="flex flex-col items-center justify-center border rounded-xl py-8 shadow-sm hover:shadow-md transition-shadow duration-200">
            <div className="bg-blue-100 p-4 rounded-full mb-3">
              <Heart className="text-blue-500 w-6 h-6" />
            </div>

            {loading ? (
              <Skeleton width={40} height={28} />
            ) : (
              <h3 className="text-2xl font-semibold text-gray-800">
                {dashboardData?.wishlists}
              </h3>
            )}

            {loading ? (
              <Skeleton width={140} height={16} className="mt-2" />
            ) : (
              <p className="text-gray-500 text-sm mt-1">Products in Wishlist</p>
            )}
          </div>

          {/* Delivered */}
          <div className="flex flex-col items-center justify-center border rounded-xl py-8 shadow-sm hover:shadow-md transition-shadow duration-200">
            <div className="bg-green-100 p-4 rounded-full mb-3">
              <Package className="text-green-500 w-6 h-6" />
            </div>

            {loading ? (
              <Skeleton width={40} height={28} />
            ) : (
              <h3 className="text-2xl font-semibold text-gray-800">
                {dashboardData?.delivered}
              </h3>
            )}

            {loading ? (
              <Skeleton width={160} height={16} className="mt-2" />
            ) : (
              <p className="text-gray-500 text-sm mt-1">Total products delivered</p>
            )}
          </div>

          {/* Cancelled */}
          <div className="flex flex-col items-center justify-center border rounded-xl py-8 shadow-sm hover:shadow-md transition-shadow duration-200">
            <div className="bg-red-100 p-4 rounded-full mb-3">
              <XCircle className="text-red-500 w-6 h-6" />
            </div>

            {loading ? (
              <Skeleton width={40} height={28} />
            ) : (
              <h3 className="text-2xl font-semibold text-gray-800">
                {dashboardData?.cancelled}
              </h3>
            )}

            {loading ? (
              <Skeleton width={150} height={16} className="mt-2" />
            ) : (
              <p className="text-gray-500 text-sm mt-1">Total products cancelled</p>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};

export default Dashboard;
