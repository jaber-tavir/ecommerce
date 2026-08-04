"use client";

import OrdersTable from "@/components/OrdersTable";
import { useEffect, useState } from "react";
import { getCookie } from "cookies-next";
import { useRouter } from "next/navigation";
import AvatarImage from "@/components/AvatarImage";
import Swal from "sweetalert2";
import { toast } from "react-toastify";
import PermissionGuard from "@/components/partials/PermissionGuard";

export default function Home() {
    const [products, setProduct] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");
    const [reload, setReload] = useState(0);
    const [currentPage, setCurrentPage] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [totalRows, setTotalRows] = useState(0);
    const [showInventoryModal, setShowInventoryModal] = useState(false);
    const [inventoryData, setInventoryData] = useState<any[]>([]);

    const router = useRouter();

    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(search);
            setCurrentPage(1);
        }, 700);

        return () => {
            clearTimeout(timer);
        };
    }, [search]);

    const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setSearch(e.target.value);
    };

    useEffect(() => {
        const controller = new AbortController();
        setLoading(true);

        const fetchData = async () => {
            try {
                const res = await fetch(
                    `${process.env.NEXT_PUBLIC_API_URL
                    }/reports/order?search=${encodeURIComponent(
                        debouncedSearch,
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
                    return {
                        index,
                        id: d.id,
                        name: (
                            <div className='row'>
                                <div className='col-auto'>
                                    <AvatarImage
                                        src={
                                            d.thumbnail_img
                                                ? `${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${d.thumbnail_img}`
                                                : "/assets/img/placeholder.jpg"
                                        }
                                        fallbackSrc='/assets/img/placeholder.jpg'
                                        width={50}
                                        height={50}
                                        alt={d.name}
                                        className='rounded-full'
                                    />
                                </div>
                                <div className='col'>
                                    <span>{d.name}</span>
                                </div>
                            </div>
                        ),
                        seller: d?.user?.name,
                        total_sale: d?.total_sold || "-"
                    };

                });

                setProduct(transformed);
                setTotalRows(json.total);
            } catch (err: any) {
                if (err.name !== "AbortError") {
                    console.error("Failed to fetch data:", err);
                }
            } finally {
                setLoading(false);
            }
        };

        fetchData();

        return () => {
            controller.abort();
        };
    }, [debouncedSearch, currentPage, rowsPerPage, reload]);



    const columns = [
        {
            label: "#",
            key: "index",
            tdClassName: "text-center",
            thClassName: "text-center",
        },
        {
            label: "Product Name",
            key: "name",
            thClassName: "ps-3",
        },
        {
            label: "Seller",
            key: "seller",
            thClassName: "ps-3",
        },
        {
            label: "Number of Product Sale",
            key: "total_sale",
            thClassName: "",
        },

    ];

    const actions = [];

    return (
        <PermissionGuard permission="order_report">
        <div>
            <div className='card border-0 shadow-sm rounded-3 overflow-hidden mb-3'>
                <div
                    className='card-header bg-white py-2 d-flex flex-wrap align-items-center justify-content-between'
                    style={{ borderBottom: "1px solid #e9ecef" }}>
                    <div className='d-flex align-items-center'>
                        <div className='bg-primary bg-opacity-10 p-2 rounded-circle me-2'></div>
                        <div>
                            <h5 className='mb-0 fw-semibold'>Order Report</h5>
                            <small className='text-muted'>{totalRows} total order based product</small>
                        </div>
                    </div>

                </div>

                <div className='card-body p-0'>
                    <div className='p-3'>
                        <div className='mb-3'>
                            <div className='position-relative'>
                                <i className='las la-search position-absolute top-50 start-0 translate-middle-y ms-3 text-muted fs-5'></i>
                                <input
                                    type='text'
                                    className='form-control ps-5 border rounded-pill bg-light'
                                    placeholder='Search products by name'
                                    value={search}
                                    onChange={handleSearchChange}
                                />
                                {search && (
                                    <button
                                        className='btn btn-sm position-absolute top-50 end-0 translate-middle-y me-3 p-1 rounded-circle bg-white text-muted'
                                        type='button'
                                        onClick={() => {
                                            setSearch("");
                                            setDebouncedSearch("");
                                        }}>
                                        <i className='las la-times'></i>
                                    </button>
                                )}
                            </div>
                        </div>

                        {loading ? (
                            <div className='text-center py-4'>
                                <div
                                    className='spinner-border text-primary mb-2'
                                    role='status'
                                    style={{ width: "2rem", height: "2rem" }}>
                                    <span className='visually-hidden'>Loading...</span>
                                </div>
                                <div className='text-muted small'>Loading your products...</div>
                            </div>
                        ) : (
                            <OrdersTable
                                loading={false}
                                columns={columns}
                                data={products}
                                actions={actions}
                                currentPage={currentPage}
                                rowsPerPage={rowsPerPage}
                                totalRows={totalRows}
                                onPageChange={setCurrentPage}
                                onRowsPerPageChange={setRowsPerPage}
                                className='table table-hover'
                            />
                        )}
                    </div>
                </div>
            </div>
        </div>
        </PermissionGuard>
    );
}
