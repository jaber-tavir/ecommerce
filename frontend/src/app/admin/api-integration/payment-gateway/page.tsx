"use client";
import PaypalSettings from "@/components/payments/PaypalSettings";
import StripeSettings from "@/components/payments/StripeSettings";
import SSLCommerzSettings from "@/components/payments/SSLCommerzSettings";
import ZeprapaySettings from "@/components/payments/ZeprapaySettings";
import { useEffect, useState } from "react";
import { getCookie } from "cookies-next";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import { useRouter } from "next/navigation";
import { List, Plus, Search, X, Edit, Trash2 } from "lucide-react";
import PermissionGuard from "@/components/partials/PermissionGuard";

export default function PaymentPage() {
    const router = useRouter();
    const [items, setItems] = useState([]);
    // const [active, setActive] = useState([]);
    const [active, setActive] = useState<{ [key: string]: any }>({});
    const [loading, setLoading] = useState(true);
    const [reload, setReload] = useState(0);

    useEffect(() => {
        const controller = new AbortController();
        setLoading(true);

        const fetchData = async () => {
            try {
                const res = await fetch(
                    `${process.env.NEXT_PUBLIC_API_URL
                    }/payment-methods`,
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
                setItems(data);
            } catch (err: any) {
                if (err.name !== "AbortError") {
                    console.error("Failed to fetch items:", err);
                    toast.error("Failed to fetch items");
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
    useEffect(() => {
        if (items.length) {
            setActive(items.reduce((acc, item) => ({ ...acc, [item.name]: item.active }), {}));
        }
    }, [items]);

    return (
        <PermissionGuard permission="payment_gateway">
            <>
            <div className='card border-0 shadow-sm rounded-3 overflow-hidden mb-3'>
                <div
                    className='card-header bg-white py-3 d-flex flex-wrap align-items-center justify-content-between'
                    style={{ borderBottom: "1px solid #e9ecef" }}>
                    <div className='d-flex align-items-center'>
                        <div className='bg-primary bg-opacity-10 p-2 rounded-circle me-3'>
                            <List className='text-primary' size={24} />
                        </div>
                        <div>
                            <h5 className='mb-0 fw-semibold'>Payment Gateway</h5>
                        </div>
                    </div>

                </div>
            </div>
            <div className="row">
                {items.filter(item => item.name !== "sslcommerz").map((item, index) => (
                    <div className="col-lg-6" key={item.id || index}>
                        <div className="card">
                            <div className="card-header">
                                <div className="d-flex align-items-center">
                                    <img
                                        className="mr-3"
                                        src={`/images/${item.name}.png`}
                                        height="40" width={40}
                                    />
                                    <p className="mb-0 h6">{item.name.charAt(0).toUpperCase() + item.name.slice(1)}</p>
                                </div>

                                <label className="aiz-switch aiz-switch-success mb-0 float-right">
                                    <input type="checkbox"
                                        checked={active[item.name]} // ensure boolean
                                        onChange={(e) =>
                                            setActive((prev) => ({ ...prev, [item.name]: e.target.checked ? 1 : 0 }))
                                        }
                                    />
                                    <span className="slider round"></span>
                                </label>
                            </div>

                            <div className="card-body">
                                {item.name === "paypal" && (<PaypalSettings onSuccess={() => setReload(prev => prev + 1)} data={item?.identifier || ""} isActive={active[item.name]} id={item.id} />)}
                                {item.name === "stripe" && (<StripeSettings onSuccess={() => setReload(prev => prev + 1)} data={item?.identifier || ""} isActive={active[item.name]} id={item.id} />)}
                                {item.name === "sslcommerz" && (<SSLCommerzSettings onSuccess={() => setReload(prev => prev + 1)} data={item?.identifier || ""} isActive={active[item.name]} id={item.id} />)}
                                {item.name === "zeprapay" && (<ZeprapaySettings onSuccess={() => setReload(prev => prev + 1)} data={item?.identifier || ""} isActive={active[item.name]} id={item.id} />)}
                            </div>
                        </div>
                    </div>
                ))}

            </div>
            </>
        </PermissionGuard>
    );
}
