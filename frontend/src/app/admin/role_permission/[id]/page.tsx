"use client";
import { useEffect, useState } from "react";
import { getCookie } from "cookies-next";
import { useRouter, useParams } from "next/navigation";
import { toast } from "react-toastify";
import Link from "next/link";
import Select from "react-select";
import { Plus, ArrowLeft, Save, Info } from "lucide-react";
import PermissionGuard from "@/components/partials/PermissionGuard";

interface OptionType {
    value: string;
    label: string;
}

export default function EditRolePage() {
    const router = useRouter();
    const params = useParams();
    const id = params.id as string;
    const [submitting, setSubmitting] = useState(false);
    const [permissions, setPermissions] = useState([]);
    const [selectedPermissions, setSelectedPermissions] = useState([]);
    const [role, setRole] = useState(null);

    /* ---------- Form ---------- */
    const [form, setForm] = useState({
        role_name: "",
    });


    const fetchData = async () => {
        try {
            const headers = {
                "Content-Type": "application/json",
                Authorization: `Bearer ${getCookie("token")}`,
            };

            const [permRes, roleRes] = await Promise.all([
                fetch(`${process.env.NEXT_PUBLIC_API_URL}/role-permission/get/permission`, { headers }),
                fetch(`${process.env.NEXT_PUBLIC_API_URL}/role-permission/${id}`, { headers })
            ]);

            if (!permRes.ok || !roleRes.ok) {
                throw new Error("Failed to fetch data");
            }

            const permData = await permRes.json();
            const roleData = await roleRes.json();

            setPermissions(permData);
            setRole(roleData);
            setForm({
                role_name: roleData?.name
            });

        } catch (error) {
            console.error("Fetch error:", error);
        }
    };

    useEffect(() => {
        fetchData();
    }, [id]);

    useEffect(() => {
        if (role) {
            const assignedIds = role.roles?.map(p => p.permission_id) || [];
            setSelectedPermissions(assignedIds);
        }
    }, [role]);

    const groupedPermissions = permissions.reduce((acc, permission) => {
        if (!acc[permission.section]) {
            acc[permission.section] = [];
        }
        acc[permission.section].push(permission);
        return acc;
    }, {});

    const handlePermissionChange = (id) => {
        if (selectedPermissions.includes(id)) {
            setSelectedPermissions(selectedPermissions.filter(p => p !== id));
        } else {
            setSelectedPermissions([...selectedPermissions, id]);
        }
    };

    const formatPermissionName = (name) => {
        return name
            .replaceAll("_", " ")
            .toLowerCase()
            .replace(/\b\w/g, (char) => char.toUpperCase());
    };

    const renderPermissionSections = () => {
        return Object.keys(groupedPermissions).map((section) => (
            <div key={section} className="card mb-3 shadow-sm">
                <div className="card-header bg-light fw-bold text-capitalize">
                    {section.replaceAll("_", " ")}
                </div>

                <div className="card-body row">
                    {groupedPermissions[section].map((permission) => (
                        <div key={permission.id} className="col-md-4 mb-2">
                            <div className="form-check">
                                <input
                                    className="form-check-input"
                                    type="checkbox"
                                    id={`permission-${permission.id}`}
                                    checked={selectedPermissions.includes(permission.id)}
                                    onChange={() => handlePermissionChange(permission.id)}
                                />
                                <label htmlFor={`permission-${permission.id}`} className="form-check-label">
                                    {formatPermissionName(permission.name)}
                                </label>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        ));
    };


    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);

        try {
            const payload = {
                ...form,
                permissions: selectedPermissions,
            };
            const res = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL}/role-permission/${id}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${getCookie("token")}`,
                    },
                    body: JSON.stringify(payload),
                }
            );

            const json = await res.json();
            if (!res.ok) throw new Error(json?.error || json?.message || "Failed");

            toast.success(json.message);
            router.replace("/admin/role_permission");
        } catch (err: any) {
            toast.error(err.message || err.error);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <PermissionGuard permission="edit_rule">
        <div className="card border-0 shadow-sm rounded-3 overflow-hidden mb-3">
            <div className="card-header bg-white d-flex justify-content-between">
                <div className="d-flex align-items-center">
                    <Plus className="me-2 text-primary" />
                    <div>
                        <h5 className="mb-0">Edit Role & Permission</h5>
                        <small className="text-muted">Update role & permission information</small>
                    </div>
                </div>
                <Link href="/admin/role_permission" className="btn btn-secondary">
                    <ArrowLeft size={16} /> Back
                </Link>
            </div>

            <div className="card-body p-4">
                <form onSubmit={handleSubmit}>
                    <div className="card bg-light border-0">

                        <div className="card-body p-4 row">


                            <div className="mb-3 col-md-6">
                                <label className="form-label">Role Name <span className="text-danger">*</span></label>
                                <input
                                    className="form-control"
                                    required
                                    placeholder="Enter role name"
                                    value={form.role_name}
                                    onChange={(e) =>
                                        setForm({ ...form, role_name: e.target.value })
                                    }
                                />
                            </div>

                            <div className="col-md-12">

                                <ul className="nav nav-tabs mb-3" id="employeeTab" role="tablist">
                                    <li className="nav-item">
                                        <button
                                            className="nav-link active"
                                            data-bs-toggle="tab"
                                            data-bs-target="#permissions"
                                            type="button"
                                        >
                                            Role & Permissions
                                        </button>
                                    </li>
                                </ul>
                                <div className="tab-content">
                                    <div className="tab-pane fade show active" id="permissions">
                                        {renderPermissionSections()}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="text-end mt-4">
                        <button className="btn btn-primary" disabled={submitting}>
                            {submitting ? "Saving..." : (
                                <>
                                    <Save size={16} className="me-1" /> Update
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
        </PermissionGuard>
    );
}
