"use client";
import { useState } from "react";
import { toast } from "react-toastify";
import { getCookie } from "cookies-next";
import { useRouter } from "next/navigation";
export default function ZeprapaySettings({ onSuccess, data, isActive, id }) {
    const router = useRouter();
    let value = [];
    try {
        value = JSON.parse(data);
    } catch (error) {
        value = [];
    }
    const [form, setForm] = useState({
        ZEPRAPAY_KEY: value?.[0] || "",
        ZEPRAPAY_SECRET: value?.[1] || "",
        PAYMENT_METHOD: "zeprapay",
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
                    body: JSON.stringify({ ...form, active: isActive, type: [form.ZEPRAPAY_KEY, form.ZEPRAPAY_SECRET] }),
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
                    <label className="col-from-label text-nowrap">Zeprapay Key</label>
                </div>
                <div className="col-md-8">
                    <input
                        type="text"
                        className="form-control"
                        name="ZEPRAPAY_KEY"
                        value={form.ZEPRAPAY_KEY}
                        placeholder="Zeprapay Key"
                        required
                        onChange={handleChange}
                    />
                </div>
            </div>

            {/* STRIPE SECRET */}
            <div className="form-group row">
                <div className="col-md-4 m-auto">
                    <label className="col-from-label text-nowrap">Zeprapay Secret</label>
                </div>
                <div className="col-md-8">
                    <input
                        type="text"
                        className="form-control"
                        name="ZEPRAPAY_SECRET"
                        value={form.ZEPRAPAY_SECRET}
                        placeholder="Zeprapay Secret"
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
