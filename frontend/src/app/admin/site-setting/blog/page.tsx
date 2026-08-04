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
import Link from "next/link";
import SwitchToggle from "@/components/SwitchToggle";
import {
    ArrowLeft,
} from "lucide-react";
import PermissionGuard from "@/components/partials/PermissionGuard";
import { usePermission } from "@/hooks/usePermission";
export default function Home() {
    const [page, setPage] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [filterTrigger, setFilterTrigger] = useState(0);
    const [currentPage, setCurrentPage] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [totalRows, setTotalRows] = useState(0);
    const router = useRouter();

    const columns = [
        { label: "#", key: "index", tdClassName: "footable-first-visible text-center", thClassName: "text-center", },
        { label: "Title", key: "title" },
        { label: "Short Description", key: "short_description" },
        { label: "Status", key: "status" },
    ];

    const handleDelete = async (id: any, title?: string) => {
        const result = await Swal.fire({
            title: "Are you sure?",
            text: `Do you really want to delete this blog?`,
            icon: "warning",
            showCancelButton: true,
            confirmButtonText: "Proceed",
            cancelButtonText: "Cancel",
        });

        if (result.isConfirmed) {
            setLoading(true);
            try {
                const res = await fetch(
                    `${process.env.NEXT_PUBLIC_API_URL}/blogs/${id}`,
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

    const canAdd = usePermission("add_blog");
    const canEdit = usePermission("add_blog");
    const canDelete = usePermission("add_blog");
    const actions = [
        ...(canEdit ? [{
            icon: "las la-edit",
            className: "btn btn-sm btn-outline-info rounded-circle me-2",
            onClick: (id: string) => router.push(`/admin/site-setting/blog/${id}`),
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
    const toggleStatus = async (blogId: number) => {
        const result = await Swal.fire({
            title: "Are you sure?",
            text: "Please confirm to continue",
            icon: "warning",
            showCancelButton: true,
            confirmButtonText: "Yes, Change it!",
            cancelButtonText: "Cancel",
        });
        if (result.isConfirmed) {
            try {
                const res = await fetch(
                    `${process.env.NEXT_PUBLIC_API_URL}/blogs/change-status`,
                    {
                        method: "POST",
                        body: JSON.stringify({
                            id: blogId
                        }),
                        headers: {
                            Authorization: `Bearer ${getCookie("token")}`,
                            "Content-Type": "application/json",
                        },
                    },
                );

                const data = await res.json();

                if (!res.ok) {
                    alert(data.error || "Something went wrong");
                    return;
                }

                toast.success("Data updated successfully");
                setFilterTrigger((prev) => prev + 1);
            } catch (err) {
                console.error("Failed to toggle status:", err);
                alert("Network error");
            }
        }
    };

    useEffect(() => {
        const controller = new AbortController();
        setLoading(true);
        const timeoutId = setTimeout(async () => {
            try {
                const res = await fetch(
                    `${process.env.NEXT_PUBLIC_API_URL
                    }/blogs?search=${encodeURIComponent(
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
                const transformed = json.data.map((d: any, i: number) => {

                    return {
                        index: (currentPage - 1) * rowsPerPage + i + 1,
                        id: d.id,
                        title: d.title,
                        short_description: d.short_description,
                        status: (
                            <SwitchToggle
                                label=''
                                name='todays_deal'
                                value={d.status}
                                onChange={() =>
                                    toggleStatus(d.id)
                                }
                                labelCol={12}
                                inputCol={12}
                            />
                        ),
                    };
                });

                setPage(transformed);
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
    }, [currentPage, rowsPerPage, filterTrigger]);

    return (
       
            <>
            <div className='card border-0 shadow-sm rounded-3 overflow-hidden mb-3'>
                <div
                    className='card-header bg-white py-2 d-flex flex-wrap align-items-center justify-content-between'
                    style={{ borderBottom: "1px solid #e9ecef" }}>
                    <div className='d-flex align-items-center'>
                        <div className='bg-success bg-opacity-10 p-2 rounded-circle me-2'></div>
                        <div>
                            <h5 className='mb-0 fw-semibold'>Blogs</h5>
                            <small className='text-muted'>{totalRows} total blogs</small>
                        </div>
                    </div>
                    {canAdd && <Link
                        href='/admin/site-setting/blog/create'
                        className='btn btn-outline-primary rounded-pill px-4'>
                        <ArrowLeft size={16} className='me-1' />
                        Create New Blog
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
                                data={page}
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
