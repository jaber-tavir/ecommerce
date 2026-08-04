"use client";
import { useState } from "react";
import { toast } from "react-toastify";
import { getCookie } from "cookies-next";
import { useRouter } from "next/navigation";
export default function SSLCommerzSettings({ onSuccess, data, isActive, id }) {
    const router = useRouter();
    let value = [];
    try {
        value = JSON.parse(data);
    } catch (error) {
        value = [];
    }
    const [form, setForm] = useState({
        SSL_STORE_ID: value?.[0] || "",
        SSL_STORE_PASSWORD: value?.[1] || "",
        PAYMENT_METHOD: "sslcommerz",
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
                    headers: { Authorization: `Bearer ${getCookie("token")}`, "Content-Type": "application/json" },
                    body: JSON.stringify({ ...form, active: isActive, type: [form.SSL_STORE_ID, form.SSL_STORE_PASSWORD] }),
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

            {/* Store ID */}
            <div className="form-group row">
                <div className="col-md-4 m-auto">
                    <label className="col-from-label text-nowrap">Sslcz Store ID</label>
                </div>
                <div className="col-md-8">
                    <input
                        type="text"
                        className="form-control"
                        name="SSL_STORE_ID"
                        value={form?.SSL_STORE_ID}
                        placeholder="Sslcz Store ID"
                        required
                        onChange={handleChange}
                    />
                </div>
            </div>

            {/* Store Password */}
            <div className="form-group row">
                <div className="col-md-4 m-auto">
                    <label className="col-from-label text-nowrap">Sslcz Store Password</label>
                </div>
                <div className="col-md-8">
                    <input
                        type="text"
                        className="form-control"
                        name="SSL_STORE_PASSWORD"
                        value={form?.SSL_STORE_PASSWORD}
                        placeholder="Sslcz Store Password"
                        required
                        onChange={handleChange}
                    />
                </div>
            </div>

            {/* Sandbox Mode */}
            {/* <div className="form-group row">
                <div className="col-md-4">
                    <label className="col-from-label">Sslcommerz Sandbox Mode</label>
                </div>
                <div className="col-md-8">
                    <label className="aiz-switch aiz-switch-success mb-0">
                        <input
                            value="1"
                            name="sslcommerz_sandbox"
                            type="checkbox"
                            defaultChecked={settings?.sslcommerz_sandbox == 1}
                        />
                        <span className="slider round"></span>
                    </label>
                </div>
            </div> */}

            {/* Save Button */}
            <div className="form-group mb-0 text-right">
                <button type="submit" className="btn btn-sm btn-primary">
                    Save
                </button>
            </div>
        </form>
    );
}
