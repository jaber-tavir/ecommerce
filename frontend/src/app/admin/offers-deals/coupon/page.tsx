"use client";
import OrdersTable from "@/components/OrdersTable";
import InputField from "@/components/InputField";
import ImageUpload from "@/components/ImageUpload";
import DateRangePicker from "@/components/DateRangePicker";
import { useEffect, useState, useRef } from "react";
import { getCookie } from "cookies-next";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";
import { toast } from "react-toastify";
import { Range } from "react-date-range";
import SelectField from "@/components/SelectField";
import PermissionGuard from "@/components/partials/PermissionGuard";
import { usePermission } from "@/hooks/usePermission";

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

export default function Home() {
    const [coupons, setCoupons] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [reload, setReload] = useState(0);
    const [categories, setCategories] = useState<Option[]>([]);
    const [brands, setBrands] = useState<Option[]>([]);
    const [products, setProducts] = useState<Option[]>([]);
     const [users, setUsers] = useState<Option[]>([]);

    const handleInputChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        setSearch(e.target.value);
        setCurrentPage(1);
    };

    // Pagination
    const [currentPage, setCurrentPage] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [totalRows, setTotalRows] = useState(0);

    useEffect(() => {
        const controller = new AbortController();
        setLoading(true);
        const timeoutId = setTimeout(async () => {
            try {
                const res = await fetch(
                    `${process.env.NEXT_PUBLIC_API_URL
                    }/offers/get-coupons?search=${encodeURIComponent(
                        search,
                    )}&page=${currentPage}&per_page=${rowsPerPage}`,
                    {
                        method: "GET",
                        headers: {
                            "Content-Type": "application/json",
                            Authorization: `Bearer ${getCookie("token")}`,
                        },
                        signal: controller.signal,
                    },
                );

                if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);

                const json = await res.json();

                const transformed = json?.data.map((d: any, i: number) => ({
                    index: (currentPage - 1) * rowsPerPage + i + 1,
                    id: d.id,
                    type: d.type.split("_").map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join(" "),
                    title: d.title,
                    code: d.code,
                    start_date: d.start_date ? new Date(d.start_date * 1000)?.toLocaleDateString("en-US") : "",
                    end_date: d.end_date ? new Date(d.end_date * 1000)?.toLocaleDateString("en-US") : "",
                }));

                setCoupons(transformed);
                setTotalRows(json.total);
            } catch (err: any) {
                if (err.name !== "AbortError") {
                    console.error("Failed to fetch brand:", err);
                }
            } finally {
                setLoading(false);
            }
        }, 500);

        return () => {
            clearTimeout(timeoutId);
            controller.abort();
        };
    }, [search, currentPage, rowsPerPage, reload]);

    useEffect(() => {
        const controller = new AbortController();

        const fetchData = async () => {
            setLoading(true);
            try {
                const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/offers/get-coupon-data`, {
                    method: "GET",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${getCookie("token")}`,
                    },
                    signal: controller.signal,
                });

                if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);

                const json = await res.json();
                
                setUsers(json.users?.map((d: any) => ({ value: d.id.toString(), label: d.name })));
                setCategories(json.categories?.map((d: any) => ({ value: d.id.toString(), label: d.name })));
                setBrands(json.brands?.map((d: any) => ({ value: d.id.toString(), label: d.name })));
                setProducts(json.products?.map((d: any) => ({ value: d.id.toString(), label: d.name })));
            } catch (err: any) {
                if (err.name !== "AbortError") console.error("Failed to fetch data:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
        return () => controller.abort();
    }, []);

    const handleDelete = async (id: any) => {
        const result = await Swal.fire({
            title: "Are you sure?",
            text: "You won't be able to revert this!",
            icon: "warning",
            showCancelButton: true,
            confirmButtonText: "Yes, delete it!",
            cancelButtonText: "Cancel",
        });

        if (result.isConfirmed) {
            setLoading(true);
            try {
                const res = await fetch(
                    `${process.env.NEXT_PUBLIC_API_URL}/offers/coupon/${id}`,
                    {
                        method: "DELETE",
                        headers: {
                            "Content-Type": "application/json",
                            Authorization: `Bearer ${getCookie("token")}`,
                        },
                    },
                );

                if (!res.ok) throw new Error(`Failed to delete: ${res.status}`);
                toast.success("Coupon deleted successfully");
                setReload((prev) => prev + 1);
            } catch (error) {
                setLoading(false);
                toast.error("Something went wrong");
            } finally {
                setLoading(false);
            }
        }
    };

    const columns = [
        {
            label: "#",
            key: "index",
            tdClassName: "footable-first-visible text-center",
            thClassName: "text-center",
        },
        { label: "Type", key: "type" },
        { label: "Title", key: "title" },
        { label: "Code", key: "code" },
        { label: "Start Date", key: "start_date" },
        { label: "End Date", key: "end_date" },
    ];

    const canEdit = usePermission("add_coupon");
    const canDelete = usePermission("add_coupon");
    const actions = [
        ...(canEdit ? [{
            icon: "las la-edit",
            className: "btn btn-soft-primary btn-icon btn-circle btn-sm",
            onClick: (id: string) =>
                router.push(`/admin/offers-deals/coupon/${id}`),
            title: "Edit",
        }] : []),
        ...(canDelete ? [{
            icon: "las la-trash",
            className: "btn btn-soft-danger btn-icon btn-circle btn-sm",
            onClick: (id: string) => handleDelete(id),
            title: "Delete",
        }] : []),
    ];

    const router = useRouter();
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
        setSubmitting(false);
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
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/offers/coupon`, {
                method: "POST",
                body: formData,
                headers: {
                    Authorization: `Bearer ${getCookie("token")}`,
                },
            });

            const data = await res.json();
            if (!res.ok) {
                throw new Error(`${data.message}`);
            }
            if (res.status === 200 || res.status === 201) {
                setSubmitting(false);
                setForm({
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

                toast.success(data.message);
                setReload((prev) => prev + 1);
            }
        } catch (err: any) {
            toast.error(err.message);
            console.error("Request failed:", err.message);
        } finally {
            setSubmitting(false);
        }
    };

    return (
      
            <>
            <div className='aiz-titlebar text-left mt-2 mb-3'>
                <div className='align-items-center'>
                    <h1 className='h3'>All Coupons</h1>
                </div>
            </div>

            <div className='row'>
                <div className='col-lg-7 order-2'>
                    <div className='card'>
                        <div className='card-header row gutters-5'>
                            <div className='col text-center text-md-left'>
                                <h5 className='mb-md-0 h6'>Coupons</h5>
                            </div>
                            <div className='col-md-4'>
                                <form className='' id='sort_brands' action='' method='GET'>
                                    <div className='input-group input-group-sm'>
                                        <input
                                            type='text'
                                            className='form-control'
                                            id='search'
                                            name='search'
                                            value={search}
                                            onChange={handleInputChange}
                                            placeholder='Search'
                                        />
                                    </div>
                                </form>
                            </div>
                        </div>
                        <div className='card-body'>
                            <OrdersTable
                                loading={loading}
                                columns={columns}
                                data={coupons}
                                actions={actions}
                                currentPage={currentPage}
                                rowsPerPage={rowsPerPage}
                                totalRows={totalRows}
                                onPageChange={setCurrentPage}
                                onRowsPerPageChange={setRowsPerPage}
                            />
                        </div>
                    </div>
                </div>

                <div className='col-md-5'>
                    <div className='card'>
                        <div className='card-header'>
                            <h5 className='mb-0 h6'>Add New</h5>
                        </div>
                        <div className='card-body'>
                            <form className='form-horizontal' onSubmit={handleSubmit}>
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

                                {/* Show Products section based on type selection */}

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

                                <div className='form-group mb-3 text-right'>
                                    <button type='submit' className='btn btn-primary' disabled={submitting}>
                                        {submitting ? (
                                            <>
                                                <span className='spinner-border spinner-border-sm mr-2'></span>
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