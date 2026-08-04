// src/app/admin/dashboard/page.tsx
"use client";
import { useState, useEffect } from "react";
import "react-date-range/dist/styles.css";
import "react-date-range/dist/theme/default.css";
import OrdersTable from "@/components/OrdersTable";
import { getCookie } from "cookies-next";
import { toast } from "react-toastify";
import Link from "next/link";
import {
    ArrowLeft,
} from "lucide-react";
import PermissionGuard from "@/components/partials/PermissionGuard";
import { usePermission } from "@/hooks/usePermission";
export default function Home() {
    const [showModal, setShowModal] = useState(false);
    const [modalData] = useState<any>(null);
    const [seller, setSeller] = useState([]);
    const [loading, setLoading] = useState(true);
    const [reload] = useState(false);
    const [search, setSearch] = useState("");
    const [filterTrigger, setFilterTrigger] = useState(0);
    const [currentPage, setCurrentPage] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [totalRows, setTotalRows] = useState(0);
    const canAdd = usePermission('add_package');

    const columns = [
        {
            label: "#",
            key: "index",
            tdClassName: "footable-first-visible text-center",
            thClassName: "text-center",
        },
        { label: "Name", key: "name" },
        { label: "Package", key: "package" },
        { label: "Transaction", key: "transaction" },
        { label: "Method", key: "method" },
        { label: "Amount", key: "amount" },
        { label: "Commission", key: "commission" },
        { label: "Product Upload Limit", key: "product_upload_limit" },
        { label: "Duration", key: "duration" },
    ];


    const actions = [
        // {
        //     icon: "las la-edit",
        //     className: "btn btn-sm btn-outline-info rounded-circle me-2",
        //     onClick: (id: string) => router.push(`/admin/seller/package/${id}`),
        //     title: "Edit",
        // },
        // {
        //     icon: "las la-trash",
        //     className: "btn btn-sm btn-outline-danger rounded-circle",
        //     onClick: (id: string) => handleDelete(id),
        //     title: "Delete",
        // },
    ];


    const filterButton = () => {
        setFilterTrigger((prev) => prev + 1); // ✅ force refetch
    };
    function formatDateTime(isoString: string): string {
		if (!isoString) return "";

		const date = new Date(isoString);
		if (isNaN(date.getTime())) return ""; // invalid date

		// Format: dd/MM/yyyy hh:mm AM/PM
		const options: Intl.DateTimeFormatOptions = {
			day: "2-digit",
			month: "2-digit",
			year: "numeric",
			hour: "2-digit",
			minute: "2-digit",
			hour12: true,
		};

		return date.toLocaleString("en-GB", options).replace(",", "");
	}

    useEffect(() => {
        const controller = new AbortController();
        setLoading(true);

        const timeoutId = setTimeout(async () => {
            try {
                const res = await fetch(
                    `${process.env.NEXT_PUBLIC_API_URL
                    }/packages/seller/assign/list?search=${encodeURIComponent(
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
                        name: d?.user?.name,
                        package: d?.seller_package?.name,
                        method: d?.payment_method,
                        product_upload_limit: d?.product_upload_limit,
                        commission: d?.commission,
                        duration: formatDateTime(d?.duration),
                        transaction: d?.transaction_id,
                        amount: parseFloat(d.amount).toFixed(2),
                    };
                });

                setSeller(transformed);
                setTotalRows(json.total); // total rows for pagination
            } catch (err: any) {
                if (err.name !== "AbortError") {
                    toast.error("Failed to fetch seller requests");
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
        <PermissionGuard permission="seller_package_list">
            <div className='card border-0 shadow-sm rounded-3 overflow-hidden mb-3'>
                <div
                    className='card-header bg-white py-2 d-flex flex-wrap align-items-center justify-content-between'
                    style={{ borderBottom: "1px solid #e9ecef" }}>
                    <div className='d-flex align-items-center'>
                        <div className='bg-success bg-opacity-10 p-2 rounded-circle me-2'></div>
                        <div>
                            <h5 className='mb-0 fw-semibold'>Seller Packages</h5>
                            <small className='text-muted'>{totalRows} total packages</small>
                        </div>
                    </div>
                    {canAdd && (
                        <Link
                            href='/admin/seller/package/assign/create'
                            className='btn btn-outline-primary rounded-pill px-4'>
                            <ArrowLeft size={16} className='me-1' />
                            Create New
                        </Link>
                    )}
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
                                    Loading active sellers...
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

            {/* Modal */}
            {showModal && (
                <>
                    {/* backdrop */}
                    <div
                        className='modal-backdrop fade show'
                        style={{ zIndex: 1040 }}
                        onClick={() => setShowModal(false)}></div>

                    <div className='modal fade show d-block' style={{ zIndex: 1050 }}>
                        <div className='modal-dialog modal-dialog-centered'>
                            <div className='modal-content border-0 shadow-lg'>
                                <div className='modal-header bg-light border-0'>
                                    <h5 className='modal-title fw-semibold'>Seller Preview</h5>
                                    <button
                                        type='button'
                                        className='btn-close'
                                        onClick={() => setShowModal(false)}></button>
                                </div>

                                <div className='modal-body p-4'>
                                    {modalData?.map((item: any, index: number) => (
                                        <div className='form-group' key={index}>
                                            {Object.entries(item).map(([key, value]: any, i) => (
                                                <div className='row mb-3' key={i}>
                                                    <label className='col-sm-4 col-form-label fw-medium text-capitalize'>
                                                        {key.replace("_", " ")}:
                                                    </label>
                                                    <div className='col-sm-8'>
                                                        <input
                                                            type='text'
                                                            className='form-control bg-light border-0'
                                                            value={value || ""}
                                                            readOnly
                                                        />
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    ))}
                                </div>
                                <div className='modal-footer border-0 bg-light'>
                                    <button
                                        className='btn btn-secondary px-4'
                                        onClick={() => setShowModal(false)}>
                                        Close
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </>
            )}
        </PermissionGuard>
    );
}
