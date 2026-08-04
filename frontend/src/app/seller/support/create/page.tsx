"use client";
import { useEffect, useState, useRef } from "react";
import { getCookie } from "cookies-next";
import { useRouter, useParams } from "next/navigation";
import { toast } from "react-toastify";
import Link from "next/link";

import {
    Edit,
    ArrowLeft,
    Save,
    Info,
    Search,
    CloudUpload,
    X
} from "lucide-react";

interface FormType {
    subject: string | null;
    description: string | null;
    priority: string | null;
    logoFiles: File | null;
    logoPreviews: string | null;
}

export default function AddAreaPage() {
    const router = useRouter();
    const [submitting, setSubmitting] = useState(false);
    const logoInputRef = useRef<HTMLInputElement>(null);
    const [form, setForm] = useState<FormType>({
        subject: "",
        priority: "",
        description: "",
        logoFiles: null as File | null,
        logoPreviews: "",
    });

    const handleChange = (
        e: React.ChangeEvent<
            HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
        >,
    ) => {
        const { name, value, files } = e.target as HTMLInputElement;

        if (files && files.length > 0) {
            const files = Array.from(e.target.files);
            const previews = files.map((file) => URL.createObjectURL(file));

            setForm((prev) => ({
                ...prev,
                logoFiles: files,
                logoPreviews: previews,
            }));
        } else {
            setForm({ ...form, [name]: value });
        }
    };

    const handleFileChange = (e) => {
        const files = Array.from(e.target.files);
        const previews = files.map((file) => URL.createObjectURL(file));

        setForm((prev) => ({
            ...prev,
            logoFiles: files,
            logoPreviews: previews,
        }));
    };

    // const handleDeleteFile = (field: "logo" | "icon") => {
    //     const previewField = field === "logo" ? "logoPreview" : "iconPreview";

    //     setForm((prevForm) => ({
    //         ...prevForm,
    //         [field]: null,
    //         [previewField]: null,
    //     }));

    //     const inputRef = logoInputRef;
    //     if (inputRef.current) inputRef.current.value = "";
    // };

    const handleDeleteFile = (index) => {
        setForm((prev) => {
            const removedPreview = prev.logoPreviews[index];
            if (removedPreview) URL.revokeObjectURL(removedPreview); // cleanup memory

            const newPreviews = prev.logoPreviews.filter((_, i) => i !== index);
            const newFiles = prev.logoFiles.filter((_, i) => i !== index);

            // recreate a new FileList for the input field
            const dataTransfer = new DataTransfer();
            newFiles.forEach((file) => dataTransfer.items.add(file));
            if (logoInputRef.current) logoInputRef.current.files = dataTransfer.files;

            return { ...prev, logoPreviews: newPreviews, logoFiles: newFiles };
        });
    };


    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);

        const formData = new FormData();
        Object.keys(form).forEach((key) => {
            const value = form[key as keyof FormType];
            if (value instanceof File) {
                formData.append(key, value);
            }
            else if (Array.isArray(value) && value.length && value[0] instanceof File) {
                value.forEach((file) => formData.append(key, file));
            }
            else if (!key.toLowerCase().includes("preview")) {
                formData.append(key, value ?? "");
            }
        });

        try {
            const res = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL}/tickets`,
                {
                    method: "POST",
                    body: formData,
                    headers: {
                        Authorization: `Bearer ${getCookie("token")}`,
                    },
                },
            );

            const data = await res.json();
            if (!res.ok) throw new Error(`${data.message}`);

            setSubmitting(false);
            if (logoInputRef.current) logoInputRef.current.value = "";

            toast.success(data.message);
            router.replace("/seller/support/pending");
        } catch (err: any) {
            toast.error(err.message || "Something went wrong");
            setSubmitting(false);
        }
    };


    return (
        <>
            <div className='card border-0 shadow-sm rounded-3 overflow-hidden mb-3'>
                <div
                    className='card-header bg-white py-3 d-flex align-items-center justify-content-between'
                    style={{ borderBottom: "1px solid #e9ecef" }}>
                    <div className='d-flex align-items-center'>
                        <div className='bg-warning bg-opacity-10 p-2 rounded-circle me-3'>
                            <Edit className='text-white' size={24} />
                        </div>
                        <div>
                            <h5 className='mb-0 fw-semibold'>New Support Ticket</h5>
                            <small className='text-muted'>add new ticket information</small>
                        </div>
                    </div>
                    <Link
                        href='/seller/support/pending'
                        className='btn btn-outline-primary rounded-pill px-4'>
                        <ArrowLeft size={16} className='me-1' />
                        Back to Support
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
                                                        Subject *
                                                    </label>
                                                    <input
                                                        type='text'
                                                        placeholder={`Enter Subject`}
                                                        name='subject'
                                                        className='form-control form-control-lgx'
                                                        value={form.subject ?? ""}
                                                        required
                                                        onChange={handleChange}
                                                    />
                                                </div>
                                                <div className='mb-4'>
                                                    {/* <label className='form-label fw-medium'>
                                                        Subject *
                                                    </label>
                                                    <input
                                                        type='text'
                                                        placeholder={`Enter Subject`}
                                                        name='subject'
                                                        className='form-control form-control-lgx'
                                                        value={form.subject ?? ""}
                                                        required
                                                        onChange={handleChange}
                                                    /> */}

                                                    <label className="form-label fw-medium">Priority *</label>
                                                    <select
                                                        className="form-select"
                                                        value={form.priority}
                                                        required
                                                        onChange={(e) =>
                                                            setForm((prev) => ({
                                                                ...prev,
                                                                priority: e.target.value,
                                                            }))
                                                        }
                                                    >
                                                        <option value="" disabled>Select Priority</option>
                                                        <option value="Low">Low</option>
                                                        <option value="Medium">Medium</option>
                                                        <option value="High">High</option>
                                                    </select>
                                                </div>

                                                <div className='mb-4'>
                                                    <label className='form-label fw-medium'>
                                                        Description *
                                                    </label>
                                                    <textarea
                                                        name='description'
                                                        rows={4}
                                                        className='form-control'
                                                        placeholder='Enter Description'
                                                        value={form.description ?? ""}
                                                        required
                                                        onChange={handleChange}></textarea>
                                                </div>
                                                <div className='mb-0'>
                                                    <label className='form-label fw-medium'>
                                                        Attachment
                                                    </label>
                                                    <div className='border-2 border-dashed border-light rounded p-3 text-center bg-white'>
                                                        {form.logoPreviews && form.logoPreviews.length > 0 ? (
                                                            <div className="d-flex flex-wrap justify-content-center gap-3">
                                                                {form.logoPreviews.map((preview, index) => (
                                                                    <div key={index} className="position-relative d-inline-block">
                                                                        <img
                                                                            src={preview}
                                                                            alt={`Preview ${index + 1}`}
                                                                            className="rounded-3 shadow-sm"
                                                                            style={{
                                                                                width: "100px",
                                                                                height: "100px",
                                                                                objectFit: "cover",
                                                                            }}
                                                                        />
                                                                        <button
                                                                            type="button"
                                                                            className="position-absolute"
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
                                                                            onClick={() => handleDeleteFile(index)}
                                                                        >
                                                                            <X size={16} />
                                                                        </button>
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        ) : (
                                                            <div className="py-4">
                                                                <CloudUpload className="text-muted mb-2" size={48} />
                                                                <div className="text-muted">Click to upload new attachments</div>
                                                            </div>
                                                        )}
                                                        <input
                                                            type='file'
                                                            name='logo'
                                                            className='form-control mt-3'
                                                            accept='image/*'
                                                            multiple
                                                            onChange={handleChange}
                                                            ref={logoInputRef}
                                                        />
                                                        {/* <small className='text-muted d-block mt-2'>
                                                            Minimum: 150x150 px
                                                        </small> */}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                </div>

                                <div className='d-flex justify-content-end gap-3 mt-4'>
                                    <Link
                                        href='/seller/support/pending'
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
        </>
    );
}
