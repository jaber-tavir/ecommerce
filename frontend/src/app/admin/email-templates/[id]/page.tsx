"use client";
import { useEffect, useState, useRef } from "react";
import { getCookie } from "cookies-next";
import { useRouter, useParams } from "next/navigation";
import { toast } from "react-toastify";
import TextEditor from "@/components/TextEditor";
import {
    Edit,
    ArrowLeft,
    Save,
    Info,
} from "lucide-react";

interface FormType {
    type: string | null;
    subject: string | null;
    content: string | null;
}

export default function AddAreaPage() {
    const router = useRouter();
    const { id } = useParams();
    const [submitting, setSubmitting] = useState(false);
    const [loading, setLoading] = useState(false);
    const logoInputRef = useRef<HTMLInputElement>(null);
    const [form, setForm] = useState<FormType>({
        type: "",
        subject: "",
        content: "",
    });

    useEffect(() => {
        if (!id) return;
        const fetchData = async () => {
            setLoading(true);
            try {
                const res = await fetch(
                    `${process.env.NEXT_PUBLIC_API_URL}/email/templates/${id}`,
                    {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json",
                            Authorization: `Bearer ${getCookie("token")}`,
                        },
                    },
                );
                if (!res.ok) throw new Error("Failed to fetch");
                const data = await res.json();
                setForm({
                    type: data.email_type,
                    subject: data.subject,
                    content: data.default_text,
                });

            } catch (err) {
                console.error("Error fetching brand:", err);
                setLoading(false);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [id]);

    const handleChange = (
        e: React.ChangeEvent<
            HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
        >,
    ) => {
        const { name, value, files } = e.target as HTMLInputElement;
        setForm({ ...form, [name]: value });
    };



    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);

        const formData = new FormData();
        Object.keys(form).forEach((key) => {
            const typedKey = key as keyof FormType;
            formData.append(typedKey, (form[typedKey] as string | null) || "");
        });

        try {
            const res = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL}/email/templates/${id}`,
                {
                    method: "PUT",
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
            router.back();
        } catch (err: any) {
            console.log(err)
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
                            <h5 className='mb-0 fw-semibold'>Edit Template</h5>
                            <small className='text-muted'>update email template information</small>
                        </div>
                    </div>
                    <button
                        onClick={() => router.back()}
                        className='btn btn-outline-primary rounded-pill px-4'>
                        <ArrowLeft size={16} className='me-1' />
                        Back
                    </button>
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
                                                        Email Type *
                                                    </label>
                                                    <input
                                                        type='text'
                                                        placeholder={`Enter Title`}
                                                        name='title'
                                                        className='form-control form-control-lgx'
                                                        value={form.type ?? ""}
                                                        readOnly
                                                        onChange={handleChange}
                                                    />
                                                </div>
                                                <div className='mb-4'>
                                                    <label className='form-label fw-medium'>
                                                        Subject *
                                                    </label>
                                                    <input
                                                        type='text'
                                                        placeholder={`Enter Link`}
                                                        name='link'
                                                        className='form-control form-control-lgx'
                                                        value={form.subject ?? ""}
                                                        required
                                                        onChange={handleChange}
                                                    />
                                                </div>
                                                <div className='mb-4'>
                                                    <label className='form-label fw-medium'>
                                                        Default Text *
                                                    </label>
                                                    <TextEditor
                                                        content={form.content || ""}
                                                        onUpdate={(value) =>
                                                            setForm((prev) => ({ ...prev, content: value }))
                                                        }
                                                        placeholder='Write your content...'
                                                    />
                                                    <br />
                                                    <small className="form-text text-danger">N.B : Do Not Change The Variables Like [[ ____ ]]</small>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className='d-flex justify-content-end gap-3 mt-4'>
                                    <button
                                        type="button"
                                        onClick={() => router.back()}
                                        className='btn btn-outline-secondary px-4'>
                                        Cancel
                                    </button>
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
