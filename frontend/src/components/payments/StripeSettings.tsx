"use client";
import { useState } from "react";
import { toast } from "react-toastify";
import { getCookie } from "cookies-next";
import { useRouter } from "next/navigation";
export default function StripeSettingsForm({ onSuccess, data, isActive, id }) {
    const router = useRouter();
    let value = [];
    try {
        value = JSON.parse(data);
    } catch (error) {
        value = [];
    }
    const [form, setForm] = useState({
        STRIPE_KEY: value?.[0] || "",
        STRIPE_SECRET: value?.[1] || "",
        PAYMENT_METHOD: "stripe",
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
                    body: JSON.stringify({ ...form, active: isActive, type: [form.STRIPE_KEY, form.STRIPE_SECRET] }),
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
        <form
            className="form-horizontal" onSubmit={handleSubmit}
        >

            {/* STRIPE KEY */}
            <div className="form-group row">
                <div className="col-md-4 m-auto">
                    <label className="col-from-label text-nowrap">Stripe Key</label>
                </div>
                <div className="col-md-8">
                    <input
                        type="text"
                        className="form-control"
                        name="STRIPE_KEY"
                        value={form.STRIPE_KEY}
                        placeholder="Stripe Key"
                        required
                        onChange={handleChange}
                    />
                </div>
            </div>

            {/* STRIPE SECRET */}
            <div className="form-group row">
                <div className="col-md-4 m-auto">
                    <label className="col-from-label text-nowrap">Stripe Secret</label>
                </div>
                <div className="col-md-8">
                    <input
                        type="text"
                        className="form-control"
                        name="STRIPE_SECRET"
                        value={form.STRIPE_SECRET}
                        placeholder="Stripe Secret"
                        required
                        onChange={handleChange}
                    />
                </div>
            </div>

            {/* BUTTON */}
            <div className="form-group mb-0 text-right">
                <button type="submit" className="btn btn-sm btn-primary">
                    Save
                </button>
            </div>
        </form>
    );
}
