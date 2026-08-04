"use client";
import { useState, useRef } from "react";
import { getCookie } from "cookies-next";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import Link from "next/link";
import {
    Edit,
    ArrowLeft,
    Save,
    Info,
} from "lucide-react";
import ImageUploader from "@/components/ImageUploader";
import PermissionGuard from "@/components/partials/PermissionGuard";

interface FormType {
    name: string | null;
    amount: number | null;
    commission: number | null;
    product_upload_limit: number | null;
    duration: number | null;
    logo: File | null;
    logoPreview: string | null;
}

export default function AddPackagePage() {
    const router = useRouter();
    const [submitting, setSubmitting] = useState(false);
    const logoInputRef = useRef<HTMLInputElement>(null);
    const [form, setForm] = useState<FormType>({
        name: null,
        logo: null as File | null,
        logoPreview: "",
        amount: 0,
        commission: 0,
        product_upload_limit: 0,
        duration: 0,
    });

    const handleChange = (
        e: React.ChangeEvent<
            HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
        >,
    ) => {
        const { name, value, files } = e.target as HTMLInputElement;

        if (files && files.length > 0) {
            const file = files[0];
            let previewName = "";
            if (name === "logo") previewName = "logoPreview";
            setForm({
                ...form,
                [name]: file,
                [previewName]: URL.createObjectURL(file),
            });
        } else {
            setForm({ ...form, [name]: value });
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);

        const formData = new FormData();

        Object.keys(form).forEach((key) => {
            const typedKey = key as keyof FormType;
            if (form[typedKey] instanceof File) {
                formData.append(typedKey, form[typedKey] as File);
            } else if (!typedKey.endsWith("Preview")) {
                formData.append(typedKey, (form[typedKey] as string | null) || "");
            }
        });

        if (!form.logo && form.logoPreview) {
            formData.append("logoPreview", form.logoPreview);
        }

        try {
            const res = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL}/packages/seller`,
                {
                    method: "POST",
                    body: formData,
                    headers: {
                        Authorization: `Bearer ${getCookie("token")}`,
                    },
                },
            );

            if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
            await res.json();

            setSubmitting(false);
            if (logoInputRef.current) logoInputRef.current.value = "";

            toast.success("Package created successfully");
            router.replace("/admin/seller/package");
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
                            <h5 className='mb-0 fw-semibold'>New Seller Package</h5>
                            <small className='text-muted'>add package information</small>
                        </div>
                    </div>
                    <Link
                        href='/admin/seller/package'
                        className='btn btn-outline-secondary rounded-pill px-4'>
                        <ArrowLeft size={16} className='me-1' />
                        Back to Seller Package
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
                                                    Basic Information
                                                </h6>

                                                <div className='mb-4'>
                                                    <label className='form-label fw-medium'>
                                                        Package Name *
                                                    </label>
                                                    <input
                                                        type='text'
                                                        placeholder={`Enter name`}
                                                        name='name'
                                                        className='form-control form-control-lg'
                                                        value={form.name ?? ""}
                                                        required
                                                        onChange={handleChange}
                                                    />
                                                </div>

                                                <div className='mb-4'>
                                                    <label className='form-label fw-medium'>
                                                        Package Image
                                                    </label>
                                                    <div className='border-2 border-dashed border-light rounded p-3 text-center bg-white'>
                                                        {/* {form.logoPreview ? (
                                                            <div className='position-relative d-inline-block'>
                                                                <img
                                                                    src={form.logoPreview}
                                                                    alt='Preview'
                                                                    className='rounded-3 shadow-sm'
                                                                    style={{
                                                                        width: "150px",
                                                                        height: "150px",
                                                                        objectFit: "cover",
                                                                    }}
                                                                />
                                                                <button
                                                                    type='button'
                                                                    className=' position-absolute'
                                                                    style={{
                                                                        top: "-10px",
                                                                        right: "-10px",
                                                                        borderRadius: "50%",
                                                                        width: "24px",
                                                                        height: "24px",
                                                                        display: "flex",
                                                                        alignItems: "center",
                                                                        justifyContent: "center",
                                                                        backgroundColor: "#dc3545",
                                                                        border: "none",
                                                                        color: "#fff",
                                                                        cursor: "pointer",
                                                                    }}
                                                                    onClick={() => handleDeleteFile("logo")}>
                                                                    <X size={16} />
                                                                </button>
                                                            </div>
                                                        ) : (
                                                            <div className='py-4'>
                                                                <CloudUpload
                                                                    className='text-muted mb-2'
                                                                    size={48}
                                                                />
                                                                <div className='text-muted mt-2'>
                                                                    Click to upload new image
                                                                </div>
                                                            </div>
                                                        )}
                                                        <input
                                                            type='file'
                                                            name='logo'
                                                            className='form-control mt-3'
                                                            accept=".jpg,.jpeg,image/jpeg" 
                                                            onChange={handleChange}
                                                            ref={logoInputRef}
                                                        />
                                                        <small className='text-muted d-block mt-2'>
                                                            Recommended: 300x300 px (JPG) 
                                                        </small> */}
                                                        <ImageUploader

                                                            multiple={false}
                                                            aspect={1}
                                                            initialFiles={form.logo ? [{ file: form.logo, preview: form.logoPreview! }] : []}
                                                            onChange={(file) => {
                                                                setForm((prev) => ({
                                                                    ...prev,
                                                                    logo: file as File | null, // File[], // File[] for multiple
                                                                    logoPreview: file ? URL.createObjectURL(file as File) : null,
                                                                }));
                                                            }}
                                                        />
                                                    </div>
                                                </div>

                                                <div className='mb-4'>
                                                    <label className='form-label fw-medium'>
                                                        Amount *
                                                    </label>
                                                    <input
                                                        type='text'
                                                        placeholder={`Enter amount`}
                                                        name='amount'
                                                        className='form-control form-control-lg'
                                                        value={form.amount?.toString() ?? ''}
                                                        required
                                                        onChange={handleChange}
                                                    />
                                                </div>
                                                <div className='mb-4'>
                                                    <label className='form-label fw-medium'>
                                                        Commission *
                                                    </label>
                                                    <input
                                                        type='text'
                                                        placeholder={`Enter commission`}
                                                        name='commission'
                                                        className='form-control form-control-lg'
                                                        value={form.commission?.toString() ?? ''}
                                                        required
                                                        onChange={handleChange}
                                                    />
                                                </div>
                                                <div className='mb-4'>
                                                    <label className='form-label fw-medium'>
                                                        Product Upload Limit *
                                                    </label>
                                                    <input
                                                        type='text'
                                                        placeholder={`Enter product upload limit`}
                                                        name='product_upload_limit'
                                                        className='form-control form-control-lg'
                                                        value={form.product_upload_limit?.toString() ?? ''}
                                                        required
                                                        onChange={handleChange}
                                                    />
                                                </div>
                                                <div className='mb-4'>
                                                    <label className='form-label fw-medium'>
                                                        Duration <small>(in days)</small> *
                                                    </label>
                                                    <input
                                                        type='text'
                                                        placeholder={`Enter duration`}
                                                        name='duration'
                                                        className='form-control form-control-lg'
                                                        value={form.duration?.toString() ?? ''}
                                                        required
                                                        onChange={handleChange}
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    </div>


                                </div>

                                <div className='d-flex justify-content-end gap-3 mt-4'>
                                    <Link
                                        href='/admin/seller/package'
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
