// src/app/admin/dashboard/page.tsx
"use client";
import { useState, useEffect } from "react";
import "react-date-range/dist/styles.css";
import "react-date-range/dist/theme/default.css";
import OrdersTable from "@/components/OrdersTable";
import { getCookie } from "cookies-next";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import { useRouter } from "next/navigation";
import AvatarImage from "@/components/AvatarImage";
import Link from "next/link";
import {
    ArrowLeft,
} from "lucide-react";
import PermissionGuard from "@/components/partials/PermissionGuard";
import { usePermission } from "@/hooks/usePermission";
export default function Home() {
    const [showModal, setShowModal] = useState(false);
    const [modalData, setModalData] = useState<any>(null);
    const [seller, setSeller] = useState([]);
    const [loading, setLoading] = useState(true);
    const [reload, setReload] = useState(false);
    const [search, setSearch] = useState("");
    const [filterTrigger, setFilterTrigger] = useState(0);
    const [currentPage, setCurrentPage] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [totalRows, setTotalRows] = useState(0);
    const router = useRouter();
    const shippingConfig = Number(process.env.NEXT_PUBLIC_SHIPPING_CONFIG);
    const columns = [
        {
            label: "#",
            key: "index",
            tdClassName: "footable-first-visible text-center",
            thClassName: "text-center",
        },
        { label: "Title", key: "title" },
        { label: shippingConfig === 1 ? "Country" : "Division", key: "division" },
        { label: shippingConfig === 1 ? "States" : "Districts", key: "districts" },
        { label: "Price", key: "price" },
        { label: "Extra", key: "extra_price" },
    ];

    const handleDelete = async (id: any, title?: string) => {
        const result = await Swal.fire({
            title: "Are you sure?",
            text: `Do you really want to delete this area?`,
            icon: "warning",
            showCancelButton: true,
            confirmButtonText: "Proceed",
            cancelButtonText: "Cancel",
        });

        if (result.isConfirmed) {
            setLoading(true);
            try {
                const res = await fetch(
                    `${process.env.NEXT_PUBLIC_API_URL}/areas/${id}`,
                    {
                        method: "DELETE",
                        headers: {
                            "Content-Type": "application/json",
                            Authorization: `Bearer ${getCookie("token")}`,
                        }
                    },
                );
                const data = await res.json();
                if (!res.ok) throw new Error(`Failed to approve: ${res.status}`);
                toast.success(data.message);
                // setReload(true);
                setFilterTrigger((prev) => prev + 1); // ✅ force refetch
            } catch (error) {
                setLoading(false);
                toast.error("Something went wrong");
            } finally {
                setLoading(false);
            }
        }
    };

    const canAdd = usePermission("add_shipping_charge");
    const canEdit = usePermission("add_shipping_charge");
    const canDelete = usePermission("add_shipping_charge");
    const actions = [
        ...(canEdit ? [{
            icon: "las la-edit",
            className: "btn btn-sm btn-outline-info rounded-circle me-2",
            onClick: (id: string) => router.push(`/admin/site-setting/shipping-charge/${id}`),
            title: "Edit",
        }] : []),
        ...(canDelete ? [{
            icon: "las la-trash",
            className: "btn btn-sm btn-outline-danger rounded-circle",
            onClick: (id: string) => handleDelete(id),
            title: "Delete",
        }] : []),
    ];


    const filterButton = () => {
        setFilterTrigger((prev) => prev + 1); // ✅ force refetch
    };

    useEffect(() => {
        const controller = new AbortController();
        setLoading(true);

        const timeoutId = setTimeout(async () => {
            try {
                const res = await fetch(
                    `${process.env.NEXT_PUBLIC_API_URL
                    }/areas?search=${encodeURIComponent(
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

                // Transform data to include index

                const transformed = json.data.map((d: any, i: number) => {

                    return {
                        index: (currentPage - 1) * rowsPerPage + i + 1,
                        id: d.id,
                        title: d.title,
                        division: shippingConfig === 1 ? d?.country?.name : d?.division?.name,
                        districts: (
                            <>
                                {d?.area_values?.map((k, idx) => (
                                    <div key={idx} className="badge badge-primary m-1 p-1">
                                        {shippingConfig === 1 ? (k?.state?.name || "N/A") : (k?.district?.name || "N/A")}
                                    </div>
                                ))}
                            </>
                        ),
                        price: parseFloat(d.price).toFixed(2),
                        extra_price: (
                            <div>
                                <span>Extra Price: {parseFloat(d.extra_price).toFixed(2)}</span> <br />
                                <span className="badge badge-primary">weight after {d.after_weight} kg extra charges will be applicable</span>
                            </div>
                        ),
                    };
                });

                setSeller(transformed);
                setTotalRows(json.total); // total rows for pagination
            } catch (err: any) {
                if (err.name !== "AbortError") {
                    toast.error("Failed to fetch requests");
                }
            } finally {
                setLoading(false);
            }
        }, 300); // debounce 300ms

        return () => {
            clearTimeout(timeoutId);
            controller.abort();
        };
    }, [currentPage, rowsPerPage, reload, filterTrigger]);

    return (
       
            <>
            <div className='card border-0 shadow-sm rounded-3 overflow-hidden mb-3'>
                <div
                    className='card-header bg-white py-2 d-flex flex-wrap align-items-center justify-content-between'
                    style={{ borderBottom: "1px solid #e9ecef" }}>
                    <div className='d-flex align-items-center'>
                        <div className='bg-success bg-opacity-10 p-2 rounded-circle me-2'></div>
                        <div>
                            <h5 className='mb-0 fw-semibold'>Shipping Charge</h5>
                            <small className='text-muted'>{totalRows} total areas</small>
                        </div>
                    </div>
                    {canAdd && <Link
                        href='/admin/site-setting/shipping-charge/create'
                        className='btn btn-outline-primary rounded-pill px-4'>
                        <ArrowLeft size={16} className='me-1' />
                        Create New Shipping Charge
                    </Link>}
                </div>

                <div className='card-body p-0'>
                    <div className='p-3'>
                        <div className='d-flex flex-column gap-3 mb-3'>
                            {/* Date Filter, Search and Filter Button */}
                            <div className='d-flex flex-column flex-md-row gap-3'>
                                <div className='flex-fill position-relative'>
                                    <i className='las la-search position-absolute top-50 start-0 translate-middle-y ms-3 text-muted fs-5'></i>
                                    <input
                                        type='text'
                                        className='form-control ps-5 border-lg'
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        placeholder='Search'
                                    />
                                    {search && (
                                        <button
                                            className='btn btn-sm position-absolute top-50 end-0 translate-middle-y me-3 p-1 rounded-circle bg-white text-muted'
                                            type='button'
                                            onClick={() => setSearch("")}>
                                            <i className='las la-times'></i>
                                        </button>
                                    )}
                                </div>
                                <div className='flex-shrink-0'>
                                    <button
                                        type='button'
                                        onClick={filterButton}
                                        className='btn btn-primary w-100 w-md-auto px-4'>
                                        Filter
                                    </button>
                                </div>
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
                                <div className='text-muted small'>
                                    Loading...
                                </div>
                            </div>
                        ) : (
                            <OrdersTable
                                loading={loading}
                                columns={columns}
                                data={seller}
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


            </>
      
    );
}
