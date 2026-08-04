// src/app/admin/offers-deals/coupon/[id]/page.tsx
"use client";
import InputField from "@/components/InputField";
import DateRangePicker from "@/components/DateRangePicker";
import { useEffect, useState } from "react";
import { getCookie } from "cookies-next";
import { toast } from "react-toastify";
import { useRouter, useParams } from "next/navigation";
import { Range } from "react-date-range";
import SelectField from "@/components/SelectField";
import PermissionGuard from "@/components/partials/PermissionGuard";

interface FormType {
    type: string | null;
    title: string | null;
    dateRange: Range;
    code?: string | null;
    discount?: string | null;
    discount_type?: string | null;
    description?: string | null;
    product_ids?: string | null;
    brand_ids?: string | null;
    category_ids?: string | null;
    custome_users?: string | null;
}

interface Option {
    value: string;
    label: string;
}

export default function EditCouponPage() {
    const router = useRouter();
    const params = useParams();
    const { id } = params;
    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [categories, setCategories] = useState<Option[]>([]);
    const [brands, setBrands] = useState<Option[]>([]);
    const [products, setProducts] = useState<Option[]>([]);
    const [users, setUsers] = useState<Option[]>([]);
    
    const [form, setForm] = useState<FormType>({
        type: "",
        title: "",
        dateRange: {
            startDate: new Date(),
            endDate: new Date(),
            key: "selection",
        },
        code: "",
        discount: "",
        discount_type: "",
        description: "",
        product_ids: "",
        category_ids: "",
        brand_ids: "",
        custome_users: "",
    });

    // Fetch select options data
    useEffect(() => {
        const fetchSelectData = async () => {
            try {
                const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/offers/get-coupon-data`, {
                    method: "GET",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${getCookie("token")}`,
                    },
                });

                if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);

                const json = await res.json();
                setUsers(json.users?.map((d: any) => ({ value: d.id.toString(), label: d.name })));
                setCategories(json.categories?.map((d: any) => ({ value: d.id.toString(), label: d.name })));
                setBrands(json.brands?.map((d: any) => ({ value: d.id.toString(), label: d.name })));
                setProducts(json.products?.map((d: any) => ({ value: d.id.toString(), label: d.name })));
            } catch (err: any) {
                console.error("Failed to fetch select data:", err);
            }
        };

        fetchSelectData();
    }, []);

    // Fetch coupon data for editing
    useEffect(() => {
        if (!id) return;
        const fetchData = async () => {
            setLoading(true);
            try {
                const res = await fetch(
                    `${process.env.NEXT_PUBLIC_API_URL}/offers/coupon/${id}`,
                    {
                        headers: {
                            Authorization: `Bearer ${getCookie("token")}`,
                        },
                    },
                );
                if (!res.ok) throw new Error("Failed to fetch coupon");
                const data = await res.json();
                 
                console.log('data dddd',data)

                // Parse JSON arrays from database to comma-separated strings
                const productIds = data?.product_ids ? JSON.parse(data.product_ids).join(',') : '';
                const categoryIds = data?.category_ids ? JSON.parse(data.category_ids).join(',') : '';
                const brandIds = data?.brand_ids ? JSON.parse(data.brand_ids).join(',') : '';
                const customeUsers = data?.custome_users ? JSON.parse(data.custome_users).join(',') : '';

                setForm((prev) => ({
                    ...prev,
                    type: data?.type || "",
                    title: data?.title || "",
                    dateRange: {
                        startDate: data?.start_date ? new Date(data.start_date * 1000) : new Date(),
                        endDate: data?.end_date ? new Date(data.end_date * 1000) : new Date(),
                        key: "selection",
                    },
                    code: data?.code || "",
                    discount: data?.discount?.toString() || "",
                    discount_type: data?.discount_type || "",
                    description: data?.details || "",
                    product_ids: productIds,
                    category_ids: categoryIds,
                    brand_ids: brandIds,
                    custome_users: customeUsers,
                }));
            } catch (err) {
                console.error("Error fetching coupon:", err);
                toast.error("Something went wrong.");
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
        const { name, value } = e.target as HTMLInputElement;
        setForm({ ...form, [name]: value });
    };

    // Helper function to convert comma-separated string to options array
    const stringToOptions = (str: string | null, optionsArray: Option[]): Option[] => {
        if (!str) return [];
        return str?.split(',').map(id => {
            const found = optionsArray.find(opt => opt.value === id.trim());
            return found || { value: id.trim(), label: id.trim() };
        }).filter(opt => opt.value !== '');
    };

    // Helper function to convert options array to comma-separated string
    const optionsToString = (options: Option[]): string => {
        return options.map(opt => opt.value).join(',');
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        const formData = new FormData();
        formData.append("type", form.type ?? "");
        formData.append("title", form.title ?? "");
        formData.append("code", form.code ?? "");
        formData.append("discount", form.discount ?? "");
        formData.append("discount_type", form.discount_type ?? "");
        formData.append("description", form.description ?? "");
        formData.append("product_ids", form.product_ids ?? "");
        formData.append("category_ids", form.category_ids ?? "");
        formData.append("brand_ids", form.brand_ids ?? "");
        formData.append("custome_users", form.custome_users ?? "");
        
        // if (
        //     form.dateRange?.startDate?.toISOString() &&
        //     form.dateRange?.endDate?.toISOString()
        // ) {
        //     const s = form.dateRange?.startDate;
        //     const e = form.dateRange?.endDate;

        //     const mysqlStartDate = `${s.getFullYear()}-${String(
        //         s.getMonth() + 1,
        //     ).padStart(2, "0")}-${String(s.getDate()).padStart(2, "0")}`;
        //     const mysqlEndDate = `${e.getFullYear()}-${String(
        //         e.getMonth() + 1,
        //     ).padStart(2, "0")}-${String(e.getDate()).padStart(2, "0")}`;

        //     formData.append("start_date", mysqlStartDate);
        //     formData.append("end_date", mysqlEndDate);
        // }

        const startRaw = form.dateRange?.startDate;
		const endRaw = form.dateRange?.endDate;

		if (startRaw && endRaw) {
			const mysqlStartDate = new Date(startRaw)
				.toISOString()
				.split("T")[0];

			const mysqlEndDate = new Date(endRaw)
				.toISOString()
				.split("T")[0];

			formData.append("start_date", mysqlStartDate);
			formData.append("end_date", mysqlEndDate);
		}

        try {
            const res = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL}/offers/coupon/${id}`,
                {
                    method: "PUT",
                    body: formData,
                    headers: {
                        Authorization: `Bearer ${getCookie("token")}`,
                    },
                },
            );
            
            const data = await res.json();
            if (!res.ok) {
                toast.error(data.message || data.error || "Something went wrong");
                throw new Error(`HTTP error! status: ${res.status}`);
            }
            
            toast.success(data.message || "Coupon updated successfully");
            router.push("/admin/offers-deals/coupon");
        } catch (err: any) {
            console.error("Update error:", err);
            toast.error(err.message || "Failed to update coupon");
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="d-flex justify-content-center align-items-center" style={{ height: '50vh' }}>
                <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
            </div>
        );
    }

    return (
        <PermissionGuard permission="edit_coupon">
            <>
            <div className='aiz-titlebar text-left mt-2 mb-3'>
                <h5 className='mb-0 h6 fw-bold'>Edit Coupon Information</h5>
            </div>

            <div className='col-lg-8 mx-auto'>
                <div className='card'>
                    <div className='card-body p-0'>
                        <form className='p-4' onSubmit={handleSubmit}>
                            <div className="form-group row mb-3">
                                <label className="col-md-12 col-form-label">
                                    Type <span className="text-danger">*</span>
                                </label>
                                <div className="col-md-12">
                                    <select
                                        className='form-control'
                                        name='type'
                                        value={form.type || ''}
                                        required
                                        onChange={(e) =>
                                            setForm((prev) => ({
                                                ...prev,
                                                type: e.target.value,
                                            }))
                                        }>
                                        <option value='' disabled>
                                            Select Type
                                        </option>
                                        <option value='all'>All</option>
                                        <option value='specific_user'>Specific User</option>
                                        <option value='product_base'>Product Base</option>
                                        <option value='category_base'>Category Base</option>
                                        <option value='brand_base'>Brand Base</option>
                                    </select>
                                </div>
                            </div>

                            {/* Show Specific Users section based on type selection */}
                            {(form.type === 'specific_user') && (
                                <div className="form-group row mb-3">
                                    <label className="col-md-12 col-form-label">
                                        Specific User
                                    </label>
                                    <div className="col-lg-12">
                                        <SelectField
                                            className="form-control form-control-lg"
                                            name="custome_users"
                                            options={users}
                                            value={stringToOptions(form.custome_users, users)}
                                            onChange={(selected: Option[]) => {
                                                const values = optionsToString(selected);
                                                setForm(prev => ({ ...prev, custome_users: values }));
                                            }}
                                            placeholder="Nothing Selected"
                                            isClearable
                                            labelCol={0}
                                            inputCol={12}
                                            isMulti
                                        />
                                    </div>
                                </div>
                            )}

                            {/* Show Products section based on type selection */}
                            {(form.type === 'product_base') && (
                                <div className="form-group row mb-3">
                                    <label className="col-md-12 col-form-label">
                                        Section Products
                                    </label>
                                    <div className="col-lg-12">
                                        <SelectField
                                            className="form-control form-control-lg"
                                            name="product_ids"
                                            options={products}
                                            value={stringToOptions(form.product_ids, products)}
                                            onChange={(selected: Option[]) => {
                                                const values = optionsToString(selected);
                                                setForm(prev => ({ ...prev, product_ids: values }));
                                            }}
                                            placeholder="Nothing Selected"
                                            isClearable
                                            labelCol={0}
                                            inputCol={12}
                                            isMulti
                                        />
                                    </div>
                                </div>
                            )}

                            {/* Show Categories section based on type selection */}
                            {(form.type === 'category_base') && (
                                <div className="form-group row mb-3">
                                    <label className="col-md-12 col-form-label">
                                        Section Category
                                    </label>
                                    <div className="col-lg-12">
                                        <SelectField
                                            className="form-control form-control-lg"
                                            name="category_ids"
                                            options={categories}
                                            value={stringToOptions(form.category_ids, categories)}
                                            onChange={(selected: Option[]) => {
                                                const values = optionsToString(selected);
                                                setForm(prev => ({ ...prev, category_ids: values }));
                                            }}
                                            placeholder="Nothing Selected"
                                            isClearable
                                            labelCol={0}
                                            inputCol={12}
                                            isMulti
                                        />
                                    </div>
                                </div>
                            )}

                            {/* Show Brands section based on type selection */}
                            {(form.type === 'brand_base') && (
                                <div className="form-group row mb-3">
                                    <label className="col-md-12 col-form-label">
                                        Section Brands
                                    </label>
                                    <div className="col-lg-12">
                                        <SelectField
                                            className="form-control form-control-lg"
                                            name="brand_ids"
                                            options={brands}
                                            value={stringToOptions(form.brand_ids, brands)}
                                            onChange={(selected: Option[]) => {
                                                const values = optionsToString(selected);
                                                setForm(prev => ({ ...prev, brand_ids: values }));
                                            }}
                                            placeholder="Nothing Selected"
                                            isClearable
                                            labelCol={0}
                                            inputCol={12}
                                            isMulti
                                        />
                                    </div>
                                </div>
                            )}

                            <InputField
                                label='Title'
                                name='title'
                                value={form.title ?? ""}
                                onChange={handleChange}
                                labelCol={12}
                                inputCol={12}
                                required
                            />
                            <InputField
                                label='Code'
                                name='code'
                                value={form.code ?? ""}
                                onChange={handleChange}
                                labelCol={12}
                                inputCol={12}
                                required
                            />
                            <DateRangePicker
                                label='Date'
                                value={form.dateRange}
                                onChange={(range) =>
                                    setForm((prev) => ({ ...prev, dateRange: range }))
                                }
                                labelCol={12}
                                inputCol={12}
                                required
                            />
                            <InputField
                                label='Discount'
                                name='discount'
                                value={form.discount ?? ""}
                                onChange={(e) => {
                                    const value = e.target.value;
                                    const regex = /^\d*\.?\d{0,2}$/;
                                    if (regex.test(value) || value === "") {
                                        setForm((prev) => ({ ...prev, discount: value }));
                                    }
                                }}
                                labelCol={12}
                                inputCol={12}
                                required
                            />
                            <div className="form-group row mb-3">
                                <label className="col-md-12 col-form-label">
                                    Discount Type <span className="text-danger">*</span>
                                </label>
                                <div className="col-md-12">
                                    <select
                                        className='form-control'
                                        name='discount_type'
                                        value={form.discount_type || ''}
                                        required
                                        onChange={(e) =>
                                            setForm((prev) => ({
                                                ...prev,
                                                discount_type: e.target.value,
                                            }))
                                        }>
                                        <option value='' disabled>
                                            Select Type
                                        </option>
                                        <option value='flat'>Flat</option>
                                        <option value='percent'>Percent</option>
                                    </select>
                                </div>
                            </div>

                            <div className="form-group row mb-3">
                                <label className="col-md-12 col-form-label">
                                    Description <span className="text-danger">*</span>
                                </label>
                                <div className="col-md-12">
                                    <textarea
                                        name="description"
                                        required
                                        className="form-control"
                                        value={form.description ?? ""}
                                        onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
                                    />
                                </div>
                            </div>
                            
                            <div className='form-group mb-0 d-flex justify-content-end'>
    <button 
        type='button' 
        className='btn btn-secondary me-2'
        onClick={() => router.push("/admin/offers-deals/coupon")}
    >
        Cancel
    </button>
    <button 
        type='submit' 
        className='btn btn-primary'
        disabled={submitting}
    >
        {submitting ? (
            <>
                <span
                    className='spinner-border spinner-border-sm me-2'
                    role='status'
                    aria-hidden='true'></span>
                Updating...
            </>
        ) : (
            "Update"
        )}
    </button>
</div>

                        </form>
                    </div>
                </div>
            </div>
            </>
        </PermissionGuard>
    );
}