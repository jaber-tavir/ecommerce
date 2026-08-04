"use client";
import React from "react";
import { Trash, Download, Menu } from "lucide-react";
import "./../../tailwind.css";
interface PurchaseItem {
  code: string;
  date: string;
  amount: number;
  deliveryStatus: "Confirmed" | "Pending" | "Delivered";
  paymentStatus: "Paid" | "Un-Paid";
}


const purchases = [
  {
    code: "20251012-15250330",
    date: "12-10-2025",
    amount: 280.0,
    deliveryStatus: "Confirmed",
    paymentStatus: "Un-Paid",
  },
  {
    code: "20251012-14342377",
    date: "12-10-2025",
    amount: 2400.0,
    deliveryStatus: "Pending",
    paymentStatus: "Un-Paid",
  },
  {
    code: "20250919-14353982",
    date: "19-09-2025",
    amount: 1200.0,
    deliveryStatus: "Delivered",
    paymentStatus: "Un-Paid",
  },
];


const Purchase: React.FC<PurchaseHistoryProps> = () => {
  return (
    <div className="bg-white shadow rounded p-6">
      <h2 className="text-xl font-semibold mb-4">Purchase History</h2>
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="text-gray-500 border-b">
            <th className="py-2">Code</th>
            <th>Date</th>
            <th>Amount</th>
            <th>Delivery Status</th>
            <th>Payment Status</th>
            <th>Options</th>
          </tr>
        </thead>
        <tbody>
          {purchases.map((item) => (
            <tr key={item.code} className="border-b hover:bg-gray-50">
              <td className="py-3 text-red-600">{item.code}</td>
              <td className="py-3 text-gray-400">{item.date}</td>
              <td className="py-3 font-semibold">৳{item.amount.toLocaleString()}</td>
              <td className="py-3">
                {item.deliveryStatus === "Delivered" ? (
                  <span className="text-green-600 font-bold">{item.deliveryStatus} *</span>
                ) : (
                  <span className="font-bold">{item.deliveryStatus}</span>
                )}
              </td>
              <td className="py-3">
                <span
                  className={`px-3 py-1 rounded-full text-white ${
                    item.paymentStatus === "Un-Paid" ? "bg-pink-500" : "bg-green-500"
                  }`}
                >
                  {item.paymentStatus}
                </span>
              </td>
              <td className="py-3 flex gap-2">
                {/* <button className="bg-gray-200 px-3 py-1 rounded-md">Reorder</button> */}
                <button className="bg-red-100 text-red-500 p-2 rounded-full">
                  <Trash size={16} />
                </button>
                <button className="bg-blue-100 text-blue-500 p-2 rounded-full">
                  <Menu size={16} />
                </button>
                <button className="bg-green-100 text-green-500 p-2 rounded-full">
                  <Download size={16} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default Purchase;
