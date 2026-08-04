"use client";

import { useState } from "react";
import { toast } from "react-toastify";
import { getCookie } from "cookies-next";
import { useRouter } from "next/navigation";

export default function PaypalSettings({ onSuccess, data, isActive, id }) {
  const router = useRouter();
  let value = [];
  try {
    value = JSON.parse(data);
  } catch (error) {
    value = [];
  }

  const [form, setForm] = useState({
    PAYPAL_CLIENT_ID: value?.[0] || "",
    PAYPAL_CLIENT_SECRET: value?.[1] || "",
    PAYMENT_METHOD: "paypal",
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/payment-methods/${id}`,
        {
          method: "PUT",
          headers: { Authorization: `Bearer ${getCookie("token")}`, "Content-Type": "application/json", },
          body: JSON.stringify({ ...form, active: isActive, type: [form.PAYPAL_CLIENT_ID, form.PAYPAL_CLIENT_SECRET] }),
        }
      );

      const data = await res.json();
      if (!res.ok) {
        throw new Error(`${data.error}`);
      }
      toast.success(data.message);
      onSuccess();
    } catch (error: any) {
      console.error("Update payment method failed:", error.message);
      toast.error(error.message);
      throw error; // or handle UI toast
    }

  };

  return (
    <form className="form-horizontal" onSubmit={handleSubmit}>

      {/* PAYPAL CLIENT ID */}
      <div className="form-group row">

        <div className="col-md-4 m-auto">
          <label className="col-from-label fs-14 text-nowrap">Paypal Client ID</label>
        </div>

        <div className="col-md-8">
          <input
            type="text"
            className="form-control"
            name="PAYPAL_CLIENT_ID"
            value={form.PAYPAL_CLIENT_ID}
            placeholder="Paypal Client ID"
            required
            onChange={handleChange}
          />
        </div>
      </div>

      {/* PAYPAL CLIENT SECRET */}
      <div className="form-group row">
        <div className="col-md-4 m-auto">
          <label className="col-from-label fs-14 text-nowrap">Paypal Client Secret</label>
        </div>

        <div className="col-md-8">
          <input
            type="text"
            className="form-control"
            name="PAYPAL_CLIENT_SECRET"
            value={form.PAYPAL_CLIENT_SECRET}
            placeholder="Paypal Client Secret"
            required
            onChange={handleChange}
          />
        </div>
      </div>

      {/* SANDBOX MODE */}
      {/* <div className="form-group row">
        <div className="col-md-4">
          <label className="col-from-label text-nowrap">Paypal Sandbox Mode</label>
        </div>

        <div className="col-md-8">
          <label className="aiz-switch aiz-switch-success mb-0">
            <input
              type="checkbox"
              name="paypal_sandbox"
              checked={form.paypal_sandbox}
              onChange={handleChange}
            />
            <span className="slider round"></span>
          </label>
        </div>
      </div> */}

      {/* SUBMIT */}
      <div className="form-group mb-0 text-right">
        <button type="submit" className="btn btn-sm btn-primary">
          Save
        </button>
      </div>
    </form>
  );
}
