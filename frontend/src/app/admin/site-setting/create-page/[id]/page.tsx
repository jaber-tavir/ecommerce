"use client";
import { useEffect, useState, useRef } from "react";
import { getCookie } from "cookies-next";
import { useRouter, useParams } from "next/navigation";
import { toast } from "react-toastify";
import Link from "next/link";
import TextEditor from "@/components/TextEditor";
import {
    Edit,
    ArrowLeft,
    Save,
    Info,
    Search,
    Flag,
    CloudUpload,
    X,
} from "lucide-react";
import PermissionGuard from "@/components/partials/PermissionGuard";

interface FormType {
    title: string | null;
    link: string | null;
    content: string | null;
    meta_title: string | null;
    meta_description: string | null;
    logo: File | null;
    logoPreview: string | null;
    meta_keyword: string | null;
}
export default function Home() {
    const router = useRouter();
    const params = useParams();
    const { id } = params;
    const [submitting, setSubmitting] = useState(false);
    const [activeTab, setActiveTab] = useState<"english" | "bangla">("english");
    const [translationData, setTranslationData] = useState<any>({
        english: {},
        bangla: {},
    });

    useEffect(() => {
        if (!translationData) return;
        setForm({
            title:
                activeTab === "english"
                    ? translationData.english.title
                    : translationData.bangla.title,
            content:
                activeTab === "english"
                    ? translationData.english.content
                    : translationData.bangla.content,
            logo: null,
            logoPreview: translationData.logoPreview,
            link: translationData.link,
            meta_title: translationData.meta_title,
            meta_keyword: translationData.meta_keyword,
            meta_description: translationData.meta_description,
        });
    }, [activeTab, translationData]);

    useEffect(() => {
        if (!id) return;
        const fetchData = async () => {
            try {
                const res = await fetch(
                    `${process.env.NEXT_PUBLIC_API_URL}/pages/${id}`,
                    {
                        headers: {
                            Authorization: `Bearer ${getCookie("token")}`,
                        },
                    },
                );
                if (!res.ok) throw new Error("Failed to fetch");
                const data = await res.json();
                const mappedTranslations: any = {};
                (data.translations || []).forEach((t: any) => {
                    mappedTranslations[t.lang] = {
                        title: t.title ?? "",
                        content: t.content ?? "",
                    };
                });

                setTranslationData({
                    english: mappedTranslations.en || {
                        title: data.title ?? "",
                        content: data.content ?? "",
                    },
                    bangla: mappedTranslations.bn || {
                        title: data.title ?? "",
                        content: data.content ?? "",
                    },
                    logoPreview: data.meta_image
                        ? `${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${data.meta_image}`
                        : "",

                    link: `${window.location.origin}/${data.slug}`,
                    meta_title: data.meta_title,
                    meta_keyword: data.meta_keyword,
                    meta_description: data.meta_description,
                });

                setForm({
                    title: mappedTranslations.en?.title ?? data.title ?? "",
                    content: mappedTranslations.en?.content ?? data.content ?? "",
                    logo: null,
                    logoPreview: data.meta_image
                        ? `${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${data.meta_image}`
                        : "",
                    link: data.slug,
                    meta_title: data.meta_title,
                    meta_keyword: data.meta_keyword,
                    meta_description: data.meta_description,
                });
            } catch (err) {
                console.error("Error fetching brand:", err);
            }
        };
        fetchData();
    }, [id]);

    const logoInputRef = useRef<HTMLInputElement>(null);
    const [form, setForm] = useState<FormType>({
        title: "",
        link: "",
        content: "",
        meta_title: "",
        meta_description: "",
        logo: null as File | null,
        logoPreview: "",
        meta_keyword: "",
    });

    const handleDeleteFile = (field: "logo" | "icon") => {
        const previewField = field === "logo" ? "logoPreview" : "iconPreview";

        setForm((prevForm) => ({
            ...prevForm,
            [field]: null,
            [previewField]: null,
        }));

        const inputRef = logoInputRef;
        if (inputRef.current) inputRef.current.value = "";
    };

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

    const handleEdit = async (e: React.FormEvent) => {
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

        formData.append("lang", activeTab === "english" ? "en" : "bn");
        if (!form.logo && form.logoPreview) {
            formData.append("logoPreview", form.logoPreview);
        }

        try {
            const res = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL}/pages/${id}`,
                {
                    method: "PUT",
                    body: formData,
                    headers: {
                        Authorization: `Bearer ${getCookie("token")}`,
                    },
                },
            );

            const data = await res.json();
            if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);

            setSubmitting(false);
            if (logoInputRef.current) logoInputRef.current.value = "";

            toast.success(data.message);
            router.replace("/admin/site-setting/create-page");
        } catch (err) {
            console.error(err);
            toast.error("Something went wrong");
            setSubmitting(false);
        }
    };

    return (
        <PermissionGuard permission="edit_page">
            <>
            <div className='card border-0 shadow-sm rounded-3 overflow-hidden mb-3'>
                <div
                    className='card-header bg-white py-3 d-flex align-items-center justify-content-between'
                    style={{ borderBottom: "1px solid #e9ecef" }}>
                    <div className='d-flex align-items-center'>
                        <div className='bg-warning bg-opacity-10 p-2 rounded-circle me-3'>
                            <Edit className='text-warning' size={24} />
                        </div>
                        <div>
                            <h5 className='mb-0 fw-semibold'>Edit Page</h5>
                            <small className='text-muted'>Update page information</small>
                        </div>
                    </div>
                    <Link
                        href='/admin/brand'
                        className='btn btn-outline-secondary rounded-pill px-4'>
                        <ArrowLeft size={16} className='me-1' />
                        Back to Brands
                    </Link>
                </div>

                <div className='card-body p-4'>
                    <div className='row justify-content-center'>
                        <div className='col-lg-8'>
                            <div className='card border-0 bg-light mb-4'>
                                <div className='card-body p-0'>
                                    <div className='d-flex rounded-3 overflow-hidden'>
                                        <button
                                            className={`flex-fill btn border-0 py-3 rounded-0 fw-medium ${activeTab === "english"
                                                ? "btn-primary text-white"
                                                : "btn-light text-muted"
                                                }`}
                                            onClick={() => setActiveTab("english")}>
                                            <Flag size={16} className='me-2' />
                                            English
                                        </button>
                                        <button
                                            className={`flex-fill btn border-0 py-3 rounded-0 fw-medium ${activeTab === "bangla"
                                                ? "btn-primary text-white"
                                                : "btn-light text-muted"
                                                }`}
                                            onClick={() => setActiveTab("bangla")}>
                                            <Flag size={16} className='me-2' />
                                            বাংলা
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <form className='form-horizontal' onSubmit={handleEdit}>
                                <div className='row'>
                                    <div className='col-12'>
                                        <div className='card border-0 bg-light'>
                                            <div className='card-body p-4'>
                                                <h6 className='fw-semibold mb-3 text-primary'>
                                                    <Info size={16} className='me-2' />
                                                    Basic Information (
                                                    {activeTab === "english" ? "English" : "বাংলা"})
                                                </h6>

                                                <div className='mb-4'>
                                                    <label className='form-label fw-medium'>
                                                        Title *
                                                    </label>
                                                    <input
                                                        type='text'
                                                        placeholder={`Enter Title`}
                                                        name='title'
                                                        className='form-control form-control-lgx'
                                                        value={form.title ?? ""}
                                                        required
                                                        onChange={handleChange}
                                                    />
                                                </div>
                                                <div className='mb-4'>
                                                    <label className='form-label fw-medium'>
                                                        Slug *
                                                    </label>
                                                    <input
                                                        type='text'
                                                        placeholder={`Enter Link`}
                                                        name='link'
                                                        className='form-control form-control-lgx'
                                                        value={form.link ?? ""}
                                                        readOnly
                                                        onChange={handleChange}
                                                    />
                                                </div>
                                                <div className='mb-4'>
                                                    <label className='form-label fw-medium'>
                                                        Content *
                                                    </label>
                                                    <TextEditor
                                                        content={form.content || ""}
                                                        onUpdate={(value) =>
                                                            setForm((prev) => ({ ...prev, content: value }))
                                                        }
                                                        placeholder='Write your content...'
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className='col-12 mt-4'>
                                        <div className='card border-0 bg-light'>
                                            <div className='card-body p-4'>
                                                <h6 className='fw-semibold mb-3 text-primary'>
                                                    <Search size={16} className='me-2' />
                                                    SEO Information
                                                </h6>

                                                <div className='mb-4'>
                                                    <label className='form-label fw-medium'>
                                                        Meta Title
                                                    </label>
                                                    <input
                                                        type='text'
                                                        className='form-control'
                                                        name='meta_title'
                                                        placeholder='Enter meta title for SEO'
                                                        value={form.meta_title ?? ""}
                                                        onChange={handleChange}
                                                    />
                                                </div>
                                                <div className='mb-4'>
                                                    <label className='form-label fw-medium'>
                                                        Meta Keywords
                                                    </label>
                                                    <input
                                                        type='text'
                                                        className='form-control'
                                                        name='meta_keyword'
                                                        placeholder='keyword, keyword'
                                                        value={form.meta_keyword ?? ""}
                                                        onChange={handleChange}
                                                    />
                                                </div>

                                                <div className='mb-0'>
                                                    <label className='form-label fw-medium'>
                                                        Meta Description
                                                    </label>
                                                    <textarea
                                                        name='meta_description'
                                                        rows={4}
                                                        className='form-control'
                                                        placeholder='Enter meta description for SEO'
                                                        value={form.meta_description ?? ""}
                                                        onChange={handleChange}></textarea>
                                                </div>
                                                <div className='mb-0'>
                                                    <label className='form-label fw-medium'>
                                                        Meta Image
                                                    </label>
                                                    <div className='border-2 border-dashed border-light rounded p-3 text-center bg-white'>
                                                        {form.logoPreview ? (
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
                                                                <div className='text-muted'>
                                                                    Click to upload new logo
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
                                        href='/admin/site-setting/create-page'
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
                                                Updating...
                                            </>
                                        ) : (
                                            <>
                                                <Save size={16} className='me-2' />
                                                Update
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
        </PermissionGuard>
    );
}
