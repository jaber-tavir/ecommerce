"use client";
import { useEffect, useState, useRef } from "react";
import { getCookie } from "cookies-next";
import { useRouter, useParams } from "next/navigation";
import { toast } from "react-toastify";
import Link from "next/link";
import Select from "react-select";
import {
    Edit,
    ArrowLeft,
    Save,
    Info,
    Search,
    CloudUpload,
    X,
    Flag,
} from "lucide-react";
import PermissionGuard from "@/components/partials/PermissionGuard";

interface FormType {
    title: string | null;
    price: Number | null;
    extra_price: Number | null;
    after_weight: Number | null;
}

export default function AddAreaPage() {
    const shippingConfig = Number(process.env.NEXT_PUBLIC_SHIPPING_CONFIG);
    const router = useRouter();
    const params = useParams();
    const { id } = params;
    const [submitting, setSubmitting] = useState(false);
    const [loading, setLoading] = useState(true);
    const [divisions, setDivisions] = useState<any[]>([]);
    const [districts, setDistricts] = useState<any[]>([]);
    const [selectedDivision, setSelectedDivision] = useState<any>(null);
    const [selectedDistrict, setSelectedDistrict] = useState<any>(null);

    const [countries, setCountries] = useState<any[]>([]);
    const [states, setStates] = useState<any[]>([]);
    const [selectedCountry, setSelectedCountry] = useState<any>(null);
    const [selectedState, setSelectedState] = useState<any>(null);

    const [isInitialLoad, setIsInitialLoad] = useState(true);
    const logoInputRef = useRef<HTMLInputElement>(null);
    const [form, setForm] = useState<FormType>({
        title: null,
        price: null,
        extra_price: null,
        after_weight: null,
    });

    useEffect(() => {
        if (!id) return;
        const fetchData = async () => {
            setLoading(true);
            try {
                const res = await fetch(
                    `${process.env.NEXT_PUBLIC_API_URL}/areas/${id}`,
                    {
                        headers: {
                            Authorization: `Bearer ${getCookie("token")}`,
                        },
                    },
                );
                if (!res.ok) throw new Error("Failed to fetch");
                const data = await res.json();

                setForm({
                    title: data?.area?.title ?? "",
                    price: data?.area?.price,
                    extra_price: data?.area?.extra_price,
                    after_weight: data?.area?.after_weight,
                });


                if (shippingConfig === 1) {
                    setSelectedCountry({
                        value: data.area?.country_id,
                        label: `${data.area?.country?.name}`
                    });
                    setStates(data?.states?.map((d: any) => ({ value: d.id, label: `${d.name}` })));
                    // setSelectedState(data?.area_values?.map((d: any) => ({ value: d.state_id, label: `${d?.name}` })));
                    setSelectedState(data?.area?.area_values?.map((d: any) => ({ value: d.state_id, label: `${d?.state?.name}` })));
                }
                else {
                    setSelectedDivision({
                        value: data.area?.division_id,
                        label: `${data.area?.division?.name} (${data.area?.division?.bn_name})`
                    });
                    setDistricts(data?.districts?.map((d: any) => ({ value: d.id, label: `${d.name} (${d.bn_name})` })));
                    setSelectedDistrict(data?.area?.area_values?.map((d: any) => ({ value: d.district_id, label: `${d?.district?.name} (${d?.district?.bn_name})` })));
                }
                setIsInitialLoad(true);



            } catch (err) {
                console.error("Error fetching brand:", err);
                setLoading(false);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [id]);

    useEffect(() => {
        const fetchDivisions = async () => {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/get/divisions`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
            });
            const json = await res.json();
            setDivisions(json.map((d: any) => ({ value: d.id, label: `${d.name} (${d.bn_name})` })));
        };
        const fetchCountries = async () => {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/get/countries`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
            });
            const json = await res.json();
            setCountries(json.map((d: any) => ({ value: d.id, label: `${d.name}` })));
        };
        if (shippingConfig === 1) { fetchCountries(); }
        else { fetchDivisions(); }

    }, []);

    useEffect(() => {
        if (!selectedDivision && shippingConfig === 2) {
            setDistricts([]);
            setSelectedDistrict(null);
            return;
        }
        else if (!selectedCountry && shippingConfig === 1) {
            setStates([]);
            setSelectedState(null);
            return;
        }

        if (isInitialLoad) {
            setIsInitialLoad(false);
            return;
        }
        const fetchDistricts = async () => {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/get/districts`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ division_id: selectedDivision.value }),
            });
            const json = await res.json();
            setDistricts(json.map((d: any) => ({ value: d.id, label: `${d.name} (${d.bn_name})` })));
            setSelectedDistrict(null);
        };

        const fetchStates = async () => {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/get/states`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ country_id: selectedCountry.value }),
            });
            const json = await res.json();
            setStates(json.map((d: any) => ({ value: d.id, label: `${d.name}` })));
            setSelectedState(null);
        };
        if (shippingConfig === 1) { fetchStates(); }
        else { fetchDistricts(); }
    }, [selectedDivision, selectedCountry]);

    const handleChange = (
        e: React.ChangeEvent<
            HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
        >,
    ) => {
        const { name, value } = e.target as HTMLInputElement;
        setForm({ ...form, [name]: value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);

        const formData = new FormData();
        Object.keys(form).forEach((key) => {
            const typedKey = key as keyof FormType;
            let value = form[typedKey];
            // formData.append(typedKey, (form[typedKey] as string | number | null) || "");
            if (value === null || value === undefined) {
                if (typedKey === "price" || typedKey === "extra_price" || typedKey === "after_weight") {
                    value = 0;
                } else {
                    value = "";
                }
            }

            formData.append(typedKey, value.toString());
        });
        if (!selectedDivision?.value && shippingConfig === 2) {
            toast.error("Division is required");
            return;
        }
        if (!selectedDistrict && shippingConfig === 2) {
            toast.error("Districts are required");
            return;
        }

        if (!selectedCountry?.value && shippingConfig === 1) {
            toast.error("Country is required");
            return;
        }
        if (!selectedState && shippingConfig === 1) {
            toast.error("States are required");
            return;
        }

        if (shippingConfig === 1) {
            formData.append("country_id", selectedCountry.value);
            formData.append("items", JSON.stringify(selectedState));
        }
        else {
            formData.append("division_id", selectedDivision.value);
            formData.append("items", JSON.stringify(selectedDistrict));
        }


        try {
            const res = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL}/areas/${id}`,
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
            router.replace("/admin/site-setting/shipping-charge");
        } catch (err: any) {
            console.log(err)
            toast.error(err.message || "Something went wrong");
            setSubmitting(false);
        }
    };


    return (
        <PermissionGuard permission="edit_shipping_charge">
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
                            <h5 className='mb-0 fw-semibold'>New Shiping Charge</h5>
                            <small className='text-muted'>add shipping charge information</small>
                        </div>
                    </div>
                    <Link
                        href='/admin/site-setting/shipping-charge'
                        className='btn btn-outline-primary rounded-pill px-4'>
                        <ArrowLeft size={16} className='me-1' />
                        Back to Shipping Charge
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
                                                        Title *
                                                    </label>
                                                    <input
                                                        type='text'
                                                        placeholder={`Enter title`}
                                                        name='title'
                                                        className='form-control form-control-lgx'
                                                        value={form.title ?? ""}
                                                        required
                                                        onChange={handleChange}
                                                    />
                                                </div>
                                                <div className='mb-4'>
                                                    {shippingConfig === 1 ? (
                                                        <>
                                                            <label className='form-label fw-medium'>
                                                                Country *
                                                            </label>
                                                            <Select
                                                                options={countries}
                                                                value={selectedCountry}
                                                                onChange={setSelectedCountry}
                                                                placeholder="Select Country"
                                                                isClearable
                                                            />
                                                        </>
                                                    ) : (
                                                        <>
                                                            <label className='form-label fw-medium'>
                                                                Division *
                                                            </label>
                                                            <Select
                                                                options={divisions}
                                                                value={selectedDivision}
                                                                onChange={setSelectedDivision}
                                                                placeholder="Select Division"
                                                                isClearable
                                                            />
                                                        </>
                                                    )}

                                                </div>


                                                <div className='mb-4'>
                                                    {shippingConfig === 1 ? (<>
                                                        <label className='form-label fw-medium'>
                                                            States *
                                                        </label>
                                                        <Select
                                                            options={
                                                                states.length > 0
                                                                    ? [
                                                                        {
                                                                            value: 'select_all',
                                                                            label:
                                                                                selectedState?.length === states.length
                                                                                    ? 'Remove All'
                                                                                    : 'Select All',
                                                                        },
                                                                        ...states,
                                                                    ]
                                                                    : []
                                                            }
                                                            value={selectedState}
                                                            onChange={(selected) => {
                                                                // If "Select All" / "Remove All" clicked
                                                                const last = selected?.[selected.length - 1];
                                                                if (last?.value === 'select_all') {
                                                                    if (selectedState?.length === states.length) {
                                                                        // Remove all
                                                                        setSelectedState([]);
                                                                    } else {
                                                                        // Select all
                                                                        setSelectedState(states);
                                                                    }
                                                                } else {
                                                                    // Normal selection behavior
                                                                    setSelectedState(selected || []);
                                                                }
                                                            }}
                                                            placeholder='Select State'
                                                            isClearable
                                                            isMulti
                                                        />
                                                    </>) : (<>
                                                        <label className='form-label fw-medium'>
                                                            Districts *
                                                        </label>
                                                        <Select
                                                            options={
                                                                districts?.length > 0
                                                                    ? [
                                                                        {
                                                                            value: 'select_all',
                                                                            label:
                                                                                selectedDistrict?.length === districts.length
                                                                                    ? 'Remove All'
                                                                                    : 'Select All',
                                                                        },
                                                                        ...districts,
                                                                    ]
                                                                    : []
                                                            }
                                                            value={selectedDistrict}
                                                            onChange={(selected) => {
                                                                // If "Select All" / "Remove All" clicked
                                                                const last = selected?.[selected.length - 1];
                                                                if (last?.value === 'select_all') {
                                                                    if (selectedDistrict?.length === districts?.length) {
                                                                        // Remove all
                                                                        setSelectedDistrict([]);
                                                                    } else {
                                                                        // Select all
                                                                        setSelectedDistrict(districts);
                                                                    }
                                                                } else {
                                                                    // Normal selection behavior
                                                                    setSelectedDistrict(selected || []);
                                                                }
                                                            }}
                                                            placeholder='Select District'
                                                            isClearable
                                                            isMulti
                                                        />
                                                    </>)}

                                                </div>



                                                <div className='mb-4'>
                                                    <label className='form-label fw-medium'>
                                                        Price *
                                                    </label>
                                                    <input
                                                        type='text'
                                                        placeholder={`Enter price`}
                                                        name='price'
                                                        className='form-control form-control-lgx'
                                                        value={form.price?.toString() ?? ''}
                                                        required
                                                        onChange={(e) => {
                                                            const value = e.target.value;
                                                            // Allow only numbers and decimals
                                                            if (/^\d*\.?\d*$/.test(value)) {
                                                                setForm({ ...form, price: value === '' ? 0 : Number(value) });
                                                            }
                                                        }}
                                                    />
                                                </div>
                                                <div className='mb-4'>
                                                    <label className='form-label fw-medium'>
                                                        Extra Price *
                                                    </label>
                                                    <input
                                                        type='text'
                                                        placeholder={`Enter extra price`}
                                                        name='extra_price'
                                                        className='form-control form-control-lgx'
                                                        value={form.extra_price?.toString() ?? ''}
                                                        required
                                                        onChange={(e) => {
                                                            const value = e.target.value;
                                                            // Allow only numbers and decimals
                                                            if (/^\d*\.?\d*$/.test(value)) {
                                                                setForm({ ...form, extra_price: value === '' ? 0 : Number(value) });
                                                            }
                                                        }}
                                                    />
                                                </div>

                                                <div className='mb-4'>
                                                    <label className='form-label fw-medium'>
                                                        After Weight <small>(in kg) extra charges will be applicable</small> *
                                                    </label>
                                                    <input
                                                        type='text'
                                                        placeholder={`Enter weight`}
                                                        name='after_weight'
                                                        className='form-control form-control-lgx'
                                                        value={form.after_weight?.toString() ?? ''}
                                                        required
                                                        onChange={(e) => {
                                                            const value = e.target.value;
                                                            // Allow only numbers and decimals
                                                            if (/^\d*\.?\d*$/.test(value)) {
                                                                setForm({ ...form, after_weight: value === '' ? 0 : Number(value) });
                                                            }
                                                        }}
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    </div>


                                </div>

                                <div className='d-flex justify-content-end gap-3 mt-4'>
                                    <Link
                                        href='/admin/site-setting/shipping-charge'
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
