"use client";
import { useEffect, useState, useCallback } from "react";
import { getCookie } from "cookies-next";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import Link from "next/link";
import SelectField from "@/components/SelectField";
import {
    Edit,
    ArrowLeft,
    Save,
    Info,
} from "lucide-react";
import PermissionGuard from "@/components/partials/PermissionGuard";

interface FormType {
    seller_id: number | null;
    package_id: number | null;
}
type Option = {
    label: string;
    value: number;
};

export default function AddPackagePage() {
    const router = useRouter();
    const [submitting, setSubmitting] = useState(false);
    const [, setLoading] = useState(true);
    const [sellers, setSellers] = useState<Option[]>([]);
    const [packages, setPackages] = useState<Option[]>([]);
    const [form, setForm] = useState<FormType>({
        seller_id: null,
        package_id: null,
    });

    const fetchData = useCallback(
        async (url: string, setter: (data: any[]) => void, errorMsg: string) => {
            try {
                const res = await fetch(url, {
                    headers: {
                        Authorization: `Bearer ${getCookie("token")}`,
                        "Content-Type": "application/json",
                    },
                });
                if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
                const json = await res.json();
                const options = json.map((item: any) => ({
                    value: item.id,
                    label: item.name || item.value || item.title,
                }));
                setter(options);
            } catch (err) {
                if (err instanceof Error) {
                    toast.error(`${errorMsg}: ${err.message}`);
                } else {
                    toast.error(`${errorMsg}: ${String(err)}`);
                }
            }
        },
        [],
    );

    useEffect(() => {
        const loadInitialData = async () => {
            setLoading(true);
            await Promise.all([
                fetchData(
                    `${process.env.NEXT_PUBLIC_API_URL}/packages/seller/assign`,
                    setSellers,
                    "Failed to load sellers",
                ),
                fetchData(
                    `${process.env.NEXT_PUBLIC_API_URL}/packages`,
                    setPackages,
                    "Failed to packages",
                ),
            ]);
            setLoading(false);
        };
        loadInitialData();
    }, [fetchData]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        const formData = new FormData();
        Object.keys(form).forEach((key) => {
            const typedKey = key as keyof FormType;
            formData.append(typedKey, (form[typedKey] as any) || "");
        });

        if (!form.seller_id || !form.package_id) {
            toast.error('Seller and Package fields are required');
            setSubmitting(false);
            return;
        }

        try {
            const res = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL}/packages/seller/assign`,
                {
                    method: "POST",
                    body: formData,
                    headers: {
                        Authorization: `Bearer ${getCookie("token")}`,
                    },
                },
            );

            if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
            const data = await res.json();

            setSubmitting(false);

            toast.success(data.message);
            router.replace("/admin/seller/package/assign");
        } catch {
            toast.error("Something went wrong");
            setSubmitting(false);
        }
    };


    return (
        <PermissionGuard permission="add_package">
            <div className='card border-0 shadow-sm rounded-3 overflow-hidden mb-3'>
                <div
                    className='card-header bg-white py-3 d-flex align-items-center justify-content-between'
                    style={{ borderBottom: "1px solid #e9ecef" }}>
                    <div className='d-flex align-items-center'>
                        <div className='bg-warning bg-opacity-10 p-2 rounded-circle me-3'>
                            <Edit className='text-white' size={24} />
                        </div>
                        <div>
                            <h5 className='mb-0 fw-semibold'>Assign Package</h5>
                            <small className='text-muted'>assign package to seller</small>
                        </div>
                    </div>
                    <Link
                        href='/admin/seller/package/assign'
                        className='btn btn-outline-secondary rounded-pill px-4'>
                        <ArrowLeft size={16} className='me-1' />
                        Back
                    </Link>
                </div>

                <div className='card-body p-4'>
                    <div className='row justify-content-center'>
                        <div className='col-lg-8'>
                            <form onSubmit={handleSubmit}>
                                <div className='row'>
                                    <div className='col-12'>
                                        <div className='card border-0 bg-light'>
                                            <div className='card-body p-4'>
                                                <h6 className='fw-semibold mb-3 text-primary'>
                                                    <Info size={16} className='me-2' />
                                                    Information
                                                </h6>

                                                <div className='mb-4'>
                                                    <SelectField
                                                        label='Seller'
                                                        name='seller_id'
                                                        options={sellers}
                                                        value={
                                                            sellers?.find(
                                                                (d: any) => d.value === form.seller_id,
                                                            ) || null
                                                        }
                                                        onChange={(selectedOption) =>
                                                            setForm((prev) => ({
                                                                ...prev,
                                                                seller_id: selectedOption
                                                                    ? Number(selectedOption.value)
                                                                    : null,
                                                            }))
                                                        }
                                                        placeholder='Nothing Selected'
                                                        isClearable
                                                        required
                                                        labelCol={12}
                                                        inputCol={12}
                                                    />
                                                </div>

                                                <div className='mb-4'>
                                                    <SelectField
                                                        label='Assign Package'
                                                        name='package_id'
                                                        options={packages}
                                                        value={
                                                            packages?.find(
                                                                (d: any) => d.value === form.package_id,
                                                            ) || null
                                                        }
                                                        onChange={(selectedOption) =>
                                                            setForm((prev) => ({
                                                                ...prev,
                                                                package_id: selectedOption
                                                                    ? Number(selectedOption.value)
                                                                    : null,
                                                            }))
                                                        }
                                                        placeholder='Nothing Selected'
                                                        isClearable
                                                        required
                                                        labelCol={12}
                                                        inputCol={12}
                                                    />
                                                </div>

                                            </div>
                                        </div>
                                    </div>


                                </div>

                                <div className='d-flex justify-content-end gap-3 mt-4'>
                                    <Link
                                        href='/admin/seller/package/assign'
                                        className='btn btn-outline-secondary px-4'>
                                        Cancel
                                    </Link>
                                    <button
                                        type='submit'
                                        className='btn btn-primary px-4'
                                        disabled={submitting}>
                                        {submitting ? (
                                            <>
                                                <span className='spinner-border spinner-border-sm me-2'></span>
                                                Saving...
                                            </>
                                        ) : (
                                            <>
                                                <Save size={16} className='me-2' />
                                                Save
                                            </>
                                        )}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </PermissionGuard>
    );
}
