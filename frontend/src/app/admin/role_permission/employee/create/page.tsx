"use client";
import { useEffect, useState } from "react";
import { getCookie } from "cookies-next";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import Link from "next/link";
import Select from "react-select";
import { Plus, ArrowLeft, Save, Info } from "lucide-react";
import PermissionGuard from "@/components/partials/PermissionGuard";

interface OptionType {
    value: string;
    label: string;
}

export default function CreateEmployeePage() {
    const router = useRouter();
    const [submitting, setSubmitting] = useState(false);

    /* ---------- Location data ---------- */
    const [roles, setRoles] = useState<OptionType[]>([]);

    /* ---------- Form ---------- */
    const [form, setForm] = useState({
        first_name: "",
        last_name: "",
        email: "",
        phone: "",
        role_id: "",
        address: "",
        password: "",
    });


    const fetchData = async () => {
        const res = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/auth/roles`,
            {
                method: "GET",
                headers: { "Content-Type": "application/json" }
            }
        );
        const json = await res.json();
        return json.map((d: any) => ({
            value: d.id,
            label: d.name,
        }));
    };


    useEffect(() => {
        fetchData().then(setRoles);
    }, []);


    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);

        try {
            const res = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL}/users/employee/store`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${getCookie("token")}`,
                    },
                    body: JSON.stringify(form),
                }
            );

            const json = await res.json();
            if (!res.ok) throw new Error(json?.error || "Failed");

            toast.success(json.message);
            router.replace("/admin/role_permission/employee");
        } catch (err: any) {
            toast.error(err.message);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <PermissionGuard permission="add_rule">
        <div className="card border-0 shadow-sm rounded-3 overflow-hidden mb-3">
            <div className="card-header bg-white d-flex justify-content-between">
                <div className="d-flex align-items-center">
                    <Plus className="me-2 text-primary" />
                    <div>
                        <h5 className="mb-0">Create Employee</h5>
                        <small className="text-muted">Add employee information</small>
                    </div>
                </div>
                <Link href="/admin/role_permission/employee" className="btn btn-secondary">
                    <ArrowLeft size={16} /> Back
                </Link>
            </div>

            <div className="card-body p-4">
                <form onSubmit={handleSubmit}>
                    <div className="card bg-light border-0">

                        <div className="card-body p-4 row">


                            <div className="mb-3 col-md-4">
                                <label className="form-label">Employee First Name <span className="text-danger">*</span></label>
                                <input
                                    className="form-control"
                                    required
                                    placeholder="Enter first name"
                                    value={form.first_name}
                                    onChange={(e) =>
                                        setForm({ ...form, first_name: e.target.value })
                                    }
                                />
                            </div>


                            <div className="mb-3 col-md-4">
                                <label className="form-label">Employee Last Name <span className="text-danger">*</span></label>
                                <input
                                    className="form-control"
                                    required
                                    placeholder="Enter last name"
                                    value={form.last_name}
                                    onChange={(e) =>
                                        setForm({ ...form, last_name: e.target.value })
                                    }
                                />
                            </div>

                            <div className="mb-3 col-md-4">
                                <label className="form-label">Email <span className="text-danger">*</span></label>
                                <input
                                    className="form-control"
                                    required
                                    placeholder="example@email.com"   // <-- placeholder
                                    value={form.email}
                                    onChange={(e) =>
                                        setForm({ ...form, email: e.target.value })
                                    }
                                />
                            </div>

                            {/* Phone */}
                            <div className="mb-3 col-md-4">
                                <label className="form-label">Phone <span className="text-danger">*</span></label>
                                <input
                                    className="form-control"
                                    required
                                    placeholder="+XXX 1234 567890"   // <-- placeholder
                                    value={form.phone}
                                    onChange={(e) =>
                                        setForm({ ...form, phone: e.target.value })
                                    }
                                />
                            </div>

                            <div className="mb-3 col-md-4">
                                <label className="form-label">Password <span className="text-danger">*</span></label>
                                <input
                                    type="password"
                                    required
                                    className="form-control"
                                    value={form.password}
                                    placeholder="Enter your password"
                                    onChange={(e) =>
                                        setForm({ ...form, password: e.target.value })
                                    }
                                />
                            </div>



                            <div className="col-md-4">
                                <label className="form-label">Address<span className="text-danger">*</span></label>
                                <input type="text"
                                    name="address"
                                    required
                                    value={form.address}
                                    onChange={(e) =>
                                        setForm({ ...form, address: e.target.value })
                                    }
                                    placeholder="Address"
                                    className={`form-control`}
                                />
                            </div>

                            <div className="mb-3 col-md-4">
                                <label className="form-label">Role <span className="text-danger">*</span></label>
                                <Select
                                    options={roles}
                                    isClearable
                                    required
                                    value={roles.find(c => c.value === form.role_id) || null}
                                    onChange={async (selected) => {
                                        setForm({
                                            ...form,
                                            role_id: selected?.value || "",
                                        });
                                    }}
                                />
                            </div>
                        </div>
                    </div>

                    <div className="text-end mt-4">
                        <button className="btn btn-primary" disabled={submitting}>
                            {submitting ? "Saving..." : (
                                <>
                                    <Save size={16} className="me-1" /> Create Employee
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
