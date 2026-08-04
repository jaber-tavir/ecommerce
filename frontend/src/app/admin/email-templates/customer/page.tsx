"use client";
import OrdersTable from "@/components/OrdersTable";
import { useEffect, useState } from "react";
import { getCookie } from "cookies-next";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
import { List, Plus, Search, X, Edit, Trash2 } from "lucide-react";

export default function TemplatePage() {
    const router = useRouter();
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [reload, setReload] = useState(0);

    // Search with debouncing
    const [search, setSearch] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");

    // Pagination
    const [currentPage, setCurrentPage] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [totalRows, setTotalRows] = useState(0);

    // Add debounced search effect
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
    const columns = [
        {
            label: "#",
            key: "index",
            tdClassName: "footable-first-visible text-center",
            thClassName: "text-center",
        },
        { label: "Email Type", key: "email_type" },
        { label: "Subject", key: "subject" },
    ];

    // Actions
    const actions = [
        {
            icon: 'las la-edit',
            className: "btn btn-sm btn-outline-primary rounded-circle me-2",
            onClick: (id: string) => router.push(`/admin/email-templates/${id}`),
            title: "Edit",
        },
    ];

    useEffect(() => {
        const controller = new AbortController();
        setLoading(true);

        const fetchData = async () => {
            try {
                const res = await fetch(
                    `${
                        process.env.NEXT_PUBLIC_API_URL
                    }/email/templates/customer?search=${encodeURIComponent(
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

                // Transform data to include index and format fields
                const transformed = json.data.map((d: any, i: number) => ({
                    index: (currentPage - 1) * rowsPerPage + i + 1,
                    id: d.id,
                    email_type: d.email_type,
                    subject: d.subject,
                }));

                setItems(transformed);
                setTotalRows(json.total);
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
    }, [debouncedSearch, currentPage, rowsPerPage, reload]);

    return (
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
                            <h5 className='mb-0 fw-semibold'>All Templates</h5>
                            <small className='text-muted'>{totalRows} total templates</small>
                        </div>
                    </div>
                </div>

                <div className='card-body p-0'>
                    <div className='p-3'>
                        <div className='row mb-3'>
                            <div className='col-lg-6 mb-2'>
                                <div className='position-relative'>
                                    <Search
                                        className='position-absolute top-50 start-0 translate-middle-y ms-3 text-muted'
                                        size={20}
                                    />
                                    <input
                                        type='text'
                                        className='form-control ps-5 border rounded-pill bg-light'
                                        value={search}
                                        onChange={handleSearchChange}
                                        placeholder='Search...'
                                    />
                                    {search && (
                                        <button
                                            className='btn btn-sm position-absolute top-50 end-0 translate-middle-y me-3 p-1 rounded-circle bg-white text-muted'
                                            type='button'
                                            onClick={() => {
                                                setSearch("");
                                                setDebouncedSearch("");
                                            }}>
                                            <X size={16} />
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>

                        {loading ? (
                            <div className='text-center py-5'>
                                <div
                                    className='spinner-border text-primary mb-3'
                                    role='status'
                                    style={{ width: "2rem", height: "2rem" }}>
                                    <span className='visually-hidden'>Loading...</span>
                                </div>
                                <div className='text-muted'>Loading items...</div>
                            </div>
                        ) : (
                            <OrdersTable
                                loading={loading}
                                columns={columns}
                                data={items}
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
