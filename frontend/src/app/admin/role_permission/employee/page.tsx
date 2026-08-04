"use client";
import OrdersTable from "@/components/OrdersTable";
import Link from "next/link";
import { useEffect, useState } from "react";
import { getCookie } from "cookies-next";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import { useRouter } from "next/navigation";
import { List, Plus, Search, X } from "lucide-react";
import PermissionGuard from "@/components/partials/PermissionGuard";
import { usePermission } from "@/hooks/usePermission";

export default function WarehousePage() {
    const router = useRouter();
    const [warehouses, setWarehouses] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [reload, setReload] = useState(0);

    const [search, setSearch] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");

    const [currentPage, setCurrentPage] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [totalRows, setTotalRows] = useState(0);

    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(search);
            setCurrentPage(1);
        }, 700);

        return () => clearTimeout(timer);
    }, [search]);

    
    const handleDelete = async (id: number) => {
        const result = await Swal.fire({
            title: "Are you sure?",
            text: "",
            icon: "warning",
            showCancelButton: true,
            confirmButtonText: "Yes, delete it!",
            cancelButtonText: "Cancel",
        });

        if (!result.isConfirmed) return;

        setLoading(true);
        try {
            const res = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL}/users/${id}`,
                {
                    method: "DELETE",
                    headers: {
                        Authorization: `Bearer ${getCookie("token")}`,
                    },
                }
            );
            if (!res.ok) throw new Error("Delete failed");
            toast.success("Deleted successfully");
            setReload((prev) => prev + 1);
        } catch {
            toast.error("Failed to deleted");
        } finally {
            setLoading(false);
        }
    };

    const columns = [
        { label: "#", key: "index", thClassName: "text-center", tdClassName: "text-center", },
        { label: "Name", key: "name" },
        { label: "Email", key: "email" },
        { label: "Phone", key: "phone" },
        { label: "Role", key: "role" },
        { label: "Date of Created", key: "created_at" },
    ];

    const canAdd = usePermission("add_rule");
    const canEdit = usePermission("edit_rule");
    const canDelete = usePermission("delete_rule");
    const actions = [
        ...(canEdit ? [{
            icon: "las la-edit",
            className: "btn btn-sm btn-outline-primary rounded-circle me-2",
            onClick: (id: number) => router.push(`/admin/role_permission/employee/${id}`),
            title: "Edit",
        }] : []),
        ...(canDelete ? [{
            icon: "las la-trash",
            className: "btn btn-sm btn-outline-danger rounded-circle",
            onClick: (id: number) => handleDelete(id),
            title: "Delete",
        }] : []),
    ];

    useEffect(() => {
        const controller = new AbortController();
        setLoading(true);

        const fetchData = async () => {
            try {
                const res = await fetch(
                    `${process.env.NEXT_PUBLIC_API_URL}/users/employee/list?search=${encodeURIComponent(
                        debouncedSearch
                    )}&page=${currentPage}&per_page=${rowsPerPage}`,
                    {
                        headers: {
                            Authorization: `Bearer ${getCookie("token")}`,
                        },
                        signal: controller.signal,
                    }
                );

                if (!res.ok) throw new Error("Fetch failed");

                const json = await res.json();

                const transformed = json.data.map((w: any, i: number) => ({
                    index: (currentPage - 1) * rowsPerPage + i + 1,
                    id: w.id,
                    name: w.name || `${w.first_name || ""} ${w.last_name || ""}`.trim(),
                    email: w.email,
                    phone: w.phone,
                    role: w?.role?.name || "",
                    created_at: new Date(w.created_at).toLocaleDateString("en-GB", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                    }),
                }));

                setWarehouses(transformed);
                setTotalRows(json.total);
            } catch (err: any) {
                if (err.name !== "AbortError") {
                    toast.error("Failed to fetch data");
                }
            } finally {
                setLoading(false);
            }
        };

        fetchData();
        return () => controller.abort();
    }, [debouncedSearch, currentPage, rowsPerPage, reload]);

    return (
        <PermissionGuard permission="add_rule">
        <div className="card border-0 shadow-sm rounded-3 overflow-hidden mb-3">
            <div className="card-header bg-white py-3 d-flex justify-content-between">
                <div className="d-flex align-items-center">
                    <div className="bg-primary bg-opacity-10 p-2 rounded-circle me-3">
                        <List className="text-primary" size={24} />
                    </div>
                    <div>
                        <h5 className="mb-0 fw-semibold">All Employee</h5>
                        <small className="text-muted">{totalRows} total employees</small>
                    </div>
                </div>

                {canAdd && <Link
                    href="/admin/role_permission/employee/create"
                    className="btn btn-primary rounded-pill px-4"
                >
                    <Plus size={16} className="me-1" />
                    Add New Employee
                </Link>}
            </div>

            <div className="card-body p-0">
                <div className="p-3">
                    {/* Search */}
                    <div className="row mb-3">
                        <div className="col-lg-12">
                            <div className="position-relative">
                                <Search
                                    size={20}
                                    className="position-absolute top-50 start-0 translate-middle-y ms-3 text-muted"
                                />
                                <input
                                    className="form-control ps-5 rounded-pill bg-light"
                                    placeholder="Search..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                />
                                {search && (
                                    <button
                                        type="button"
                                        className="btn btn-sm position-absolute top-50 end-0 translate-middle-y me-3"
                                        onClick={() => {
                                            setSearch("");
                                            setDebouncedSearch("");
                                        }}
                                    >
                                        <X size={16} />
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Table */}
                    {loading ? (
                        <div className="text-center py-5">
                            <div className="spinner-border text-primary mb-2" />
                            <div className="text-muted">Loading...</div>
                        </div>
                    ) : (
                        <OrdersTable
                            loading={loading}
                            columns={columns}
                            data={warehouses}
                            actions={actions}
                            currentPage={currentPage}
                            rowsPerPage={rowsPerPage}
                            totalRows={totalRows}
                            onPageChange={setCurrentPage}
                            onRowsPerPageChange={setRowsPerPage}
                            className="table table-hover"
                        />
                    )}
                </div>
            </div>
        </div>
        </PermissionGuard>
    );
}
