"use client";
import { useState, useRef, useEffect } from "react";
import { getCookie } from "cookies-next";
import { toast } from "react-toastify";
import DateRangePicker from "@/components/DateRangePicker";
import Select from "react-select";

interface OptionType {
  value: string;
  label: string;
}

interface RiderFormType {
  full_name: string;
  mobile: string;
  alt_mobile: string;
  email: string;
  gender: string;
  dob: string;
  joining_date: string;
  profile_photo: File | null;
  profilePhotoPreview?: string | null;
  country_id: string;
  state_id: string;
  city_id: string;
  post_code: string;
  present_address: string;
  working_area: string;
  warehouse_id: string;
  vehicle_type: string;
  vehicle_number: string;
  vehicle_brand: string;
  vehicle_model: string;
  vehicle_color: string;
  nid_number: string;
  nid_front: File | null;
  nidFrontPreview?: string | null;
  nid_back: File | null;
  nidBackPreview?: string | null;
  driving_license: string;
  license_expiry: string;
  license_image: File | null;
  licenseImagePreview?: string | null;
  password: string;
  confirm_password: string;
}

export default function AddRider() {
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(false);
  const [countries, setCountries] = useState<OptionType[]>([]);
  const [states, setStates] = useState<OptionType[]>([]);
  const [cities, setCities] = useState<OptionType[]>([]);
  const [warehouses, setWarehouses] = useState<OptionType[]>([]);

  // File input refs
  const profilePhotoRef = useRef<HTMLInputElement>(null);
  const nidFrontRef = useRef<HTMLInputElement>(null);
  const nidBackRef = useRef<HTMLInputElement>(null);
  const licenseImageRef = useRef<HTMLInputElement>(null);

  const [warehouseStatus, setWarehouseStatus] = useState<any>(null);
  const [adminWareHouse, setAdminWareHouse] = useState<any>(null);
  const [userWareHouse, setUserWareHouse] = useState<any>(null);

  const [form, setForm] = useState<RiderFormType>({
    full_name: "",
    mobile: "",
    alt_mobile: "",
    email: "",
    gender: "",
    dob: "",
    joining_date: "",
    profile_photo: null,
    profilePhotoPreview: "",
    country_id: "",
    state_id: "",
    city_id: "",
    post_code: "",
    present_address: "",
    working_area: "",
    warehouse_id: "",
    vehicle_type: "",
    vehicle_number: "",
    vehicle_brand: "",
    vehicle_model: "",
    vehicle_color: "",
    nid_number: "",
    nid_front: null,
    nidFrontPreview: "",
    nid_back: null,
    nidBackPreview: "",
    driving_license: "",
    license_expiry: "",
    license_image: null,
    licenseImagePreview: "",
    password: "",
    confirm_password: "",
    password: "",
    confirm_password: "",
  });

  /* ---------- Fetch helper ---------- */
  const fetchData = async (endpoint: string, body = {}) => {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/auth/get/${endpoint}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: Object.keys(body).length ? JSON.stringify(body) : undefined,
      }
    );
    const json = await res.json();
    return json.map((d: any) => ({
      value: d.id,
      label: d.name,
    }));
  };

  /* ---------- Load countries ---------- */
  useEffect(() => {
    fetchData("countries").then(setCountries);
    fetchData("warehouses").then(setWarehouses);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const fetchWareHouseStatus = async () => {
      setLoading(true);
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/orders/check-warehouses-active`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${getCookie("token")}`,
            "Content-Type": "application/json",
          },
          signal: controller.signal,
        });

        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);

        const json = await res.json();
        setWarehouseStatus(json?.warehouse_status);
        setUserWareHouse(json?.user_warehouses);
        setAdminWareHouse(json?.admin_warehouses);
      } catch (err: any) {
        if (err.name !== "AbortError") console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchWareHouseStatus();

    return () => controller.abort();
  }, []);

  const warehouseOptions = adminWareHouse?.map((w: any) => ({
    value: w.id,
    label: `${w.title} (${w.city?.name})`,
  }));

  /* ---------- IMAGE DELETE ---------- */
  const handleDeleteFile = (
    field: "profile_photo" | "nid_front" | "nid_back" | "license_image"
  ) => {
    const previewMap: any = {
      profile_photo: "profilePhotoPreview",
      nid_front: "nidFrontPreview",
      nid_back: "nidBackPreview",
      license_image: "licenseImagePreview",
    };

    const refMap: any = {
      profile_photo: profilePhotoRef,
      nid_front: nidFrontRef,
      nid_back: nidBackRef,
      license_image: licenseImageRef,
    };

    setForm(prev => ({
      ...prev,
      [field]: null,
      [previewMap[field]]: null,
    }));

    if (refMap[field].current) refMap[field].current.value = "";
  };

  /* ---------- HANDLE CHANGE ---------- */
  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value, files } = e.target as HTMLInputElement;

    if (files && files.length > 0) {
      const file = files[0];
      const previewMap: any = {
        profile_photo: "profilePhotoPreview",
        nid_front: "nidFrontPreview",
        nid_back: "nidBackPreview",
        license_image: "licenseImagePreview",
      };

      if (previewMap[name]) {
        setForm(prev => ({
          ...prev,
          [name]: file,
          [previewMap[name]]: URL.createObjectURL(file),
        }));
      }
    } else {
      setForm(prev => ({ ...prev, [name]: value }));
    }
  };

  /* ---------- HANDLE DATE CHANGE ---------- */
  const handleDateChange = (field: 'dob' | 'joining_date' | 'license_expiry') => (range: any) => {
    // Safe null check
    if (!range || !range.startDate) {
      setForm(prev => ({ ...prev, [field]: "" }));
      return;
    }

    const date = new Date(range?.startDate);
    if (!isNaN(date.getTime())) {
      setForm(prev => ({
        ...prev,
        [field]: date.toISOString().split('T')[0]
      }));
    } else {
      setForm(prev => ({ ...prev, [field]: "" }));
    }
  };

  /* ---------- FORMAT DATE FOR BACKEND ---------- */
  const formatDateForBackend = (dateString: string): string => {
    if (!dateString) return "";

    const date = new Date(dateString);
    if (!isNaN(date.getTime())) {
      return date.toISOString().split('T')[0];
    }

    return "";
  };

  /* ---------- SUBMIT ---------- */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();


    if (form.password !== form.confirm_password) {
      toast.error("Password and Confirm Password do not match!");
      return;
    }


    if (form.password.length < 6) {
      toast.error("Password must be at least 6 characters long!");
      return;
    }

    setSubmitting(true);

    const formData = new FormData();

    // Format dates properly
    const dobFormatted = formatDateForBackend(form.dob);
    const joiningDateFormatted = formatDateForBackend(form.joining_date);
    const licenseExpiryFormatted = formatDateForBackend(form.license_expiry);

    console.log('Dates being sent:', {
      dob: form.dob,
      dobFormatted,
      joining_date: form.joining_date,
      joiningDateFormatted,
      license_expiry: form.license_expiry,
      licenseExpiryFormatted
    });


    // Append dates
    if (dobFormatted) formData.append("dob", dobFormatted);
    if (joiningDateFormatted) formData.append("joining_date", joiningDateFormatted);
    if (licenseExpiryFormatted) formData.append("license_expiry", licenseExpiryFormatted);

    // Append location IDs
    if (form.country_id) formData.append("country_id", form.country_id);
    if (form.state_id) formData.append("state_id", form.state_id);
    if (form.city_id) formData.append("city_id", form.city_id);


    // Append other form fields
    Object.keys(form).forEach(key => {
      const typedKey = key as keyof RiderFormType;

      // Skip preview fields and date fields (already handled)
      if (typedKey.endsWith("Preview")) return;
      if (typedKey === "dob" || typedKey === "joining_date" || typedKey === "license_expiry") return;

      if (form[typedKey] instanceof File) {
        formData.append(typedKey, form[typedKey] as File);
      } else if (form[typedKey] !== null && form[typedKey] !== undefined) {
        formData.append(typedKey, String(form[typedKey]));
      }
    });

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/riders`,
        {
          method: "POST",
          body: formData,
          headers: {
            Authorization: `Bearer ${getCookie("token")}`,
          },
        }
      );

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data?.error || "Failed to add rider");
      }

      toast.success("Rider added successfully!");

      // Clear form after success
      setForm({
        full_name: "",
        mobile: "",
        alt_mobile: "",
        email: "",
        gender: "",
        dob: "",
        joining_date: "",
        profile_photo: null,
        profilePhotoPreview: "",
        country_id: "",
        state_id: "",
        city_id: "",
        post_code: "",
        present_address: "",
        working_area: "",
        warehouse_id: "",
        vehicle_type: "",
        vehicle_number: "",
        vehicle_brand: "",
        vehicle_model: "",
        vehicle_color: "",
        nid_number: "",
        nid_front: null,
        nidFrontPreview: "",
        nid_back: null,
        nidBackPreview: "",
        driving_license: "",
        license_expiry: "",
        license_image: null,
        licenseImagePreview: "",
        password: "",
        confirm_password: "",
      });

      setStates([]);
      setCities([]);

    } catch (error: any) {
      console.error('Error:', error);
      toast.error(error.message || "Failed to add rider");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="row">
      <div className="col-lg-10 mx-auto">
        <div className="card">
          <div className="card-header">
            <h5>Add New Rider</h5>
          </div>

          <div className="card-body">
            <form onSubmit={handleSubmit}>

              {/* SECTION 1: Basic Information */}
              <div className="card mb-4">
                <div className="card-header">
                  <h6 className="mb-0">Basic Information</h6>
                </div>
                <div className="card-body">
                  <div className="row mb-3">
                    <label className="col-md-3 col-form-label">Full Name <span className="text-danger">*</span></label>
                    <div className="col-md-9">
                      <input
                        className="form-control"
                        name="full_name"
                        placeholder="Full Name"
                        value={form.full_name}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>

                  <div className="row mb-3">
                    <label className="col-md-3 col-form-label">Mobile Number <span className="text-danger">*</span></label>
                    <div className="col-md-9">
                      <input
                        className="form-control"
                        name="mobile"
                        placeholder="Mobile"
                        value={form.mobile}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>

                  <div className="row mb-3">
                    <label className="col-md-3 col-form-label">Alternate Mobile</label>
                    <div className="col-md-9">
                      <input
                        className="form-control"
                        name="alt_mobile"
                        placeholder="Alt Mobile"
                        value={form.alt_mobile}
                        onChange={handleChange}

                      />
                    </div>
                  </div>

                  <div className="row mb-3">
                    <label className="col-md-3 col-form-label">Email <span className="text-danger">*</span></label>
                    <div className="col-md-9">
                      <input
                        className="form-control"
                        name="email"
                        placeholder="Email"
                        type="email"
                        value={form.email}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>

                  <div className="row mb-3">
                    <label className="col-md-3 col-form-label">Gender <span className="text-danger">*</span></label>
                    <div className="col-md-9">
                      <select
                        className="form-control"
                        name="gender"
                        value={form.gender}
                        onChange={handleChange}
                        required
                      >
                        <option value="">Select Gender</option>
                        <option value="male">Male</option>
                        <option value="female">Female</option>
                        <option value="other">Other</option>
                      </select>
                    </div>
                  </div>

                  <div className="row mb-3">
                    <label className="col-md-3 col-form-label">Date of Birth</label>
                    <div className="col-md-9">
                      <DateRangePicker
                        value={form.dob ? { startDate: form.dob } : null}
                        onChange={handleDateChange('dob')}
                        mode="single"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* SECTION 2: Profile Photo */}
              <div className="card mb-4">
                <div className="card-header">
                  <h6 className="mb-0">Profile Photo</h6>
                </div>
                <div className="card-body">
                  <div className="row mb-3">
                    <label className="col-md-3 col-form-label">Profile Picture</label>
                    <div className="col-md-9">
                      <input
                        type="file"
                        name="profile_photo"
                        className="form-control"
                        onChange={handleChange}
                        ref={profilePhotoRef}
                        accept="image/*"
                      />
                      {form.profilePhotoPreview && (
                        <div className="mt-3 position-relative d-inline-block">
                          <img
                            src={form.profilePhotoPreview}
                            width={150}
                            className="mt-2 rounded border"
                            alt="Profile Preview"
                          />
                          <button
                            type="button"
                            className="btn btn-danger btn-sm position-absolute top-0 end-0"
                            onClick={() => handleDeleteFile("profile_photo")}
                            style={{ transform: 'translate(30%, -30%)' }}
                          >
                            &times;
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* SECTION 3: Address Information */}
              <div className="card mb-4">
                <div className="card-header">
                  <h6 className="mb-0">Address Information</h6>
                </div>
                <div className="card-body">
                  <div className="row mb-3">
                    <label className="col-md-3 col-form-label">Country <span className="text-danger">*</span></label>
                    <div className="col-md-9">
                      <Select
                        options={countries}
                        isClearable
                        required
                        value={countries.find(c => c.value === form.country_id) || null}
                        onChange={async (selected) => {
                          setForm({
                            ...form,
                            country_id: selected?.value || "",
                            state_id: "",
                            city_id: "",
                          });
                          setCities([]);
                          if (selected) {
                            const data = await fetchData("states", {
                              country_id: selected.value,
                            });
                            setStates(data);
                          } else {
                            setStates([]);
                          }
                        }}
                        placeholder="Select Country"
                      />
                    </div>
                  </div>

                  <div className="row mb-3">
                    <label className="col-md-3 col-form-label">State <span className="text-danger">*</span></label>
                    <div className="col-md-9">
                      <Select
                        options={states}
                        isClearable
                        required
                        value={states.find(s => s.value === form.state_id) || null}
                        onChange={async (selected) => {
                          setForm({
                            ...form,
                            state_id: selected?.value || "",
                            city_id: "",
                          });
                          if (selected) {
                            const data = await fetchData("cities", {
                              state_id: selected.value,
                            });
                            setCities(data);
                          } else {
                            setCities([]);
                          }
                        }}
                        placeholder={states.length ? "Select State" : "Select Country First"}
                        isDisabled={!form.country_id}
                      />
                    </div>
                  </div>

                  <div className="row mb-3">
                    <label className="col-md-3 col-form-label">City <span className="text-danger">*</span></label>
                    <div className="col-md-9">
                      <Select
                        options={cities}
                        isClearable
                        required
                        value={cities.find(c => c.value === form.city_id) || null}
                        onChange={(selected) =>
                          setForm({
                            ...form,
                            city_id: selected?.value || "",
                          })
                        }
                        placeholder={cities.length ? "Select City" : "Select State First"}
                        isDisabled={!form.state_id}
                      />
                    </div>
                  </div>

                  <div className="row mb-3">
                    <label className="col-md-3 col-form-label">Postal Code</label>
                    <div className="col-md-9">
                      <input
                        className="form-control"
                        name="post_code"
                        placeholder="Post Code"
                        value={form.post_code}
                        onChange={handleChange}
                      />
                    </div>
                  </div>

                  <div className="row mb-3">
                    <label className="col-md-3 col-form-label">Present Address</label>
                    <div className="col-md-9">
                      <textarea
                        className="form-control"
                        name="present_address"
                        placeholder="Present Address"
                        rows={3}
                        value={form.present_address}
                        onChange={handleChange}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* SECTION 4: Work Information */}
              <div className="card mb-4">
                <div className="card-header">
                  <h6 className="mb-0">Work Information</h6>
                </div>
                <div className="card-body">
                  <div className="row mb-3">
                    <label className="col-md-3 col-form-label">Joining Date</label>
                    <div className="col-md-9">
                      <DateRangePicker
                        value={form.joining_date ? { startDate: form.joining_date } : null}
                        onChange={handleDateChange('joining_date')}
                        mode="single"
                      />
                    </div>
                  </div>

                  <div className="row mb-3">
                    <label className="col-md-3 col-form-label">Working Area</label>
                    <div className="col-md-9">
                      <input
                        className="form-control"
                        name="working_area"
                        placeholder="Working Area"
                        value={form.working_area}
                        onChange={handleChange}
                      />
                    </div>
                  </div>

                  <div className="row mb-3">
                    <label className="col-md-3 col-form-label">
                      Warehouse <span className="text-danger">*</span>
                    </label>
                    <div className="col-md-9">
                      <Select
                        options={warehouseOptions}
                        isClearable
                        required
                        value={warehouseOptions?.find(w => w.value === form.warehouse_id) || null}
                        onChange={(selected) =>
                          setForm({
                            ...form,
                            warehouse_id: selected?.value || "",
                          })
                        }
                        placeholder="Select Warehouse"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* SECTION 5: Vehicle Information */}
              <div className="card mb-4">
                <div className="card-header">
                  <h6 className="mb-0">Vehicle Information</h6>
                </div>
                <div className="card-body">
                  <div className="row mb-3">
                    <label className="col-md-3 col-form-label">Vehicle Type <span className="text-danger">*</span></label>
                    <div className="col-md-9">
                      <select
                        className="form-control"
                        name="vehicle_type"
                        value={form.vehicle_type}
                        onChange={handleChange}
                        required
                      >
                        <option value="">Select Vehicle Type</option>
                        <option value="bike">Bike</option>
                        <option value="cycle">Cycle</option>
                        <option value="car">Car</option>
                        <option value="van">Van</option>
                      </select>
                    </div>
                  </div>

                  <div className="row mb-3">
                    <label className="col-md-3 col-form-label">Vehicle Number <span className="text-danger">*</span></label>
                    <div className="col-md-9">
                      <input
                        className="form-control"
                        name="vehicle_number"
                        placeholder="Vehicle Number"
                        value={form.vehicle_number}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>

                  <div className="row mb-3">
                    <label className="col-md-3 col-form-label">Brand</label>
                    <div className="col-md-9">
                      <input
                        className="form-control"
                        name="vehicle_brand"
                        placeholder="Brand"
                        value={form.vehicle_brand}
                        onChange={handleChange}
                      />
                    </div>
                  </div>

                  <div className="row mb-3">
                    <label className="col-md-3 col-form-label">Model</label>
                    <div className="col-md-9">
                      <input
                        className="form-control"
                        name="vehicle_model"
                        placeholder="Model"
                        value={form.vehicle_model}
                        onChange={handleChange}
                      />
                    </div>
                  </div>

                  <div className="row mb-3">
                    <label className="col-md-3 col-form-label">Color</label>
                    <div className="col-md-9">
                      <input
                        className="form-control"
                        name="vehicle_color"
                        placeholder="Color"
                        value={form.vehicle_color}
                        onChange={handleChange}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* SECTION 6: Documents */}
              <div className="card mb-4">
                <div className="card-header">
                  <h6 className="mb-0">Documents</h6>
                </div>
                <div className="card-body">
                  <div className="row mb-3">
                    <label className="col-md-3 col-form-label">NID Number</label>
                    <div className="col-md-9">
                      <input
                        className="form-control"
                        name="nid_number"
                        placeholder="NID Number"
                        value={form.nid_number}
                        onChange={handleChange}
                      />
                    </div>
                  </div>

                  <div className="row mb-3">
                    <label className="col-md-3 col-form-label">NID Front Side</label>
                    <div className="col-md-9">
                      <input
                        type="file"
                        name="nid_front"
                        className="form-control"
                        onChange={handleChange}
                        ref={nidFrontRef}
                        accept="image/*"
                      />
                      {form.nidFrontPreview && (
                        <div className="mt-3 position-relative d-inline-block">
                          <img
                            src={form.nidFrontPreview}
                            width={150}
                            className="mt-2 rounded border"
                            alt="NID Front Preview"
                          />
                          <button
                            type="button"
                            className="btn btn-danger btn-sm position-absolute top-0 end-0"
                            onClick={() => handleDeleteFile("nid_front")}
                            style={{ transform: 'translate(30%, -30%)' }}
                          >
                            &times;
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="row mb-3">
                    <label className="col-md-3 col-form-label">NID Back Side</label>
                    <div className="col-md-9">
                      <input
                        type="file"
                        name="nid_back"
                        className="form-control"
                        onChange={handleChange}
                        ref={nidBackRef}
                        accept="image/*"
                      />
                      {form.nidBackPreview && (
                        <div className="mt-3 position-relative d-inline-block">
                          <img
                            src={form.nidBackPreview}
                            width={150}
                            className="mt-2 rounded border"
                            alt="NID Back Preview"
                          />
                          <button
                            type="button"
                            className="btn btn-danger btn-sm position-absolute top-0 end-0"
                            onClick={() => handleDeleteFile("nid_back")}
                            style={{ transform: 'translate(30%, -30%)' }}
                          >
                            &times;
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="row mb-3">
                    <label className="col-md-3 col-form-label">Driving License Number</label>
                    <div className="col-md-9">
                      <input
                        className="form-control"
                        name="driving_license"
                        placeholder="Driving License Number"
                        value={form.driving_license}
                        onChange={handleChange}
                      />
                    </div>
                  </div>

                  <div className="row mb-3">
                    <label className="col-md-3 col-form-label">License Expiry Date</label>
                    <div className="col-md-9">
                      <DateRangePicker
                        value={form.license_expiry ? { startDate: form.license_expiry } : null}
                        onChange={handleDateChange('license_expiry')}
                        mode="single"
                      />
                    </div>
                  </div>

                  <div className="row mb-3">
                    <label className="col-md-3 col-form-label">License Image</label>
                    <div className="col-md-9">
                      <input
                        type="file"
                        name="license_image"
                        className="form-control"
                        onChange={handleChange}
                        ref={licenseImageRef}
                        accept="image/*"
                      />
                      {form.licenseImagePreview && (
                        <div className="mt-3 position-relative d-inline-block">
                          <img
                            src={form.licenseImagePreview}
                            width={150}
                            className="mt-2 rounded border"
                            alt="License Preview"
                          />
                          <button
                            type="button"
                            className="btn btn-danger btn-sm position-absolute top-0 end-0"
                            onClick={() => handleDeleteFile("license_image")}
                            style={{ transform: 'translate(30%, -30%)' }}
                          >
                            &times;
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* SECTION: Password Information */}
              <div className="card mb-4">
                <div className="card-header">
                  <h6 className="mb-0">Password Information</h6>
                </div>
                <div className="card-body">
                  <div className="row mb-3">
                    <label className="col-md-3 col-form-label">
                      Password <span className="text-danger">*</span>
                    </label>
                    <div className="col-md-9">
                      <div className="input-group">
                        <input
                          type="password"
                          className="form-control"
                          name="password"
                          placeholder="Enter password"
                          value={form.password}
                          onChange={handleChange}
                          required
                          minLength={6}
                        />
                        <button
                          type="button"
                          className="btn btn-secondary"
                          onClick={() => {
                            const input = document.querySelector('input[name="password"]') as HTMLInputElement;
                            if (input) {
                              input.type = input.type === 'password' ? 'text' : 'password';
                            }
                          }}
                        >
                          👁
                        </button>
                      </div>
                      <small className="text-muted">Password must be at least 6 characters long.</small>
                    </div>
                  </div>

                  <div className="row mb-3">
                    <label className="col-md-3 col-form-label">
                      Confirm Password <span className="text-danger">*</span>
                    </label>
                    <div className="col-md-9">
                      <div className="input-group">
                        <input
                          type="password"
                          className="form-control"
                          name="confirm_password"
                          placeholder="Confirm password"
                          value={form.confirm_password}
                          onChange={handleChange}
                          required
                          minLength={6}
                        />
                        <button
                          type="button"
                          className="btn btn-secondary"
                          onClick={() => {
                            const input = document.querySelector('input[name="confirm_password"]') as HTMLInputElement;
                            if (input) {
                              input.type = input.type === 'password' ? 'text' : 'password';
                            }
                          }}
                        >
                          👁
                        </button>
                      </div>
                      {form.password && form.confirm_password && form.password !== form.confirm_password && (
                        <small className="text-danger">Passwords do not match!</small>
                      )}
                      {form.password && form.confirm_password && form.password === form.confirm_password && (
                        <small className="text-success">✓ Passwords match</small>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <div className="text-center">
                <button
                  className="btn btn-primary px-5"
                  type="submit"
                  disabled={submitting}
                >
                  {submitting ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                      Saving...
                    </>
                  ) : (
                    "Save Rider"
                  )}
                </button>
              </div>

            </form>
          </div>
        </div>
      </div>
    </div>
  );
}