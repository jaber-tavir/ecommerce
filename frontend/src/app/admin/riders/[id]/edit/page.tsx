"use client";
import { useState, useRef, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { getCookie } from "cookies-next";
import { toast } from "react-toastify";
import DateRangePicker from "@/components/DateRangePicker";
import Select from "react-select";
import { ArrowLeft, Save, Upload, X, User } from "lucide-react";
import Link from "next/link";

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
  license_expiry: string;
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
  license_image: File | null;
  licenseImagePreview?: string | null;
  status: string;
}

export default function EditRider() {
  const params = useParams();
  const router = useRouter();
  const riderId = params.id;
  
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [countries, setCountries] = useState<OptionType[]>([]);
  const [states, setStates] = useState<OptionType[]>([]);
  const [cities, setCities] = useState<OptionType[]>([]);
  const [warehouseOptions, setWarehouseOptions] = useState<OptionType[]>([]);
  
  // Selected values for dropdowns
  const [selectedCountry, setSelectedCountry] = useState<OptionType | null>(null);
  const [selectedState, setSelectedState] = useState<OptionType | null>(null);
  const [selectedCity, setSelectedCity] = useState<OptionType | null>(null);
  const [selectedWarehouse, setSelectedWarehouse] = useState<OptionType | null>(null);
  
  // File input refs
  const profilePhotoRef = useRef<HTMLInputElement>(null);
  const nidFrontRef = useRef<HTMLInputElement>(null);
  const nidBackRef = useRef<HTMLInputElement>(null);
  const licenseImageRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState<RiderFormType>({
    full_name: "",
    mobile: "",
    alt_mobile: "",
    email: "",
    gender: "",
    dob: "",
    joining_date: "",
    license_expiry: "",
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
    license_image: null,
    licenseImagePreview: "",
    status: "1",
  });

  /* ---------- Fetch helper ---------- */
  const fetchData = async (endpoint: string, body = {}) => {
    try {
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
        value: String(d.id),
        label: d.name || d.title || String(d.id),
      }));
    } catch (error) {
      console.error(`Error fetching ${endpoint}:`, error);
      return [];
    }
  };

  /* ---------- Fetch warehouse dropdown ---------- */
  const fetchWarehouses = async () => {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/riders/warehouses/dropdown`,
        {
          headers: {
            Authorization: `Bearer ${getCookie("token")}`,
          },
        }
      );

      if (res.ok) {
        const data = await res.json();
        const warehouses = data.data || [];
        console.log('Warehouses data:', warehouses);
        
        // Format warehouse data properly
        const formattedWarehouses = warehouses.map((w: any) => ({
          value: String(w.id),
          label: w.name || w.title || String(w.id),
        }));
        
        setWarehouseOptions(formattedWarehouses);
        return formattedWarehouses;
      }
    } catch (error) {
      console.error("Error fetching warehouses:", error);
    }
    return [];
  };

  /* ---------- Format date from backend ---------- */
  const formatDateFromBackend = (dateString: string | null): string => {
    if (!dateString || dateString === "null" || dateString === "undefined") {
      return "";
    }
    
    try {
      const date = new Date(dateString);
      if (!isNaN(date.getTime())) {
        // Return in YYYY-MM-DD format for input[type="date"]
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
      }
    } catch (error) {
      console.error("Error formatting date:", error);
    }
    
    return "";
  };

  /* ---------- Format date for backend ---------- */
  const formatDateForBackend = (dateString: string): string => {
    if (!dateString || dateString.trim() === "") {
      return "";
    }
    
    try {
      const date = new Date(dateString);
      if (!isNaN(date.getTime())) {
        // Return in YYYY-MM-DD format for backend
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
      }
    } catch (error) {
      console.error("Error formatting date for backend:", error);
    }
    
    return "";
  };

  /* ---------- Fetch rider details ---------- */
  const fetchRiderDetails = async () => {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/riders/${riderId}`,
        {
          headers: {
            Authorization: `Bearer ${getCookie("token")}`,
          },
        }
      );

      if (!res.ok) {
        throw new Error(`Failed to fetch rider: ${res.status}`);
      }

      const data = await res.json();
      const rider = data.data;

      if (!rider) {
        throw new Error("Rider not found");
      }

      console.log("Rider data received:", rider);

      // Format dates from backend
      const formattedDob = formatDateFromBackend(rider.dob);
      const formattedJoiningDate = formatDateFromBackend(rider.joining_date);
      const formattedLicenseExpiry = formatDateFromBackend(rider.license_expiry);

      // Set form data
      setForm({
        full_name: rider.full_name || "",
        mobile: rider.mobile || "",
        alt_mobile: rider.alt_mobile || "",
        email: rider.email || "",
        gender: rider.gender || "",
        dob: formattedDob,
        joining_date: formattedJoiningDate,
        license_expiry: formattedLicenseExpiry,
        profile_photo: null,
        profilePhotoPreview: rider.profile_photo 
          ? `${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${rider.profile_photo}`
          : "",
        country_id: rider.country_id ? String(rider.country_id) : "",
        state_id: rider.state_id ? String(rider.state_id) : "",
        city_id: rider.city_id ? String(rider.city_id) : "",
        post_code: rider.post_code || "",
        present_address: rider.present_address || "",
        working_area: rider.working_area || "",
        warehouse_id: rider.warehouse_id ? String(rider.warehouse_id) : "",
        vehicle_type: rider.vehicle_type || "",
        vehicle_number: rider.vehicle_number || "",
        vehicle_brand: rider.vehicle_brand || "",
        vehicle_model: rider.vehicle_model || "",
        vehicle_color: rider.vehicle_color || "",
        nid_number: rider.nid_number || "",
        nid_front: null,
        nidFrontPreview: rider.nid_front 
          ? `${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${rider.nid_front}`
          : "",
        nid_back: null,
        nidBackPreview: rider.nid_back 
          ? `${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${rider.nid_back}`
          : "",
        driving_license: rider.driving_license || "",
        license_image: null,
        licenseImagePreview: rider.license_image 
          ? `${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${rider.license_image}`
          : "",
        status: rider.status ? String(rider.status) : "1",
      });

      return rider; // Return rider data

    } catch (error) {
      console.error("Error fetching rider details:", error);
      toast.error("Failed to load rider details");
      throw error;
    }
  };

  /* ---------- Load initial data ---------- */
  useEffect(() => {
    const loadInitialData = async () => {
      try {
        // Step 1: Load countries and warehouses first
        console.log("Loading countries and warehouses...");
        
        const [countriesData, warehousesData] = await Promise.all([
          fetchData("countries"),
          fetchWarehouses(),
        ]);
        
        console.log("Countries loaded:", countriesData.length);
        console.log("Warehouses loaded:", warehousesData.length);
        
        setCountries(countriesData);
        setWarehouseOptions(warehousesData);
        
        // Step 2: Now fetch rider details
        console.log("Fetching rider details...");
        const rider = await fetchRiderDetails();
        
        // Step 3: Set dropdown selections AFTER all data is loaded
        console.log("Setting dropdown selections with loaded data...");
        
        // Set country
        if (rider.country_id && countriesData.length > 0) {
          const country = countriesData.find(c => c.value === String(rider.country_id));
          console.log("Setting country:", country);
          if (country) {
            setSelectedCountry(country);
          }
        }

        // Set warehouse
        if (rider.warehouse_id && warehousesData.length > 0) {
          const warehouse = warehousesData.find(w => w.value === String(rider.warehouse_id));
          console.log("Setting warehouse:", warehouse);
          if (warehouse) {
            setSelectedWarehouse(warehouse);
          }
        }

        setLoading(false);

      } catch (error) {
        console.error("Error loading initial data:", error);
        toast.error("Failed to load data");
        setLoading(false);
      }
    };
    
    loadInitialData();
  }, []);

  /* ---------- Load states when form.country_id changes ---------- */
  useEffect(() => {
    const loadStatesAndSetSelection = async () => {
      if (form.country_id) {
        console.log("Loading states for country_id:", form.country_id);
        const statesData = await fetchData("states", { 
          country_id: form.country_id 
        });
        setStates(statesData);
        
        // If rider has a state, select it
        if (form.state_id) {
          const state = statesData.find(s => s.value === form.state_id);
          if (state) {
            setSelectedState(state);
            
            // Now load cities for this state
            const citiesData = await fetchData("cities", { 
              state_id: form.state_id 
            });
            setCities(citiesData);
            
            // If rider has a city, select it
            if (form.city_id) {
              const city = citiesData.find(c => c.value === form.city_id);
              if (city) {
                setSelectedCity(city);
              }
            }
          }
        }
      } else {
        setStates([]);
        setSelectedState(null);
        setCities([]);
        setSelectedCity(null);
      }
    };

    loadStatesAndSetSelection();
  }, [form.country_id]);

  /* ---------- Handle country change ---------- */
  const handleCountryChange = async (selected: OptionType | null) => {
    setSelectedCountry(selected);
    setSelectedState(null);
    setSelectedCity(null);
    setStates([]);
    setCities([]);
    
    const countryId = selected?.value || "";
    
    setForm(prev => ({
      ...prev,
      country_id: countryId,
      state_id: "",
      city_id: "",
    }));

    // Load new states
    if (countryId) {
      const statesData = await fetchData("states", { country_id: countryId });
      setStates(statesData);
    }
  };

  /* ---------- Handle state change ---------- */
  const handleStateChange = async (selected: OptionType | null) => {
    setSelectedState(selected);
    setSelectedCity(null);
    setCities([]);
    
    const stateId = selected?.value || "";
    
    setForm(prev => ({
      ...prev,
      state_id: stateId,
      city_id: "",
    }));

    // Load new cities
    if (stateId) {
      const citiesData = await fetchData("cities", { state_id: stateId });
      setCities(citiesData);
    }
  };

  /* ---------- Handle city change ---------- */
  const handleCityChange = (selected: OptionType | null) => {
    setSelectedCity(selected);
    
    setForm(prev => ({
      ...prev,
      city_id: selected?.value || "",
    }));
  };

  /* ---------- Handle warehouse change ---------- */
  const handleWarehouseChange = (selected: OptionType | null) => {
    setSelectedWarehouse(selected);
    
    setForm(prev => ({
      ...prev,
      warehouse_id: selected?.value || "",
    }));
  };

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
    if (!range || !range.startDate) {
      setForm(prev => ({ ...prev, [field]: "" }));
      return;
    }
    
    const date = new Date(range.startDate);
    if (!isNaN(date.getTime())) {
      // Format date as YYYY-MM-DD
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      const formattedDate = `${year}-${month}-${day}`;
      
      setForm(prev => ({ 
        ...prev, 
        [field]: formattedDate 
      }));
    } else {
      setForm(prev => ({ ...prev, [field]: "" }));
    }
  };

  /* ---------- UPDATE RIDER ---------- */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    const formData = new FormData();

    // Add all non-file fields
    const formFields = [
      'full_name', 'mobile', 'alt_mobile', 'email', 'gender',
      'dob', 'joining_date', 'license_expiry',
      'country_id', 'state_id', 'city_id',
      'post_code', 'present_address', 'working_area', 'warehouse_id',
      'vehicle_type', 'vehicle_number', 'vehicle_brand', 'vehicle_model', 'vehicle_color',
      'nid_number', 'driving_license',
      'status'
    ];

    formFields.forEach(field => {
      const key = field as keyof RiderFormType;
      const value = form[key];
      
      // Handle empty strings for optional fields
      if (value !== undefined && value !== null) {
        // Convert to string
        const stringValue = String(value);
        
        // For date fields, format properly
        if (['dob', 'joining_date', 'license_expiry'].includes(field)) {
          if (stringValue.trim() !== '') {
            const formattedDate = formatDateForBackend(stringValue);
            if (formattedDate) {
              formData.append(field, formattedDate);
            } else {
              formData.append(field, '');
            }
          } else {
            formData.append(field, '');
          }
        }
        // For optional fields that can be empty
        else if (['alt_mobile', 'email', 'post_code', 'present_address', 
                 'working_area', 'vehicle_brand', 'vehicle_model', 
                 'vehicle_color', 'nid_number', 'driving_license'].includes(field)) {
          formData.append(field, stringValue);
        } 
        // For required fields (skip if empty)
        else if (stringValue !== '') {
          formData.append(field, stringValue);
        }
      }
    });

    // Handle file fields - only append if new file is selected
    const fileFields = ['profile_photo', 'nid_front', 'nid_back', 'license_image'] as const;
    
    fileFields.forEach(field => {
      const fileValue = form[field];
      if (fileValue instanceof File) {
        formData.append(field, fileValue);
      }
    });

    // For debugging - log what's being sent
    console.log('Form data being sent:');
    console.log('Form data:', form);
    for (let pair of formData.entries()) {
      console.log(`${pair[0]}: ${pair[1] instanceof File ? '[File]' : pair[1]}`);
    }

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/riders/${riderId}`,
        {
          method: "PUT",
          body: formData,
          headers: {
            Authorization: `Bearer ${getCookie("token")}`,
          },
        }
      );

      const data = await res.json();
      
      if (!res.ok) {
        console.error('Backend error response:', data);
        throw new Error(data?.error || data?.message || "Failed to update rider");
      }

      toast.success("Rider updated successfully!");
      
      // Redirect to view page after a short delay
      setTimeout(() => {
        router.push(`/admin/riders/list`);
        router.refresh();
      }, 1000);
      
    } catch (error: any) {
      console.error('Update Error:', error);
      toast.error(error.message || "Failed to update rider");
    } finally {
      setSubmitting(false);
    }
  };

  /* ---------- LOADING STATE ---------- */
  if (loading) {
    return (
      <div className="container-fluid py-4">
        <div className="row">
          <div className="col-lg-10 mx-auto">
            <div className="card">
              <div className="card-body text-center py-5">
                <div className="spinner-border text-primary mb-3" role="status">
                  <span className="visually-hidden">Loading...</span>
                </div>
                <p className="text-muted mb-0">Loading rider details...</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container-fluid">
      {/* Breadcrumb Navigation */}
      

      <div className="row">
        <div className="col-lg-10 mx-auto">
          <div className="card border-0 shadow-sm">
            {/* Card Header */}
            <div className="card-header bg-white py-3">
              <div className="d-flex justify-content-between align-items-center w-100">
                <div className="d-flex align-items-center">
                  <div className="bg-primary bg-opacity-10 p-2 rounded-circle me-3">
                    <User className="text-primary" size={24} />
                  </div>
                  <div>
                    <h5 className="mb-0 fw-semibold">
                      Edit Rider: {form.full_name}
                    </h5>
                    
                  </div>
                </div>
                <div className="d-flex gap-2">
                  <Link
                    href={`/admin/riders/list`}
                    className="btn xbtn-outline-secondary btn-sm"
                  >
                    <ArrowLeft size={16} className="me-1" />
                    Back to View
                  </Link>
                </div>
              </div>
            </div>

            <div className="card-body">
              <form onSubmit={handleSubmit}>
                
                {/* SECTION 1: Basic Information */}
                <div className="card mb-4 border">
                  <div className="card-header bg-light">
                    <h6 className="mb-0 fw-semibold">Basic Information</h6>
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
                      <label className="col-md-3 col-form-label">Email<span className="text-danger">*</span></label>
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
                        <div className="d-flex align-items-center gap-2">
                          {/* <input 
                            type="date" 
                            className="form-control" 
                            name="dob" 
                            value={form.dob}
                            onChange={handleChange}
                          /> */}
                          <DateRangePicker
                            value={form.dob ? { startDate: form.dob } : null}
                            onChange={handleDateChange('dob')}
                            mode="single"
                          />
                        </div>
                        {form.dob && (
                          <small className="text-muted mt-1 d-block">
                            Selected: {form.dob}
                          </small>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* SECTION 2: Profile Photo */}
                <div className="card mb-4 border">
                  <div className="card-header bg-light">
                    <h6 className="mb-0 fw-semibold">Profile Photo</h6>
                  </div>
                  <div className="card-body">
                    <div className="row mb-3">
                      <label className="col-md-3 col-form-label">Profile Picture</label>
                      <div className="col-md-9">
                        <div className="mb-3">
                          {form.profilePhotoPreview && (
                            <div className="position-relative d-inline-block me-3">
                              <img 
                                src={form.profilePhotoPreview} 
                                width={120} 
                                height={120}
                                className="rounded-circle border object-fit-cover" 
                                alt="Profile Preview"
                              />
                              <button 
                                type="button" 
                                className="btn btn-danger btn-sm position-absolute top-0 end-0"
                                onClick={() => handleDeleteFile("profile_photo")}
                                style={{ transform: 'translate(30%, -30%)' }}
                              >
                                <X size={12} />
                              </button>
                            </div>
                          )}
                        </div>
                        <input 
                          type="file" 
                          name="profile_photo" 
                          className="form-control" 
                          onChange={handleChange} 
                          ref={profilePhotoRef}
                          accept="image/*"
                        />
                        <small className="text-muted">Leave empty to keep current photo</small>
                      </div>
                    </div>
                  </div>
                </div>

                {/* SECTION 3: Address Information */}
                <div className="card mb-4 border">
                  <div className="card-header bg-light">
                    <h6 className="mb-0 fw-semibold">Address Information</h6>
                  </div>
                  <div className="card-body">
                    <div className="row mb-3">
                      <label className="col-md-3 col-form-label">Country <span className="text-danger">*</span></label>
                      <div className="col-md-9">
                        <Select
                          options={countries}
                          value={selectedCountry}
                          onChange={handleCountryChange}
                          isClearable
                          required
                          placeholder="Select Country"
                        />
                        {selectedCountry && (
                          <small className="text-muted mt-1 d-block">
                            Selected: {selectedCountry.label}
                          </small>
                        )}
                      </div>
                    </div>

                    <div className="row mb-3">
                      <label className="col-md-3 col-form-label">State <span className="text-danger">*</span></label>
                      <div className="col-md-9">
                        <Select
                          options={states}
                          value={selectedState}
                          onChange={handleStateChange}
                          isClearable
                          required
                          placeholder={states.length ? "Select State" : selectedCountry ? "Loading states..." : "Select Country First"}
                          isDisabled={!selectedCountry}
                        />
                        {selectedState && (
                          <small className="text-muted mt-1 d-block">
                            Selected: {selectedState.label}
                          </small>
                        )}
                      </div>
                    </div>

                    <div className="row mb-3">
                      <label className="col-md-3 col-form-label">City <span className="text-danger">*</span></label>
                      <div className="col-md-9">
                        <Select
                          options={cities}
                          value={selectedCity}
                          onChange={handleCityChange}
                          isClearable
                          required
                          placeholder={cities.length ? "Select City" : selectedState ? "Loading cities..." : "Select State First"}
                          isDisabled={!selectedState}
                        />
                        {selectedCity && (
                          <small className="text-muted mt-1 d-block">
                            Selected: {selectedCity.label}
                          </small>
                        )}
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
                <div className="card mb-4 border">
                  <div className="card-header bg-light">
                    <h6 className="mb-0 fw-semibold">Work Information</h6>
                  </div>
                  <div className="card-body">
                    <div className="row mb-3">
                      <label className="col-md-3 col-form-label">Joining Date</label>
                      <div className="col-md-9">
                        <div className="d-flex align-items-center gap-2">
                          {/* <input 
                            type="date" 
                            className="form-control" 
                            name="joining_date" 
                            value={form.joining_date}
                            onChange={handleChange}
                          /> */}
                          <DateRangePicker
                            value={form.joining_date ? { startDate: form.joining_date } : null}
                            onChange={handleDateChange('joining_date')}
                            mode="single"
                          />
                        </div>
                        {form.joining_date && (
                          <small className="text-muted mt-1 d-block">
                            Selected: {form.joining_date}
                          </small>
                        )}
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
                      <label className="col-md-3 col-form-label">Warehouse <span className="text-danger">*</span></label>
                      <div className="col-md-9">
                        <Select
                          options={warehouseOptions}
                          value={selectedWarehouse}
                          onChange={handleWarehouseChange}
                          isClearable
                          required
                          placeholder="Select Warehouse"
                        />
                        {selectedWarehouse && (
                          <small className="text-muted mt-1 d-block">
                            Selected: {selectedWarehouse.label}
                          </small>
                        )}
                      </div>
                    </div>

                    <div className="row mb-3">
                      <label className="col-md-3 col-form-label">Status</label>
                      <div className="col-md-9">
                        <select 
                          className="form-control" 
                          name="status" 
                          value={form.status}
                          onChange={handleChange}
                        >
                          <option value="1">Active</option>
                          <option value="0">Inactive</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>

                {/* SECTION 5: Vehicle Information */}
                <div className="card mb-4 border">
                  <div className="card-header bg-light">
                    <h6 className="mb-0 fw-semibold">Vehicle Information</h6>
                  </div>
                  <div className="card-body">
                    <div className="row mb-3">
                      <label className="col-md-3 col-form-label">Vehicle Type *</label>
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
                      <label className="col-md-3 col-form-label">Vehicle Number *</label>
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
                <div className="card mb-4 border">
                  <div className="card-header bg-light">
                    <h6 className="mb-0 fw-semibold">Documents</h6>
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
                        <div className="mb-3">
                          {form.nidFrontPreview && (
                            <div className="position-relative d-inline-block me-3">
                              <img 
                                src={form.nidFrontPreview} 
                                width={150} 
                                className="rounded border" 
                                alt="NID Front Preview"
                              />
                              <button 
                                type="button" 
                                className="btn btn-danger btn-sm position-absolute top-0 end-0"
                                onClick={() => handleDeleteFile("nid_front")}
                                style={{ transform: 'translate(30%, -30%)' }}
                              >
                                <X size={12} />
                              </button>
                            </div>
                          )}
                        </div>
                        <input 
                          type="file" 
                          name="nid_front" 
                          className="form-control" 
                          onChange={handleChange} 
                          ref={nidFrontRef}
                          accept="image/*"
                        />
                        <small className="text-muted">Leave empty to keep current file</small>
                      </div>
                    </div>

                    <div className="row mb-3">
                      <label className="col-md-3 col-form-label">NID Back Side</label>
                      <div className="col-md-9">
                        <div className="mb-3">
                          {form.nidBackPreview && (
                            <div className="position-relative d-inline-block me-3">
                              <img 
                                src={form.nidBackPreview} 
                                width={150} 
                                className="rounded border" 
                                alt="NID Back Preview"
                              />
                              <button 
                                type="button" 
                                className="btn btn-danger btn-sm position-absolute top-0 end-0"
                                onClick={() => handleDeleteFile("nid_back")}
                                style={{ transform: 'translate(30%, -30%)' }}
                              >
                                <X size={12} />
                              </button>
                            </div>
                          )}
                        </div>
                        <input 
                          type="file" 
                          name="nid_back" 
                          className="form-control" 
                          onChange={handleChange} 
                          ref={nidBackRef}
                          accept="image/*"
                        />
                        <small className="text-muted">Leave empty to keep current file</small>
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
                        <div className="d-flex align-items-center gap-2">
                          {/* <input 
                            type="date" 
                            className="form-control" 
                            name="license_expiry" 
                            value={form.license_expiry}
                            onChange={handleChange}
                          /> */}
                          <DateRangePicker
                            value={form.license_expiry ? { startDate: form.license_expiry } : null}
                            onChange={handleDateChange('license_expiry')}
                            mode="single"
                          />
                        </div>
                        {form.license_expiry && (
                          <small className="text-muted mt-1 d-block">
                            Selected: {form.license_expiry}
                          </small>
                        )}
                      </div>
                    </div>

                    <div className="row mb-3">
                      <label className="col-md-3 col-form-label">License Image</label>
                      <div className="col-md-9">
                        <div className="mb-3">
                          {form.licenseImagePreview && (
                            <div className="position-relative d-inline-block me-3">
                              <img 
                                src={form.licenseImagePreview} 
                                width={150} 
                                className="rounded border" 
                                alt="License Preview"
                              />
                              <button 
                                type="button" 
                                className="btn btn-danger btn-sm position-absolute top-0 end-0"
                                onClick={() => handleDeleteFile("license_image")}
                                style={{ transform: 'translate(30%, -30%)' }}
                              >
                                <X size={12} />
                              </button>
                            </div>
                          )}
                        </div>
                        <input 
                          type="file" 
                          name="license_image" 
                          className="form-control" 
                          onChange={handleChange} 
                          ref={licenseImageRef}
                          accept="image/*"
                        />
                        <small className="text-muted">Leave empty to keep current file</small>
                      </div>
                    </div>
                  </div>
                </div>

                

                {/* Form Actions */}
                <div className="d-flex justify-content-end gap-3 mt-4 pt-3 border-top">
                  <Link
                    href={`/admin/riders/${riderId}/view`}
                    className="btn btn-outline-secondary px-4"
                    type="button"
                  >
                    Cancel
                  </Link>
                  <button
                    type="submit"
                    className="btn btn-primary px-4"
                    disabled={submitting}
                  >
                    {submitting ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                        Updating...
                      </>
                    ) : (
                      <>
                        <Save size={16} className="me-2" />
                        Update Rider
                      </>
                    )}
                  </button>
                </div>

              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}