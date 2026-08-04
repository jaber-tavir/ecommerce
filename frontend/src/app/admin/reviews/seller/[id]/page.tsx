"use client";
import { useState, useRef, useEffect } from "react";

import { getCookie } from "cookies-next";
import { useRouter, useParams } from "next/navigation";
import { toast } from 'react-toastify';
import Select from "react-select";
import DateRangePicker from "@/components/DateRangePicker";
import { StarIcon } from "lucide-react";
import InputField from "@/components/InputField";
import SelectField from "@/components/SelectField";

interface FormType {
    seller_id: "";
    custom_reviewer_name: string | null;
    comment: string | null;
    rating: string | null;
    range_date?: string;
    type: string;
    custom_reviewer_image: File | null;
    customReviewerImagePreview?: string | null;
    photos?: File | null;
    photosPreview?: string | null;
    created_at_is_custom: number
}

export default function Home() {
    const router = useRouter();
    const params = useParams();
    const { id } = params;

    const bannerInputRef = useRef<HTMLInputElement>(null);
    const [submitting, setSubmitting] = useState(false);
    const [useSystemDate, setUseSystemDate] = useState(true);
    const [sellers, setSellers] = useState<any[]>([]);
    const [form, setForm] = useState<FormType>({
        seller_id: "",
        custom_reviewer_name: "",
        comment: "",
        rating: "",
        range_date: "",
        type: "fake",
        custom_reviewer_image: null as File | null,
        customReviewerImagePreview: "",
        photos: null as File | null,
        photosPreview: "",
        created_at_is_custom: 1
    });


    const handleDeleteFile = (field: "photos" | "custom_reviewer_image") => {
        const previewField = field === "photos" ? "photosPreview" : "customReviewerImagePreview";

        setForm(prevForm => ({
            ...prevForm,
            [field]: null,
            [previewField]: null
        }));

        // reset the actual input field
        const inputRef = bannerInputRef;
        if (inputRef.current) inputRef.current.value = "";
    };


    useEffect(() => {
        if (!id) return;
        const fetchData = async () => {
            try {
                const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/reviews/${id}`, {
                    headers: {
                        Authorization: `Bearer ${getCookie("token")}`,
                    },
                });
                if (!res.ok) throw new Error("Failed to fetch");
                const data = await res.json();
                setForm({
                    seller_id: data.seller_id,
                    custom_reviewer_name: data.custom_reviewer_name,
                    comment: data.comment,
                    rating: data.rating,
                    type: data.type,
                    range_date: data.created_at
                        ? { startDate: new Date(data.created_at), endDate: new Date(data.created_at), key: "selection" }
                        : null,
                    custom_reviewer_image: null as File | null,
                    customReviewerImagePreview: data.photos ? `${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${data.custom_reviewer_image}` : "",
                    photos: null as File | null,
                    photosPreview: data.photos ? `${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${data.photos}` : "",
                });

            } catch (err) {
                toast.error('Something went wrong!');
            }
        };
        fetchData();
    }, [id]);


    const handleChange = (
        e: React.ChangeEvent<
            HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
        >
    ) => {
        const { name, value, files } = e.target as HTMLInputElement;

        if (files && files.length > 0) {
            const file = files[0];
            let previewName = "";
            if (name === "photos") previewName = "photosPreview";
            if (name === "custom_reviewer_image") previewName = "customReviewerImagePreview";
            if (name === "custom_reviewer_image") previewName = "customReviewerImagePreview";
            setForm({ ...form, [name]: file, [previewName]: URL.createObjectURL(file) });
        } else {
            setForm({ ...form, [name]: value });
        }
    };


    useEffect(() => {
        const fetchSellers = async () => {
            try {
                const res = await fetch(
                    `${process.env.NEXT_PUBLIC_API_URL}/users/find/seller`,
                    {
                        method: "POST",
                        headers: {
                            Authorization: `Bearer ${getCookie("token")}`,
                            "Content-Type": "application/json",
                        }
                    }
                );

                if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);

                const json = await res.json();

                const options = json.map((p: any) => ({
                    value: p.id,
                    label: p.name,
                }));

                setSellers(options);

            } catch (err) {
                toast.error('Something went wrong!');
            }
        };
        fetchSellers();
    }, []);

    const handleEdit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!form.custom_reviewer_name) {
            toast.error("Custom Reviewer Name field is required.");
            return;
        }
        if (!form.seller_id) {
            toast.error("Seller field is required.");
            return;
        }
        if (!form.comment) {
            toast.error("Comment field is required.");
            return;
        }
        if (!form.rating) {
            toast.error("Rating field is required.");
            return;
        }
        setSubmitting(true);
        const formData = new FormData();
        if (form.range_date) {
            formData.append("custom_date", form?.range_date?.startDate || null);

        }

        // return

        Object.keys(form).forEach((key) => {
            const typedKey = key as keyof FormType;
            if (form[typedKey] instanceof File) {
                formData.append(typedKey, form[typedKey] as File);
            } else if (!typedKey.endsWith("Preview")) {
                formData.append(typedKey, form[typedKey] as string | null || "");
            }
        });

        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/reviews/${id}`, {
                method: "PUT",
                body: formData,
                headers: {
                    Authorization: `Bearer ${getCookie('token')}`, // ✅ add token here
                },
            });

            // Check for HTTP 200–299 status
            if (!res.ok) {
                // res.ok is true for 200–299
                throw new Error(`HTTP error! status: ${res.status}`);
            }

            const data = await res.json();
            if (res.status === 200 || res.status === 201) {
                setSubmitting(false);
                toast.success('Review created successfully!');

                router.push("/admin/reviews/seller");
            }
        } catch (err) {
            toast.error('Something went wrong!');
        }
    };



    return (
        <>
            <div className="row">
                <div className="col-lg-8 mx-auto">
                    <div className="card">
                        <div className="card-header">
                            <h5 className="mb-0 h6">Edit Custom Review</h5>
                        </div>
                        <div className="card-body">
                            <form className="form-horizontal" onSubmit={handleEdit}>
                                {/* Name */}

                                <InputField
                                    label='Custom Reviewer Name'
                                    name='custom_reviewer_name'
                                    value={form.custom_reviewer_name}
                                    onChange={handleChange}
                                    required
                                    labelCol={3}
                                    inputCol={9}
                                />

                                {/* Banner */}
                                <div className="form-group row">
                                    <label className="col-md-3 col-form-label">Custom Reviewer Image</label>
                                    <div className="col-md-9">
                                        <input
                                            type="file"
                                            name="custom_reviewer_image"
                                            className="form-control"
                                            accept="image/*"
                                            onChange={handleChange}
                                            ref={bannerInputRef}
                                        />
                                        <small className="text-muted">Minimum: 150x150 px</small>
                                        {form.customReviewerImagePreview && (
                                            <div>
                                                <img
                                                    width={100}
                                                    height={100}
                                                    src={form.customReviewerImagePreview}
                                                    alt="Custom Reviewer Image Preview"
                                                    className="mt-2 w-32 h-32 object-cover rounded"
                                                />
                                                <button
                                                    type="button"
                                                    className="btn btn-sm btn-danger position-absolute translate-middle p-0"
                                                    style={{ width: '20px', height: '20px', lineHeight: '18px', borderRadius: '50%', top: "82px", left: "103px" }}
                                                    onClick={() => handleDeleteFile("custom_reviewer_image")}

                                                >
                                                    &times;
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Meta Title */}



                                <SelectField
                                    label='Seller'
                                    name='seller_id'
                                    options={sellers}
                                    value={
                                        sellers.find(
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

                                    labelCol={3}
                                    inputCol={9}
                                    required
                                />


                                <div className="form-group mb-3 row">
                                    <label className="col-md-3 col-form-label">
                                        Rating <span className="text-danger">*</span>
                                    </label>
                                    <div className="col-md-9 flex space-x-1">
                                        {[1, 2, 3, 4, 5].map((star) => (
                                            <StarIcon
                                                key={star}
                                                size={20}
                                                onClick={() =>
                                                    setForm((prev) => ({
                                                        ...prev,
                                                        rating: star,
                                                    }))
                                                }
                                                style={{ cursor: "pointer" }}
                                                color={star <= form.rating ? "#FFA500" : "#ddd"}
                                            />
                                        ))}
                                    </div>
                                </div>

                                {/* Meta Description */}
                                <DateRangePicker
                                    label="Date"
                                    value={form.range_date}
                                    onChange={(range) =>
                                        setForm((prev) => ({
                                            ...prev,
                                            range_date: range,
                                        }))
                                    }
                                    labelCol={3}
                                    inputCol={9}
                                    mode="single"
                                    required
                                />


                                <div className="form-group row">
                                    <label className="col-md-3 col-form-label">
                                        Comment
                                    </label>
                                    <div className="col-md-9">
                                        <textarea
                                            name="comment"
                                            rows={5}
                                            value={form.comment}
                                            className="form-control"
                                            onChange={handleChange}
                                        ></textarea>
                                    </div>
                                </div>

                                <div className="form-group row">
                                    <label className="col-md-3 col-form-label">Review Images</label>
                                    <div className="col-md-9">
                                        <input
                                            type="file"
                                            name="photos"
                                            className="form-control"
                                            accept="image/*"
                                            onChange={handleChange}
                                            ref={bannerInputRef}
                                        />
                                        <small className="text-muted">Minimum: 150x150 px</small>
                                        {form.photosPreview && (
                                            <div>
                                                <img
                                                    width={100}
                                                    height={100}
                                                    src={form.photosPreview}
                                                    alt="Photo Preview"
                                                    className="mt-2 w-32 h-32 object-cover rounded"
                                                />
                                                <button
                                                    type="button"
                                                    className="btn btn-sm btn-danger position-absolute translate-middle p-0"
                                                    style={{ width: '20px', height: '20px', lineHeight: '18px', borderRadius: '50%', top: "82px", left: "103px" }}
                                                    onClick={() => handleDeleteFile("photos")}

                                                >
                                                    &times;
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Submit */}
                                <div className="form-group mb-3 text-right">
                                    <button type="submit" className="btn btn-primary">
                                        {submitting ? (
                                            <>
                                                <span className="spinner-border spinner-border-sm mr-2"></span>
                                                Saving...
                                            </>
                                        ) : (
                                            "Save"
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
