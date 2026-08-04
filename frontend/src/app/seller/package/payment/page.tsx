// src/app/admin/dashboard/page.tsx
"use client";

import OrdersTable from "@/components/OrdersTable";
import { useEffect, useState } from "react";
import { getCookie } from "cookies-next";
import { useRouter } from "next/navigation";
import AvatarImage from "@/components/AvatarImage";
import Swal from "sweetalert2";
import SwitchToggle from "@/components/SwitchToggle";
import { toast } from "react-toastify";

export default function Home() {
    const [products, setProduct] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [reload, setReload] = useState(0);
    const [currentPage, setCurrentPage] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [totalRows, setTotalRows] = useState(0);

    const router = useRouter();

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setSearch(e.target.value);
        setCurrentPage(1);
    };

    // Search + Pagination fetch
    useEffect(() => {
        const controller = new AbortController();
        setLoading(true);

        const timeoutId = setTimeout(async () => {
            try {
                const res = await fetch(
                    `${process.env.NEXT_PUBLIC_API_URL}/packages/seller/payment/history?search=${encodeURIComponent(
                        search,
                    )}&page=${currentPage}&per_page=${rowsPerPage}`,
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

                const json = await res.json();

                const transformed = json?.data.map((d: any, i: number) => {
                    const index = (currentPage - 1) * rowsPerPage + i + 1;
                    const formatDate = (date) => {
                        if (!date) return "";

                        const d = new Date(date); // convert string → Date object

                        if (isNaN(d.getTime())) return ""; // invalid date protection

                        return d.toLocaleDateString("en-GB", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric"
                        });
                    };
                    return {
                        index,
                        id: d.id,
                        name: d?.seller_package?.name,
                        amount: d?.seller_package?.amount,
                        product_upload_limit: d?.seller_package?.product_upload_limit,
                        // payment_details: d?.payment_details || "-",
                        payment_method: d?.offline_payment === 1 ? "-" : d?.payment_method,
                        duration: formatDate(d?.duration),
                        status: d?.approval === 1 ? "Success" : "Pending"
                    }

                });

                setProduct(transformed);
                setTotalRows(json.total);
            } catch (err: any) {
                if (err.name !== "AbortError") {
                    console.error("Failed to fetch products:", err);
                }
            } finally {
                setLoading(false);
            }
        }, 500);

        return () => {
            clearTimeout(timeoutId);
            controller.abort();
        };
    }, [search, currentPage, rowsPerPage, reload]);

    const columns = [
        {
            label: "#",
            key: "index",
            tdClassName: "footable-first-visible text-center",
            thClassName: "text-center",
        },
        { label: "Name", key: "name" },
        { label: "Amount", key: "amount", thClassName: "text-center", tdClassName: "text-center" },
        { label: "Product Upload Limit", key: "product_upload_limit", thClassName: "text-center", tdClassName: "text-center" },
        // { label: "Payment Details", key: "payment_details" },
        { label: "Payment Method", key: "payment_method" },
        { label: "Duration", key: "duration" },
        { label: "Status", key: "status" },
    ];

    const actions = [

    ];

    return (
        <>

            <div className="row">
                <div className="col-lg-12">
                    <div className="card">
                        <div className="card-header row gutters-5">
                            <div className="col text-center text-md-left">
                                <h5 className="mb-md-0 h6">Package Purchase History</h5>
                            </div>
                            <div className="col-md-4">
                                <form className="" id="sort_brands" action="" method="GET">
                                    <div className="input-group input-group-sm">
                                        <input
                                            type="text"
                                            className="form-control"
                                            id="search"
                                            name="search"
                                            value={search}
                                            onChange={handleInputChange}
                                            placeholder="Search"
                                        />
                                    </div>
                                </form>
                            </div>
                        </div>
                        <div className="card-body">
                            <OrdersTable
                                loading={loading}
                                columns={columns}
                                data={products}
                                actions={actions}
                                currentPage={currentPage}
                                rowsPerPage={rowsPerPage}
                                totalRows={totalRows}
                                onPageChange={setCurrentPage}
                                onRowsPerPageChange={setRowsPerPage}
                            />
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
