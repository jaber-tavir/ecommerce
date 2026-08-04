"use client";
import { useState, useEffect, useRef } from "react";
import { toast } from "react-toastify";
import { getCookie } from "cookies-next";
import Select from "react-select";

import {
  Edit,
  User,
  Truck,
  CreditCard,
  MapPin,
  Phone,
  Mail,
  Shield,
  FileText,
  Award,
  Calendar,
  Clock,
  Home,
  Briefcase,
  Car,
  Camera,
  Upload,
  ArrowLeft,
  Check,
  X,
  Plus,
  Trash2,
  Lock,
  Eye,
  EyeOff,
  Package,
  Navigation,
  Star,
  DollarSign,
  Settings,
  AlertCircle,
} from "lucide-react";

interface OptionType {
  value: string;
  label: string;
}

interface RiderProfileType {
  // Basic Information
  id: string;
  rider_id: string;
  full_name: string;
  mobile: string;
  alt_mobile: string;
  email: string;
  gender: string;
  dob: string;
  joining_date: string;
  profile_photo: string;
  profile_photo_file: File | null;
  profile_photo_preview: string | null;
  
  // Address Information
  country_id: string;
  state_id: string;
  city_id: string;
  post_code: string;
  present_address: string;
  working_area: string;
  
  // Work Information
  warehouse_id: string;
  warehouse_name: string;
  status: string;
  shift_time: string;
  
  // Vehicle Information
  vehicle_type: string;
  vehicle_number: string;
  vehicle_brand: string;
  vehicle_model: string;
  vehicle_color: string;
  
  // Documents
  nid_number: string;
  nid_front: string;
  nid_front_file: File | null;
  nid_front_preview: string | null;
  nid_back: string;
  nid_back_file: File | null;
  nid_back_preview: string | null;
  driving_license: string;
  license_expiry: string;
  license_image: string;
  license_image_file: File | null;
  license_image_preview: string | null;
  
  // Bank Information - user er modde
  user?: {
    bank_details: Array<{
      id: number;
      bank_name: string;
      account_holder_name: string;
      account_no: string;
      routing_no: string;
      branch_name: string;
      set_primary: boolean;
    }>;
  };
  
  // Emergency Contact
  emergency_contact: {
    name: string;
    phone: string;
    relationship: string;
  };
  
  // Settings
  notifications: {
    order_updates: boolean;
    payment_updates: boolean;
    promotions: boolean;
  };
}

function RiderProfile() {
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("personal-info");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  // File input refs
  const profilePhotoRef = useRef<HTMLInputElement>(null);
  const nidFrontRef = useRef<HTMLInputElement>(null);
  const nidBackRef = useRef<HTMLInputElement>(null);
  const licenseImageRef = useRef<HTMLInputElement>(null);
  
  // Location states
  const [countries, setCountries] = useState<OptionType[]>([]);
  const [states, setStates] = useState<OptionType[]>([]);
  const [cities, setCities] = useState<OptionType[]>([]);
  const [warehouses, setWarehouses] = useState<OptionType[]>([]);
  
  // Password states
  const [passwordData, setPasswordData] = useState({
    new_password: "",
    confirm_password: "",
  });

  const [profile, setProfile] = useState<RiderProfileType>({
    // Basic Information
    id: "",
    rider_id: "RDR-2024-001",
    full_name: "John Doe",
    mobile: "01712345678",
    alt_mobile: "01887654321",
    email: "rider@example.com",
    gender: "male",
    dob: "1990-01-15",
    joining_date: "2023-06-01",
    profile_photo: "",
    profile_photo_file: null,
    profile_photo_preview: null,
    
    // Address Information
    country_id: "19",
    state_id: "325",
    city_id: "554",
    post_code: "1207",
    present_address: "123 Street, Mirpur, Dhaka",
    working_area: "Mirpur, Dhanmondi, Gulshan",
    
    // Work Information
    warehouse_id: "1",
    warehouse_name: "Main Warehouse - Mirpur",
    status: "Active",
    shift_time: "09:00 AM - 06:00 PM",
    
    // Vehicle Information
    vehicle_type: "Motorcycle",
    vehicle_number: "DHA-11-1234",
    vehicle_brand: "Honda",
    vehicle_model: "CB 150",
    vehicle_color: "Red",
    
    // Documents
    nid_number: "1234567890123",
    nid_front: "",
    nid_front_file: null,
    nid_front_preview: null,
    nid_back: "",
    nid_back_file: null,
    nid_back_preview: null,
    driving_license: "DL-123456789",
    license_expiry: "2025-12-31",
    license_image: "",
    license_image_file: null,
    license_image_preview: null,
    
    // Bank Information - user er modde
    user: {
      bank_details: [
        {
          id: 1,
          bank_name: "Dutch Bangla Bank",
          account_holder_name: "John Doe",
          account_no: "1234567890",
          routing_no: "123456",
          branch_name: "Mirpur",
          set_primary: true,
        }
      ],
    },
    
    // Emergency Contact
    emergency_contact: {
      name: "Jane Doe",
      phone: "01711223344",
      relationship: "Spouse",
    },
    
    // Settings
    notifications: {
      order_updates: true,
      payment_updates: true,
      promotions: false,
    },
  });

  const [formData, setFormData] = useState<RiderProfileType>({ ...profile });

  useEffect(() => {
    fetchProfile();
    fetchLocations();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/riders/profile`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getCookie("token")}`,
        },
      });
      
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          setProfile(data.data);
          setFormData(data.data);
        }
      }
    } catch (error) {
      console.error("Error fetching profile:", error);
      toast.error("Failed to fetch profile");
    }
  };

  const fetchLocations = async () => {
    try {
      // Fetch countries
      const countriesRes = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/auth/get/countries`,
        { method: "POST" }
      );
      const countriesData = await countriesRes.json();
      setCountries(countriesData.map((c: any) => ({
        value: c.id,
        label: c.name,
      })));

      // Fetch warehouses
      const warehousesRes = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/auth/get/warehouses`,
        { method: "POST" }
      );
      const warehousesData = await warehousesRes.json();
      setWarehouses(warehousesData.map((w: any) => ({
        value: w.id,
        label: `${w.title} (${w.city?.name})`,
      })));
    } catch (error) {
      console.error("Error fetching locations:", error);
    }
  };

  const fetchStates = async (countryId: string) => {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/auth/get/states`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ country_id: countryId }),
        }
      );
      const statesData = await res.json();
      setStates(statesData.map((s: any) => ({
        value: s.id,
        label: s.name,
      })));
    } catch (error) {
      console.error("Error fetching states:", error);
    }
  };

  const fetchCities = async (stateId: string) => {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/auth/get/cities`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ state_id: stateId }),
        }
      );
      const citiesData = await res.json();
      setCities(citiesData.map((c: any) => ({
        value: c.id,
        label: c.name,
      })));
    } catch (error) {
      console.error("Error fetching cities:", error);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    
    if (name.startsWith("emergency_contact.")) {
      const field = name.split(".")[1];
      setFormData(prev => ({
        ...prev,
        emergency_contact: {
          ...prev.emergency_contact,
          [field]: value,
        },
      }));
    } else if (name.startsWith("notifications.")) {
      const field = name.split(".")[1];
      setFormData(prev => ({
        ...prev,
        notifications: {
          ...prev.notifications,
          [field]: (e.target as HTMLInputElement).checked,
        },
      }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  // Fixed bank account functions
  const handleBankAccountChange = (index: number, field: string, value: string | boolean) => {
    setFormData(prev => ({
      ...prev,
      user: {
        ...prev.user,
        bank_details: prev.user?.bank_details?.map((account, i) =>
          i === index ? { ...account, [field]: value } : account
        ) || [],
      },
    }));
  };

  const setPrimaryAccount = (index: number) => {
    setFormData(prev => ({
      ...prev,
      user: {
        ...prev.user,
        bank_details: prev.user?.bank_details?.map((account, i) => ({
          ...account,
          set_primary: i === index,
        })) || [],
      },
    }));
  };

  const addBankAccount = () => {
    const newAccount = {
      id: Date.now(),
      bank_name: "",
      account_holder_name: "",
      account_no: "",
      routing_no: "",
      branch_name: "",
      set_primary: false,
    };
    
    setFormData(prev => ({
      ...prev,
      user: {
        ...prev.user,
        bank_details: [...(prev.user?.bank_details || []), newAccount],
      },
    }));
  };

  const removeBankAccount = (index: number, data) => {

    console.log('index is',data);

    const currentAccounts = formData.user?.bank_details || [];
    if (currentAccounts.length > 1) {
      setFormData(prev => ({
        ...prev,
        user: {
          ...prev.user,
          bank_details: currentAccounts.filter((_, i) => i !== index),
        },
      }));
    }

    //  setLoading(true);
    // try {
    //   const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/riders/delete-bank-account`, {
    //     method: "POST",
    //     headers: {
    //       "Content-Type": "application/json",
    //       Authorization: `Bearer ${getCookie("token")}`,
    //     },
    //     body: JSON.stringify(data),
    //   });

    //   const data = await res.json();
    //   if (data.success) {
    //     toast.success("Password updated successfully");
    //     setPasswordData({
    //       new_password: "",
    //       confirm_password: "",
    //     });
    //   } else {
    //     toast.error(data.error || "Failed to update password");
    //   }
    // } catch (error) {
    //   toast.error("Failed to update password");
    // } finally {
    //   setLoading(false);
    // }
  };

  const handleFileChange = (field: string, file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      setFormData(prev => ({
        ...prev,
        [`${field}_preview`]: e.target?.result as string,
        [`${field}_file`]: file,
      }));
    };
    reader.readAsDataURL(file);
  };

  const removeFile = (field: string) => {
    setFormData(prev => ({
      ...prev,
      [`${field}_preview`]: null,
      [`${field}_file`]: null,
    }));
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setPasswordData(prev => ({ ...prev, [name]: value }));
  };

  const updatePassword = async () => {
    if (passwordData.new_password !== passwordData.confirm_password) {
      toast.error("Passwords do not match");
      return;
    }
    
    if (passwordData.new_password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/riders/change-password`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getCookie("token")}`,
        },
        body: JSON.stringify(passwordData),
      });

      const data = await res.json();
      if (data.success) {
        toast.success("Password updated successfully");
        setPasswordData({
          new_password: "",
          confirm_password: "",
        });
      } else {
        toast.error(data.error || "Failed to update password");
      }
    } catch (error) {
      toast.error("Failed to update password");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setLoading(true);
    
    const formDataToSend = new FormData();
    
    // Append basic info

    console.log('formData is',formData)

    Object.keys(formData).forEach(key => {
      if (key.includes("_file") || key.includes("_preview")) return;
      
      if (key === "emergency_contact") {
        formDataToSend.append("emergency_contact", JSON.stringify(formData.emergency_contact));
      } else if (key === "user") {
        formDataToSend.append("user", JSON.stringify(formData.user));
        formDataToSend.append("bank_details", JSON.stringify(formData.user.bank_details));
        formDataToSend.append("bank_details", JSON.stringify(formData.user.bank_details));
      } else if (key === "notifications") {
        formDataToSend.append("notifications", JSON.stringify(formData.notifications));
      } else {
        const value = formData[key as keyof RiderProfileType];
        if (value !== null && value !== undefined) {
          formDataToSend.append(key, String(value));
            console.log('value,key',value,key);
        }
      }
    });
    
    // Append files
    if (formData.profile_photo_file) {
      formDataToSend.append("profile_photo", formData.profile_photo_file);
    }
    if (formData.nid_front_file) {
      formDataToSend.append("nid_front", formData.nid_front_file);
    }
    if (formData.nid_back_file) {
      formDataToSend.append("nid_back", formData.nid_back_file);
    }
    if (formData.license_image_file) {
      formDataToSend.append("license_image", formData.license_image_file);
    }

    console.log('ddssssss formDataToSend',formDataToSend,formData);

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/riders/profile/update`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${getCookie("token")}`,
        },
        body: formDataToSend,
      });

      const data = await res.json();
      if (data.success) {
        toast.success("Profile updated successfully");
        setProfile(formData);
        setIsEditing(false);
      } else {
        toast.error(data.error || "Failed to update profile");
      }
    } catch (error) {
      toast.error("Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setFormData({ ...profile });
    setIsEditing(false);
  };

  let tabs;

  if (isEditing) {
    tabs = [
      { id: "personal-info", label: "Personal Info", icon: <User size={16} /> },
      { id: "bank-info", label: "Bank Info", icon: <CreditCard size={16} /> },
      { id: "security", label: "Security", icon: <Shield size={16} /> },
    ];
  } else {
    tabs = [
      { id: "personal-info", label: "Personal Info", icon: <User size={16} /> },
      { id: "work-info", label: "Work Info", icon: <Briefcase size={16} /> },
      { id: "vehicle", label: "Vehicle", icon: <Car size={16} /> },
      { id: "documents", label: "Documents", icon: <FileText size={16} /> },
      { id: "bank-info", label: "Bank Info", icon: <CreditCard size={16} /> },
      { id: "security", label: "Security", icon: <Shield size={16} /> },
      { id: "settings", label: "Settings", icon: <Settings size={16} /> },
    ];
  }

  console.log('activeTab',activeTab)

  // View Mode
  if (!isEditing) {
    return (
      <div className="container-fluid">
        {/* Header Section */}
        <div className="row mb-4">
          <div className="col-12">
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <h4 className="fw-bold text-dark mb-1">Rider Profile</h4>
                <p className="text-muted mb-0">Manage your account and preferences</p>
              </div>
             <button
              className="btn btn-primary px-4 py-2 d-flex align-items-center shadow-sm"
              onClick={() => {
                setIsEditing(true);
                setActiveTab("personal-info");
              }}
              style={{ borderRadius: "12px", transition: "all 0.3s ease" }}
            >
              <Edit size={18} className="me-2" />
              Edit Profile
            </button>

            </div>
          </div>
        </div>

        {/* Profile Header Card */}
        <div
          className="card border-0 shadow-sm mb-4"
          style={{ borderRadius: "16px" }}
        >
          <div className="card-body p-4">
            <div className="d-flex align-items-center">
              <div className="position-relative" style={{ width: "100px", height: "100px" }}>
                <img
                  src={`${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${profile.profile_photo}`}
                  alt={profile.full_name}
                  className="rounded-circle border border-light shadow w-100 h-100 object-fit-cover"
                />
                <div
                  className="position-absolute bottom-0 end-0 bg-success rounded-circle p-2"
                  style={{ width: "20px", height: "20px" }}
                ></div>
              </div>
              <div className="ms-4">
                <h5 className="fw-bold text-dark mb-1">{profile.full_name}</h5>
                <p className="text-primary fw-medium mb-1 fs-6">
                  Rider ID: {profile.rider_id}
                </p>
                <div className="d-flex flex-wrap gap-2 mb-2">
                  <span className={`badge ${profile.status === 1 ? "bg-success" : "bg-danger"} px-3 py-2`}>
                    {profile.status ===1? "Active" : "Inactive"}
                  </span>
                  <span className="badge bg-info px-3 py-2">
                    <Truck size={12} className="me-1" />
                    {profile.vehicle_type}
                  </span>
                  <span className="badge bg-warning px-3 py-2">
                    {profile.vehicle_number}
                  </span>
                </div>
                <div className="d-flex gap-3 flex-wrap">
                  <span className="badge bg-light text-dark px-3 py-2">
                    <Mail size={14} className="me-1" />
                    {profile.email}
                  </span>
                  <span className="badge bg-light text-dark px-3 py-2">
                    <Phone size={14} className="me-1" />
                    {profile.mobile}
                  </span>
                  <span className="badge bg-light text-dark px-3 py-2">
                    <MapPin size={14} className="me-1" />
                    {profile.working_area}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs Navigation */}
        <div className="row mb-4">
          <div className="col-12">
            <nav className="nav nav-pills nav-fill bg-light rounded-3 p-1">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  className={`nav-link rounded-3 px-3 py-2 fw-medium d-flex align-items-center justify-content-center ${
                    activeTab === tab.id
                      ? "active bg-white text-primary shadow-sm"
                      : "text-muted"
                  }`}
                  onClick={() => setActiveTab(tab.id)}
                  style={{
                    border: "none",
                    transition: "all 0.3s ease",
                    fontSize: "0.85rem",
                    gap: "6px",
                  }}
                >
                  {tab.icon}
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Tab Content */}
        <div className="row g-4">
          {/* Personal Info Tab */}
          {activeTab === "personal-info" && (
            <>
              <div className="col-lg-6">
                <div className="card h-100 border-0 shadow-sm" style={{ borderRadius: "16px" }}>
                  <div className="card-header bg-transparent border-0 p-4 pb-0">
                    <div className="d-flex align-items-center">
                      <div className="bg-primary bg-opacity-10 p-3 rounded-circle me-3">
                        <User size={24} className="text-primary" />
                      </div>
                      <div>
                        <h6 className="fw-bold mb-1">Personal Information</h6>
                        <p className="text-muted small mb-0">Your basic details</p>
                      </div>
                    </div>
                  </div>
                  <div className="card-body p-4">
                    <div className="row g-3">
                      {[
                        { label: "Full Name", value: profile.full_name, icon: <User size={14} /> },
                        { label: "Mobile", value: profile.mobile, icon: <Phone size={14} /> },
                        { label: "Alternate Mobile", value: profile.alt_mobile || "N/A", icon: <Phone size={14} /> },
                        { label: "Email", value: profile.email, icon: <Mail size={14} /> },
                        { label: "Gender", value: profile.gender, icon: <User size={14} /> },
                        { label: "Date of Birth", value: new Date(profile.dob).toLocaleDateString(), icon: <Calendar size={14} /> },
                        { label: "Joining Date", value: new Date(profile.joining_date).toLocaleDateString(), icon: <Calendar size={14} /> },
                      ].map((item, index) => (
                        <div key={index} className="col-12">
                          <div className="d-flex align-items-center border-start border-3 border-primary ps-3 py-2">
                            <div className="text-primary me-3">{item.icon}</div>
                            <div>
                              <small className="text-muted d-block">{item.label}</small>
                              <div className="fw-medium text-dark">{item.value}</div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="col-lg-6">
                <div className="card h-100 border-0 shadow-sm" style={{ borderRadius: "16px" }}>
                  <div className="card-header bg-transparent border-0 p-4 pb-0">
                    <div className="d-flex align-items-center">
                      <div className="bg-success bg-opacity-10 p-3 rounded-circle me-3">
                        <Home size={24} className="text-success" />
                      </div>
                      <div>
                        <h6 className="fw-bold mb-1">Address Information</h6>
                        <p className="text-muted small mb-0">Your location details</p>
                      </div>
                    </div>
                  </div>
                  <div className="card-body p-4">
                    <div className="row g-3">
                      {[
                        { label: "Present Address", value: profile.present_address, icon: <MapPin size={14} /> },
                        { label: "Working Area", value: profile.working_area, icon: <Navigation size={14} /> },
                        { label: "Postal Code", value: profile.post_code || "N/A", icon: <MapPin size={14} /> },
                      ].map((item, index) => (
                        <div key={index} className="col-12">
                          <div className="d-flex align-items-center border-start border-3 border-success ps-3 py-2">
                            <div className="text-success me-3">{item.icon}</div>
                            <div>
                              <small className="text-muted d-block">{item.label}</small>
                              <div className="fw-medium text-dark">{item.value}</div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* Work Info Tab */}
          {activeTab === "work-info" && (
            <div className="col-12">
              <div className="card border-0 shadow-sm" style={{ borderRadius: "16px" }}>
                <div className="card-header bg-transparent border-0 p-4 pb-0">
                  <div className="d-flex align-items-center">
                    <div className="bg-warning bg-opacity-10 p-3 rounded-circle me-3">
                      <Briefcase size={24} className="text-warning" />
                    </div>
                    <div>
                      <h6 className="fw-bold mb-1">Work Information</h6>
                      <p className="text-muted small mb-0">Your work and performance details</p>
                    </div>
                  </div>
                </div>
                <div className="card-body p-4">
                  <div className="row g-4">
                    <div className="col-md-4">
                      <div className="card bg-light border-0 h-100">
                        <div className="card-body text-center">
                          <div className="bg-primary bg-opacity-10 p-3 rounded-circle d-inline-flex mb-3">
                            <Package size={24} className="text-primary" />
                          </div>
                          <h3 className="fw-bold text-dark mb-2">245</h3>
                          <p className="text-muted mb-0">Total Deliveries</p>
                        </div>
                      </div>
                    </div>
                    <div className="col-md-4">
                      <div className="card bg-light border-0 h-100">
                        <div className="card-body text-center">
                          <div className="bg-success bg-opacity-10 p-3 rounded-circle d-inline-flex mb-3">
                            <Award size={24} className="text-success" />
                          </div>
                          <h3 className="fw-bold text-dark mb-2">98%</h3>
                          <p className="text-muted mb-0">Success Rate</p>
                        </div>
                      </div>
                    </div>
                    <div className="col-md-4">
                      <div className="card bg-light border-0 h-100">
                        <div className="card-body text-center">
                          <div className="bg-warning bg-opacity-10 p-3 rounded-circle d-inline-flex mb-3">
                            <Star size={24} className="text-warning" />
                          </div>
                          <h3 className="fw-bold text-dark mb-2">4.7</h3>
                          <p className="text-muted mb-0">Avg. Rating</p>
                        </div>
                      </div>
                    </div>

                    <div className="col-12">
                      <hr />
                      <div className="row g-3">
                        {[
                          { label: "Warehouse", value: profile?.warehouse?.title, icon: <Home size={14} /> },
                          { label: "Status", value: profile.status ===1 ? "Active" : "Inactive", icon: <Award size={14} /> },
                        ].map((item, index) => (
                          <div key={index} className="col-md-4">
                            <div className="d-flex align-items-center border-start border-3 border-warning ps-3 py-2 h-100">
                              <div className="text-warning me-3">{item.icon}</div>
                              <div>
                                <small className="text-muted d-block">{item.label}</small>
                                <div className="fw-medium text-dark">{item.value}</div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Vehicle Tab */}
          {activeTab === "vehicle" && (
            <div className="col-12">
              <div className="card border-0 shadow-sm" style={{ borderRadius: "16px" }}>
                <div className="card-header bg-transparent border-0 p-4 pb-0">
                  <div className="d-flex align-items-center">
                    <div className="bg-danger bg-opacity-10 p-3 rounded-circle me-3">
                      <Car size={24} className="text-danger" />
                    </div>
                    <div>
                      <h6 className="fw-bold mb-1">Vehicle Information</h6>
                      <p className="text-muted small mb-0">Your vehicle details</p>
                    </div>
                  </div>
                </div>
                <div className="card-body p-4">
                  <div className="row g-4">
                    {[
                      { label: "Vehicle Type", value: profile.vehicle_type, icon: <Car size={14} /> },
                      { label: "Vehicle Number", value: profile.vehicle_number, icon: <Truck size={14} /> },
                      { label: "Brand", value: profile.vehicle_brand, icon: <Award size={14} /> },
                      { label: "Model", value: profile.vehicle_model, icon: <Car size={14} /> },
                      { label: "Color", value: profile.vehicle_color, icon: <Car size={14} /> },
                    ].map((item, index) => (
                      <div key={index} className="col-md-6 col-lg-4">
                        <div className="d-flex align-items-center border-start border-3 border-danger ps-3 py-3 bg-light rounded-3 h-100">
                          <div className="text-danger me-3">{item.icon}</div>
                          <div>
                            <small className="text-muted d-block">{item.label}</small>
                            <div className="fw-medium text-dark">{item.value}</div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Documents Tab */}
          {activeTab === "documents" && (
            <div className="col-12">
              <div className="card border-0 shadow-sm" style={{ borderRadius: "16px" }}>
                <div className="card-header bg-transparent border-0 p-4 pb-0">
                  <div className="d-flex align-items-center">
                    <div className="bg-info bg-opacity-10 p-3 rounded-circle me-3">
                      <FileText size={24} className="text-info" />
                    </div>
                    <div>
                      <h6 className="fw-bold mb-1">Documents</h6>
                      <p className="text-muted small mb-0">Your identification documents</p>
                    </div>
                  </div>
                </div>
                <div className="card-body p-4">
                  <div className="row g-4">
                    <div className="col-md-6">
                      <div className="card border-2 border-info">
                        <div className="card-body">
                          <h6 className="fw-bold mb-3">NID Information</h6>
                          <div className="mb-3">
                            <small className="text-muted d-block">NID Number</small>
                            <div className="fw-medium">{profile.nid_number}</div>
                          </div>
                          <div className="row g-2">
                            <div className="col-6">
                              <div className="border rounded p-2 text-center">
                                <small className="text-muted d-block">Front Side</small>
                                {profile.nid_front_preview || profile.nid_front ? (
                                  <img
                                    src={`${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${profile.nid_front}`}
                                    alt="NID Front"
                                    className="img-fluid rounded mt-2"
                                    style={{ maxHeight: "100px" }}
                                  />
                                ) : (
                                  <div className="text-muted py-4">No Image</div>
                                )}
                              </div>
                            </div>
                            <div className="col-6">
                              <div className="border rounded p-2 text-center">
                                <small className="text-muted d-block">Back Side</small>
                                {profile.nid_back_preview || profile.nid_back ? (
                                  <img
                                    src={`${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${profile.nid_back}`}
                                    alt="NID Back"
                                    className="img-fluid rounded mt-2"
                                    style={{ maxHeight: "100px" }}
                                  />
                                ) : (
                                  <div className="text-muted py-4">No Image</div>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="card border-2 border-primary">
                        <div className="card-body">
                          <h6 className="fw-bold mb-3">Driving License</h6>
                          <div className="mb-3">
                            <small className="text-muted d-block">License Number</small>
                            <div className="fw-medium">{profile.driving_license}</div>
                          </div>
                          <div className="mb-3">
                            <small className="text-muted d-block">Expiry Date</small>
                            <div className="fw-medium">
                              {new Date(profile.license_expiry).toLocaleDateString()}
                            </div>
                          </div>
                          <div className="border rounded p-2 text-center">
                            <small className="text-muted d-block">License Image</small>
                            {profile.license_image_preview || profile.license_image ? (
                              <img
                                src={`${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${profile.license_image}`}
                                alt="Driving License"
                                className="img-fluid rounded mt-2"
                                style={{ maxHeight: "100px" }}
                              />
                            ) : (
                              <div className="text-muted py-4">No Image</div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Bank Info Tab */}
          {activeTab === "bank-info" && (
            <div className="col-12">
              <div className="card border-0 shadow-sm" style={{ borderRadius: "16px" }}>
                <div className="card-header bg-transparent border-0 p-4 pb-0">
                  <div className="d-flex align-items-center">
                    <div className="bg-success bg-opacity-10 p-3 rounded-circle me-3">
                      <CreditCard size={24} className="text-success" />
                    </div>
                    <div>
                      <h6 className="fw-bold mb-1">Bank Information</h6>
                      <p className="text-muted small mb-0">Your bank account details</p>
                    </div>
                  </div>
                </div>
                <div className="card-body p-4">
                  <div className="row g-4">
                    {profile.user?.bank_details?.map((account, index) => (
                      <div key={index} className="col-md-6">
                        <div className={`card h-100 ${account.set_primary ? "border-2 border-success" : "border"}`}>
                          <div className="card-body">
                            <div className="d-flex justify-content-between align-items-start mb-3">
                              <div>
                                <h6 className="fw-bold mb-1">{account.bank_name}</h6>
                              </div>
                              {account.set_primary && (
                                <span className="badge bg-success">Primary</span>
                              )}
                            </div>
                            <div className="mb-2">
                              <small className="text-muted d-block">Account Holder</small>
                              <div className="fw-medium">{account.account_holder_name}</div>
                            </div>
                            <div className="mb-2">
                              <small className="text-muted d-block">Account Number</small>
                              <div className="fw-medium">{account.account_no}</div>
                            </div>
                            <div className="mb-2">
                              <small className="text-muted d-block">Branch Name</small>
                              <div className="fw-medium">{account.branch_name}</div>
                            </div>
                            <div className="mb-2">
                              <small className="text-muted d-block">Routing Number</small>
                              <div className="fw-medium">{account.routing_no}</div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Security Tab */}
          {activeTab === "security" && (
            <div className="col-12">
              <div className="card border-0 shadow-sm" style={{ borderRadius: "16px" }}>
                <div className="card-header bg-transparent border-0 p-4 pb-0">
                  <div className="d-flex align-items-center">
                    <div className="bg-warning bg-opacity-10 p-3 rounded-circle me-3">
                      <Shield size={24} className="text-warning" />
                    </div>
                    <div>
                      <h6 className="fw-bold mb-1">Security Settings</h6>
                      <p className="text-muted small mb-0">Manage your account security</p>
                    </div>
                  </div>
                </div>
                <div className="card-body p-4">
                  <div className="row g-4">
                    <div className="col-md-6">
                      <div className="card border-2 border-warning">
                        <div className="card-body">
                          <h6 className="fw-bold mb-3">Change Password</h6>
                        
                          <div className="mb-3">
                            <label className="form-label">New Password</label>
                            <div className="input-group">
                              <input
                                type={showPassword ? "text" : "password"}
                                className="form-control"
                                value={passwordData.new_password}
                                onChange={handlePasswordChange}
                                name="new_password"
                              />
                              <button
                                className="btn btn-outline-secondary"
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                              >
                                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                              </button>
                            </div>
                          </div>
                          <div className="mb-3">
                            <label className="form-label">Confirm Password</label>
                            <div className="input-group">
                              <input
                                type={showConfirmPassword ? "text" : "password"}
                                className="form-control"
                                value={passwordData.confirm_password}
                                onChange={handlePasswordChange}
                                name="confirm_password"
                              />
                              <button
                                className="btn btn-outline-secondary"
                                type="button"
                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                              >
                                {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                              </button>
                            </div>
                          </div>
                            {passwordData.new_password && passwordData.confirm_password && passwordData.new_password !== passwordData.confirm_password && (
                        <small className="text-danger">Passwords do not match!</small>
                      )}
                      {passwordData.new_password && passwordData.confirm_password && passwordData.new_password === passwordData.confirm_password && (
                        <small className="text-success">✓ Passwords match</small>
                      )}
                          <button
                            className="btn btn-warning w-100 mt-2"
                            onClick={updatePassword}
                            disabled={loading}
                          >
                            {loading ? "Updating..." : "Update Password"}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Settings Tab */}
          {activeTab === "settings" && (
            <div className="col-12">
              <div className="card border-0 shadow-sm" style={{ borderRadius: "16px" }}>
                <div className="card-header bg-transparent border-0 p-4 pb-0">
                  <div className="d-flex align-items-center">
                    <div className="bg-secondary bg-opacity-10 p-3 rounded-circle me-3">
                      <Settings size={24} className="text-secondary" />
                    </div>
                    <div>
                      <h6 className="fw-bold mb-1">Notification Settings</h6>
                      <p className="text-muted small mb-0">Manage your notification preferences</p>
                    </div>
                  </div>
                </div>
                <div className="card-body p-4">
                  <div className="row g-4">
                    <div className="col-md-6">
                      <div className="form-check form-switch mb-3">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          checked={profile.notifications?.order_updates}
                          readOnly
                        />
                        <label className="form-check-label">
                          Order Updates
                        </label>
                      </div>
                      <div className="form-check form-switch mb-3">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          checked={profile.notifications?.payment_updates}
                          readOnly
                        />
                        <label className="form-check-label">
                          Payment Updates
                        </label>
                      </div>
                      <div className="form-check form-switch mb-3">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          checked={profile.notifications?.promotions}
                          readOnly
                        />
                        <label className="form-check-label">
                          Promotions & Offers
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Edit Mode
  return (
    <div className="container-fluid">
      {/* Header */}
      <div className="row mb-4">
        <div className="col-12">
          <div className="d-flex align-items-center">
           <button
  className="btn btn-secondary me-3 rounded-circle d-flex align-items-center justify-content-center"
  onClick={handleCancel}
  style={{ width: "40px", height: "40px" }}
>
  {/* Back */}
  <ArrowLeft
  size={10}

/>
</button>

            <div>
              <h4 className="fw-bold text-dark mb-1">Edit Profile</h4>
              <p className="text-muted mb-0">Update your account information</p>
            </div>
          </div>
        </div>
      </div>

      <div className="card border-0 shadow-sm" style={{ borderRadius: "16px" }}>
        {/* Tabs */}
        <div className="card-header bg-white border-0 p-0" style={{ borderTopLeftRadius: "16px", borderTopRightRadius: "16px" }}>
          <div className="p-4 pb-0">
            <nav className="nav nav-pills nav-fill bg-light rounded-3 p-1">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  className={`nav-link rounded-3 px-3 py-2 fw-medium d-flex align-items-center justify-content-center ${
                    activeTab === tab.id
                      ? "active bg-white text-primary shadow-sm"
                      : "text-muted"
                  }`}
                  onClick={() => setActiveTab(tab.id)}
                  style={{
                    border: "none",
                    transition: "all 0.3s ease",
                    fontSize: "0.85rem",
                    gap: "6px",
                  }}
                >
                  {tab.icon}
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>
        </div>

        <div className="card-body p-4">
          {/* Tab Content */}
          {activeTab === "personal-info" && (
            <div className="row g-4">
              <div className="col-12">
                <div className="card border-2 border-dashed mb-4" style={{ borderColor: "#e9ecef", borderRadius: "12px" }}>
                  <div className="card-body p-4 text-center">
                    <h6 className="fw-bold mb-3">Profile Photo</h6>
                    <div className="d-flex flex-column align-items-center">
                      <div className="position-relative mb-3">
                        <div className="rounded-circle overflow-hidden border border-3 border-light shadow-sm" style={{ width: "120px", height: "120px" }}>
                          <img
                            src={`${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${profile.profile_photo}`}
                            alt="Profile"
                            className="w-100 h-100 object-fit-cover"
                          />
                        </div>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm rounded-circle position-absolute bottom-0 end-0 shadow"
                          style={{ width: "32px", height: "32px" }}
                          onClick={() => profilePhotoRef.current?.click()}
                        >
                          <Camera size={14} />
                        </button>
                      </div>
                      <input
                        ref={profilePhotoRef}
                        type="file"
                        accept="image/*"
                        onChange={(e) => e.target.files?.[0] && handleFileChange("profile_photo", e.target.files[0])}
                        className="d-none"
                      />
                      <div className="d-flex gap-2 flex-wrap justify-content-center">
                        <button
                          type="button"
                          className="btn btn-outline-primary btn-sm"
                          onClick={() => profilePhotoRef.current?.click()}
                          style={{ borderRadius: "8px" }}
                        >
                          <Upload size={16} className="me-1" />
                          {formData.profile_photo_file ? "Change Photo" : "Upload Photo"}
                        </button>
                        {(formData.profile_photo_file || formData.profile_photo_preview) && (
                          <button
                            type="button"
                            className="btn btn-outline-danger btn-sm"
                            onClick={() => removeFile("profile_photo")}
                            style={{ borderRadius: "8px" }}
                          >
                            <X size={16} className="me-1" />
                            Remove
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="col-md-6">
                <div className="form-floating">
                  <input
                    type="text"
                    name="full_name"
                    className="form-control border-2"
                    style={{ borderRadius: "12px" }}
                    value={formData.full_name}
                    onChange={handleInputChange}
                    placeholder="Full Name"
                    required
                  />
                  <label className="text-muted">Full Name</label>
                </div>
              </div>

              <div className="col-md-6">
                <div className="form-floating">
                  <input
                    type="tel"
                    name="mobile"
                    className="form-control border-2"
                    style={{ borderRadius: "12px" }}
                    value={formData.mobile}
                    onChange={handleInputChange}
                    placeholder="Mobile Number"
                    required
                  />
                  <label className="text-muted">Mobile Number *</label>
                </div>
              </div>

              <div className="col-md-6">
                <div className="form-floating">
                  <input
                    type="tel"
                    name="alt_mobile"
                    className="form-control border-2"
                    style={{ borderRadius: "12px" }}
                    value={formData.alt_mobile}
                    onChange={handleInputChange}
                    placeholder="Alternate Mobile"
                  />
                  <label className="text-muted">Alternate Mobile</label>
                </div>
              </div>

              <div className="col-md-6">
                <div className="form-floating">
                  <select
                    name="gender"
                    className="form-select border-2"
                    style={{ borderRadius: "12px" }}
                    value={formData.gender}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Select Gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                  <label className="text-muted">Gender *</label>
                </div>
              </div>

              <div className="col-12">
                <div className="form-floating">
                  <textarea
                    name="present_address"
                    className="form-control border-2"
                    style={{ borderRadius: "12px", height: "100px" }}
                    value={formData.present_address}
                    onChange={handleInputChange}
                    placeholder="Present Address"
                  />
                  <label className="text-muted">Present Address</label>
                </div>
              </div>

              <div className="col-md-6">
                <div className="form-floating">
                  <input
                    type="text"
                    name="post_code"
                    className="form-control border-2"
                    style={{ borderRadius: "12px" }}
                    value={formData.post_code}
                    onChange={handleInputChange}
                    placeholder="Postal Code"
                  />
                  <label className="text-muted">Postal Code</label>
                </div>
              </div>

              <div className="col-md-6">
                <div className="form-floating">
                  <input
                    type="text"
                    name="working_area"
                    className="form-control border-2"
                    style={{ borderRadius: "12px" }}
                    value={formData.working_area}
                    onChange={handleInputChange}
                    placeholder="Working Area"
                  />
                  <label className="text-muted">Working Area</label>
                </div>
              </div>
            </div>
          )}

          {/* Bank Info in Edit Mode */}
          {activeTab === "bank-info" && (
            <div>
              <div className="d-flex justify-content-between align-items-center mb-4">
                <h6 className="fw-bold mb-0">Bank Accounts</h6>
                <button
                  className="btn btn-outline-primary btn-sm"
                  onClick={addBankAccount}
                  style={{ borderRadius: "8px" }}
                >
                  <Plus size={16} className="me-1" />
                  Add Account
                </button>
              </div>

              {formData.user?.bank_details?.map((account, index) => (
                <div key={account.id || index} className="border rounded-3 p-4 mb-4 bg-light">
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <h6 className="fw-bold mb-0">
                      Bank Account {index + 1}
                      {account.set_primary && <span className="badge bg-success ms-2">Primary</span>}
                    </h6>
                    <div className="d-flex gap-2">
                      {!account.set_primary && (
                        <button
                          className="btn btn-outline-success btn-sm"
                          onClick={() => setPrimaryAccount(index)}
                          style={{ borderRadius: "6px" }}
                        >
                          Set as Primary
                        </button>
                      )}
                      {formData.user?.bank_details && formData.user.bank_details.length > 1 && (
                        <button
                          className="btn btn-outline-danger btn-sm"
                          onClick={() => removeBankAccount(index, account)}
                          style={{ borderRadius: "6px" }}
                        >
                          <Trash2 size={16} />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="row g-4">
                    <div className="col-md-6">
                      <div className="form-floating">
                        <input
                          type="text"
                          className="form-control border-2"
                          style={{ borderRadius: "12px" }}
                          value={account.bank_name}
                          onChange={(e) => handleBankAccountChange(index, "bank_name", e.target.value)}
                          placeholder="Bank Name"
                        />
                        <label className="text-muted">Bank Name</label>
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="form-floating">
                        <input
                          type="text"
                          className="form-control border-2"
                          style={{ borderRadius: "12px" }}
                          value={account.account_holder_name}
                          onChange={(e) => handleBankAccountChange(index, "account_holder_name", e.target.value)}
                          placeholder="Account Holder Name"
                        />
                        <label className="text-muted">Account Holder Name</label>
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="form-floating">
                        <input
                          type="text"
                          className="form-control border-2"
                          style={{ borderRadius: "12px" }}
                          value={account.account_no}
                          onChange={(e) => handleBankAccountChange(index, "account_no", e.target.value)}
                          placeholder="Account Number"
                        />
                        <label className="text-muted">Account Number</label>
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="form-floating">
                        <input
                          type="text"
                          className="form-control border-2"
                          style={{ borderRadius: "12px" }}
                          value={account.routing_no}
                          onChange={(e) => handleBankAccountChange(index, "routing_no", e.target.value)}
                          placeholder="Routing Number"
                        />
                        <label className="text-muted">Routing Number</label>
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="form-floating">
                        <input
                          type="text"
                          className="form-control border-2"
                          style={{ borderRadius: "12px" }}
                          value={account.branch_name}
                          onChange={(e) => handleBankAccountChange(index, "branch_name", e.target.value)}
                          placeholder="Branch Name"
                        />
                        <label className="text-muted">Branch Name</label>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Security Tab in Edit Mode */}
          {activeTab === "security" && (
            <div className="row g-4">
              <div className="col-md-6">
                <div className="card border-2 border-warning">
                  <div className="card-body">
                    <h6 className="fw-bold mb-3">Change Password</h6>
                    
                    <div className="mb-3">
                      <label className="form-label">New Password</label>
                      <div className="input-group">
                        <input
                          type={showPassword ? "text" : "password"}
                          className="form-control"
                          value={passwordData.new_password}
                          onChange={handlePasswordChange}
                          name="new_password"
                        />
                        <button
                          className="btn btn-outline-secondary"
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                        >
                          {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                      </div>
                    </div>
                    <div className="mb-3">
                      <label className="form-label">Confirm Password</label>
                      <div className="input-group">
                        <input
                          type={showConfirmPassword ? "text" : "password"}
                          className="form-control"
                          value={passwordData.confirm_password}
                          onChange={handlePasswordChange}
                          name="confirm_password"
                        />
                        <button
                          className="btn btn-outline-secondary"
                          type="button"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        >
                          {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                      </div>
                    </div>
                    <button
                      className="btn btn-warning w-100"
                      onClick={updatePassword}
                      disabled={loading}
                    >
                      {loading ? "Updating..." : "Update Password"}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="card-footer bg-transparent border-0 p-4">
          <div className="d-flex justify-content-end gap-3">
            <button
              className="btn btn-outline-secondary px-4 py-2"
              style={{ borderRadius: "12px" }}
              onClick={handleCancel}
              disabled={loading}
            >
              <X size={16} className="me-2" />
              Cancel
            </button>
            <button
              className="btn btn-primary px-4 py-2 shadow-sm"
              style={{ borderRadius: "12px" }}
              onClick={handleSave}
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                  Saving...
                </>
              ) : (
                <>
                  <Check size={16} className="me-2" />
                  Save Changes
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default RiderProfile;