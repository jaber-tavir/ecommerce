"use client";
import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { getCookie } from "cookies-next";
import { toast } from "react-toastify";
import {
  ArrowLeft,
  Edit,
  Printer,
  Download,
  Mail,
  Phone,
  MapPin,
  Calendar,
  User,
  Car,
  FileText,
  Shield,
  Building,
  Globe,
  Navigation,
  CreditCard,
  BadgeCheck,
  Clock,
  Star,
  Truck,
  Package,
  Award,
  Activity
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";

interface RiderType {
  id: number;
  full_name: string;
  mobile: string;
  alt_mobile: string;
  email: string;
  gender: string;
  dob: string;
  joining_date: string;
  profile_photo: string | null;
  country_id: number;
  state_id: number;
  city_id: number;
  post_code: string;
  present_address: string;
  working_area: string;
  warehouse_id: number;
  vehicle_type: string;
  vehicle_number: string;
  vehicle_brand: string;
  vehicle_model: string;
  vehicle_color: string;
  nid_number: string;
  nid_front: string | null;
  nid_back: string | null;
  driving_license: string;
  license_expiry: string;
  license_image: string | null;
  status: string;
  created_at: string;
  updated_at: string;
  
  // Relations
  country?: {
    id: number;
    name: string;
    code: string;
  };
  state?: {
    id: number;
    name: string;
  };
  city?: {
    id: number;
    name: string;
  };
  warehouse?: {
    id: number;
    title: string;
    contact_person: string;
    phone: string;
    address: string;
  };
  created_by?: {
    id: number;
    name: string;
    email: string;
  };
}

interface StatsType {
  totalDeliveries: number;
  completedDeliveries: number;
  pendingDeliveries: number;
  successRate: number;
  averageRating: number;
  totalEarnings: number;
}

export default function ViewRider() {
  const params = useParams();
  const router = useRouter();
  const riderId = params.id;
  
  const [loading, setLoading] = useState(true);
  const [rider, setRider] = useState<RiderType | null>(null);
  const [stats, setStats] = useState<StatsType>({
    totalDeliveries: 0,
    completedDeliveries: 0,
    pendingDeliveries: 0,
    successRate: 0,
    averageRating: 0,
    totalEarnings: 0
  });

  /* ---------- Format date ---------- */
  const formatDate = (dateString: string | null): string => {
    if (!dateString || dateString === "null" || dateString === "undefined") {
      return "N/A";
    }
    
    try {
      const date = new Date(dateString);
      if (!isNaN(date.getTime())) {
        return date.toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric'
        });
      }
    } catch (error) {
      console.error("Error formatting date:", error);
    }
    
    return "N/A";
  };

  /* ---------- Get status badge ---------- */
  const getStatusBadge = (status: string) => {
    switch(status) {
      case "1":
        return (
          <span className="badge bg-success">
            <BadgeCheck size={12} className="me-1" />
            Active
          </span>
        );
      case "0":
        return (
          <span className="badge bg-danger">
            <Clock size={12} className="me-1" />
            Inactive
          </span>
        );
      default:
        return (
          <span className="badge bg-secondary">
            {status}
          </span>
        );
    }
  };

  /* ---------- Get gender icon ---------- */
  const getGenderIcon = (gender: string) => {
    switch(gender?.toLowerCase()) {
      case "male":
        return "";
      case "female":
        return "";
      case "other":
        return "";
      default:
        return "";
    }
  };

  /* ---------- Get vehicle icon ---------- */
  const getVehicleIcon = (type: string) => {
    switch(type?.toLowerCase()) {
      case "bike":
        return "🏍️";
      case "cycle":
        return "🚲";
      case "car":
        return "🚗";
      case "van":
        return "🚐";
      default:
        return "🚚";
    }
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
      setRider(data.data);

      // Fetch rider stats (you'll need to implement this API endpoint)
      // await fetchRiderStats();

    } catch (error) {
      console.error("Error fetching rider details:", error);
      toast.error("Failed to load rider details");
    } finally {
      setLoading(false);
    }
  };

  /* ---------- Fetch rider stats ---------- */
  const fetchRiderStats = async () => {
    try {
      // Example API call for stats
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/riders/${riderId}/stats`,
        {
          headers: {
            Authorization: `Bearer ${getCookie("token")}`,
          },
        }
      );

      if (res.ok) {
        const data = await res.json();
        setStats(data.data);
      }
    } catch (error) {
      console.error("Error fetching rider stats:", error);
    }
  };

  /* ---------- Delete rider ---------- */
  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this rider? This action cannot be undone.")) {
      return;
    }

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/riders/${riderId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${getCookie("token")}`,
          },
        }
      );

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data?.error || "Failed to delete rider");
      }

      toast.success("Rider deleted successfully!");
      router.push("/admin/riders/list");
      router.refresh();

    } catch (error: any) {
      console.error("Delete Error:", error);
      toast.error(error.message || "Failed to delete rider");
    }
  };

  /* ---------- Toggle rider status ---------- */
  const toggleStatus = async () => {
    if (!rider) return;

    const newStatus = rider.status === "1" ? "0" : "1";
    const confirmMessage = newStatus === "1" 
      ? "Are you sure you want to activate this rider?"
      : "Are you sure you want to deactivate this rider?";

    if (!confirm(confirmMessage)) {
      return;
    }

    try {
      const formData = new FormData();
      formData.append("status", newStatus);

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/riders/${riderId}/status`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${getCookie("token")}`,
          },
          body: formData,
        }
      );

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data?.error || "Failed to update status");
      }

      toast.success(`Rider ${newStatus === "1" ? "activated" : "deactivated"} successfully!`);
      fetchRiderDetails(); // Refresh data

    } catch (error: any) {
      console.error("Status Update Error:", error);
      toast.error(error.message || "Failed to update status");
    }
  };

  /* ---------- Load data ---------- */
  useEffect(() => {
    fetchRiderDetails();
  }, []);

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

  if (!rider) {
    return (
      <div className="container-fluid py-4">
        <div className="row">
          <div className="col-lg-10 mx-auto">
            <div className="card">
              <div className="card-body text-center py-5">
                <div className="text-warning mb-3">
                  <User size={48} />
                </div>
                <h5 className="mb-3">Rider Not Found</h5>
                <p className="text-muted mb-4">The rider you're looking for doesn't exist or has been removed.</p>
                <Link href="/admin/riders/list" className="btn btn-primary">
                  <ArrowLeft size={16} className="me-2" />
                  Back to Riders List
                </Link>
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
      

      {/* Header Section */}
      <div className="row mb-4">
        <div className="col-lg-10 mx-auto">
          <div className="card border-0 shadow-sm">
            <div className="card-header bg-white py-3">
              <div className="d-flex justify-content-between align-items-center w-100">
                <div className="d-flex align-items-center">
                  <div className="position-relative">
                    {rider.profile_photo ? (
                      <div className="rounded-circle overflow-hidden me-3" style={{ width: '60px', height: '60px' }}>
                        <img 
                          src={`${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${rider.profile_photo}`}
                          alt={rider.full_name}
                          className="img-fluid w-100 h-100 object-fit-cover"
                          style={{ objectFit: 'cover' }}
                        />
                      </div>
                    ) : (
                      <div className="bg-primary bg-opacity-10 p-3 rounded-circle me-3">
                        <User className="text-primary" size={32} />
                      </div>
                    )}
                  </div>
                  <div>
                    <div className="d-flex align-items-center gap-2 mb-1">
                      <h5 className="mb-0 fw-semibold">
                        {rider.full_name}
                      </h5>
                      {getStatusBadge(rider.status)}
                    </div>
                    <div className="text-muted small">
                      <span className="me-3">
                        <BadgeCheck size={12} className="me-1" />
                        ID: {rider.rider_id}
                      </span>
                      <span className="me-3">
                        {getGenderIcon(rider.gender)} {rider.gender ? rider.gender.charAt(0).toUpperCase() + rider.gender.slice(1) : 'N/A'}
                      </span>
                      <span>
                        <Calendar size={12} className="me-1" />
                        Joined: {formatDate(rider.joining_date)}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="d-flex gap-2">
                  
                     <Link
                      href="/admin/riders/list"
                      className="btn "
                    >
                      <ArrowLeft size={16} className="me-2" />
                      Back to List
                    </Link>

                  <Link
                    href={`/admin/riders/${riderId}/edit`}
                    className="btn btn-primary btn-sm"
                  >
                    <Edit size={16} className="me-1" />
                    Edit Rider
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

  

      {/* Main Content */}
      <div className="row">
        <div className="col-lg-10 mx-auto">
          <div className="row g-4">
            {/* Left Column - Personal Info */}
            <div className="col-lg-8">
              {/* Personal Information */}
              <div className="card border-0 shadow-sm mb-4">
                <div className="card-header bg-white py-3">
                  <h6 className="mb-0 fw-semibold">
                    <User size={18} className="me-2" />
                    Personal Information
                  </h6>
                </div>
                <div className="card-body">
                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label className="form-label text-muted small mb-1">Full Name</label>
                      <div className="d-flex align-items-center">
                        <User size={16} className="me-2 text-primary" />
                        <span className="fw-medium">{rider.full_name}</span>
                      </div>
                    </div>
                    
                    <div className="col-md-6 mb-3">
                      <label className="form-label text-muted small mb-1">Gender</label>
                      <div className="d-flex align-items-center">
                        <span className="me-2">{getGenderIcon(rider.gender)}</span>
                        <span className="fw-medium">{rider.gender ? rider.gender.charAt(0).toUpperCase() + rider.gender.slice(1) : 'N/A'}</span>
                      </div>
                    </div>
                    
                    <div className="col-md-6 mb-3">
                      <label className="form-label text-muted small mb-1">Date of Birth</label>
                      <div className="d-flex align-items-center">
                        <Calendar size={16} className="me-2 text-primary" />
                        <span className="fw-medium">{formatDate(rider.dob)}</span>
                      </div>
                    </div>
                    
                    <div className="col-md-6 mb-3">
                      <label className="form-label text-muted small mb-1">Joining Date</label>
                      <div className="d-flex align-items-center">
                        <Calendar size={16} className="me-2 text-primary" />
                        <span className="fw-medium">{formatDate(rider.joining_date)}</span>
                      </div>
                    </div>
                    
                    <div className="col-md-6 mb-3">
                      <label className="form-label text-muted small mb-1">Mobile Number</label>
                      <div className="d-flex align-items-center">
                        <Phone size={16} className="me-2 text-primary" />
                        <span className="fw-medium">{rider.mobile}</span>
                      </div>
                    </div>
                    
                    <div className="col-md-6 mb-3">
                      <label className="form-label text-muted small mb-1">Alternate Mobile</label>
                      <div className="d-flex align-items-center">
                        <Phone size={16} className="me-2 text-primary" />
                        <span className="fw-medium">{rider.alt_mobile || 'N/A'}</span>
                      </div>
                    </div>
                    
                    <div className="col-md-6 mb-3">
                      <label className="form-label text-muted small mb-1">Email Address</label>
                      <div className="d-flex align-items-center">
                        <Mail size={16} className="me-2 text-primary" />
                        <span className="fw-medium">{rider.email || 'N/A'}</span>
                      </div>
                    </div>
                    
                    <div className="col-md-6 mb-3">
                      <label className="form-label text-muted small mb-1">Status</label>
                      <div>
                        {getStatusBadge(rider.status)}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Address Information */}
              <div className="card border-0 shadow-sm mb-4">
                <div className="card-header bg-white py-3">
                  <h6 className="mb-0 fw-semibold">
                    <MapPin size={18} className="me-2" />
                    Address Information
                  </h6>
                </div>
                <div className="card-body">
                  <div className="row">
                    <div className="col-md-4 mb-3">
                      <label className="form-label text-muted small mb-1">Country</label>
                      <div className="d-flex align-items-center">
                        <Globe size={16} className="me-2 text-primary" />
                        <span className="fw-medium">{rider.country?.name || 'N/A'}</span>
                      </div>
                    </div>
                    
                    <div className="col-md-4 mb-3">
                      <label className="form-label text-muted small mb-1">State/Province</label>
                      <div className="d-flex align-items-center">
                        <Navigation size={16} className="me-2 text-primary" />
                        <span className="fw-medium">{rider.state?.name || 'N/A'}</span>
                      </div>
                    </div>
                    
                    <div className="col-md-4 mb-3">
                      <label className="form-label text-muted small mb-1">City</label>
                      <div className="d-flex align-items-center">
                        <Building size={16} className="me-2 text-primary" />
                        <span className="fw-medium">{rider.city?.name || 'N/A'}</span>
                      </div>
                    </div>
                    
                    <div className="col-md-6 mb-3">
                      <label className="form-label text-muted small mb-1">Postal Code</label>
                      <div className="d-flex align-items-center">
                        <CreditCard size={16} className="me-2 text-primary" />
                        <span className="fw-medium">{rider.post_code || 'N/A'}</span>
                      </div>
                    </div>
                    
                    <div className="col-md-6 mb-3">
                      <label className="form-label text-muted small mb-1">Working Area</label>
                      <div className="d-flex align-items-center">
                        <MapPin size={16} className="me-2 text-primary" />
                        <span className="fw-medium">{rider.working_area || 'N/A'}</span>
                      </div>
                    </div>
                    
                    <div className="col-12 mb-3">
                      <label className="form-label text-muted small mb-1">Present Address</label>
                      <div className="d-flex align-items-start">
                        <MapPin size={16} className="me-2 text-primary mt-1" />
                        <span className="fw-medium">{rider.present_address || 'N/A'}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Warehouse Information */}
              <div className="card border-0 shadow-sm mb-4">
                <div className="card-header bg-white py-3">
                  <h6 className="mb-0 fw-semibold">
                    <Building size={18} className="me-2" />
                    Warehouse Information
                  </h6>
                </div>
                <div className="card-body">
                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label className="form-label text-muted small mb-1">Warehouse</label>
                      <div className="d-flex align-items-center">
                        <Building size={16} className="me-2 text-primary" />
                        <span className="fw-medium">{rider.warehouse?.title || 'N/A'}</span>
                      </div>
                    </div>
                    
                    <div className="col-md-6 mb-3">
                      <label className="form-label text-muted small mb-1">Contact Person</label>
                      <div className="d-flex align-items-center">
                        <User size={16} className="me-2 text-primary" />
                        <span className="fw-medium">{rider.warehouse?.contact_person || 'N/A'}</span>
                      </div>
                    </div>
                    
                    <div className="col-md-6 mb-3">
                      <label className="form-label text-muted small mb-1">Warehouse Phone</label>
                      <div className="d-flex align-items-center">
                        <Phone size={16} className="me-2 text-primary" />
                        <span className="fw-medium">{rider.warehouse?.phone || 'N/A'}</span>
                      </div>
                    </div>
                    
                    <div className="col-12 mb-3">
                      <label className="form-label text-muted small mb-1">Warehouse Address</label>
                      <div className="d-flex align-items-start">
                        <MapPin size={16} className="me-2 text-primary mt-1" />
                        <span className="fw-medium">{rider.warehouse?.address || 'N/A'}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column - Vehicle & Documents */}
            <div className="col-lg-4">
              {/* Vehicle Information */}
              <div className="card border-0 shadow-sm mb-4">
                <div className="card-header bg-white py-3">
                  <h6 className="mb-0 fw-semibold">
                    <Car size={18} className="me-2" />
                    Vehicle Information
                  </h6>
                </div>
                <div className="card-body">
                  <div className="text-center mb-4">
                    <div className="display-4 mb-2">
                      {getVehicleIcon(rider.vehicle_type)}
                    </div>
                    <h5 className="fw-bold">{rider.vehicle_type ? rider.vehicle_type.charAt(0).toUpperCase() + rider.vehicle_type.slice(1) : 'N/A'}</h5>
                  </div>
                  
                  <div className="mb-3">
                    <label className="form-label text-muted small mb-1">Vehicle Number</label>
                    <div className="d-flex align-items-center">
                      <Car size={16} className="me-2 text-primary" />
                      <span className="fw-medium">{rider.vehicle_number || 'N/A'}</span>
                    </div>
                  </div>
                  
                  <div className="row">
                    <div className="col-6 mb-3">
                      <label className="form-label text-muted small mb-1">Brand</label>
                      <div className="fw-medium">{rider.vehicle_brand || 'N/A'}</div>
                    </div>
                    
                    <div className="col-6 mb-3">
                      <label className="form-label text-muted small mb-1">Model</label>
                      <div className="fw-medium">{rider.vehicle_model || 'N/A'}</div>
                    </div>
                    
                    <div className="col-12 mb-3">
                      <label className="form-label text-muted small mb-1">Color</label>
                      <div className="d-flex align-items-center">
                        <div 
                          className="rounded-circle me-2" 
                          style={{ 
                            width: '20px', 
                            height: '20px', 
                            backgroundColor: rider.vehicle_color?.toLowerCase() || '#6c757d' 
                          }}
                        />
                        <span className="fw-medium">{rider.vehicle_color || 'N/A'}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Documents */}
              <div className="card border-0 shadow-sm mb-4">
                <div className="card-header bg-white py-3">
                  <h6 className="mb-0 fw-semibold">
                    <FileText size={18} className="me-2" />
                    Documents
                  </h6>
                </div>
                <div className="card-body">
                  {/* NID Information */}
                  <div className="mb-4">
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <h6 className="mb-0 fw-semibold">National ID</h6>
                      <span className="badge bg-info">NID</span>
                    </div>
                    
                    <div className="mb-3">
                      <label className="form-label text-muted small mb-1">NID Number</label>
                      <div className="d-flex align-items-center">
                        <CreditCard size={16} className="me-2 text-primary" />
                        <span className="fw-medium">{rider.nid_number || 'N/A'}</span>
                      </div>
                    </div>
                    
                    <div className="row g-2 mb-3">
                      <div className="col-6">
                        <label className="form-label text-muted small mb-1">Front Side</label>
                        {rider.nid_front ? (
                          <a 
                            href={`${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${rider.nid_front}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="d-block"
                          >
                            <div className="border rounded p-2 text-center">
                              <FileText size={24} className="text-primary mb-1" />
                              <div className="small">View Front</div>
                            </div>
                          </a>
                        ) : (
                          <div className="border rounded p-2 text-center text-muted">
                            <FileText size={24} className="mb-1" />
                            <div className="small">Not Available</div>
                          </div>
                        )}
                      </div>
                      
                      <div className="col-6">
                        <label className="form-label text-muted small mb-1">Back Side</label>
                        {rider.nid_back ? (
                          <a 
                            href={`${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${rider.nid_back}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="d-block"
                          >
                            <div className="border rounded p-2 text-center">
                              <FileText size={24} className="text-primary mb-1" />
                              <div className="small">View Back</div>
                            </div>
                          </a>
                        ) : (
                          <div className="border rounded p-2 text-center text-muted">
                            <FileText size={24} className="mb-1" />
                            <div className="small">Not Available</div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  {/* Driving License */}
                  <div>
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <h6 className="mb-0 fw-semibold">Driving License</h6>
                      <span className="badge bg-warning">DL</span>
                    </div>
                    
                    <div className="mb-3">
                      <label className="form-label text-muted small mb-1">License Number</label>
                      <div className="d-flex align-items-center">
                        <Shield size={16} className="me-2 text-primary" />
                        <span className="fw-medium">{rider.driving_license || 'N/A'}</span>
                      </div>
                    </div>
                    
                    <div className="mb-3">
                      <label className="form-label text-muted small mb-1">Expiry Date</label>
                      <div className="d-flex align-items-center">
                        <Calendar size={16} className="me-2 text-primary" />
                        <span className="fw-medium">{formatDate(rider.license_expiry)}</span>
                      </div>
                    </div>
                    
                    <div>
                      <label className="form-label text-muted small mb-1">License Image</label>
                      {rider.license_image ? (
                        <a 
                          href={`${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${rider.license_image}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="d-block"
                        >
                          <div className="border rounded p-3 text-center">
                            <FileText size={32} className="text-primary mb-2" />
                            <div className="small">View License</div>
                          </div>
                        </a>
                      ) : (
                        <div className="border rounded p-3 text-center text-muted">
                          <FileText size={32} className="mb-2" />
                          <div className="small">Not Available</div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="card border-0 shadow-sm d-none">
                <div className="card-header bg-white py-3">
                  <h6 className="mb-0 fw-semibold">
                    <Activity size={18} className="me-2" />
                    Quick Actions
                  </h6>
                </div>
                <div className="card-body">
                  <div className="d-grid gap-2">
                    <Link
                      href={`/admin/riders/${riderId}/edit`}
                      className="btn btn-primary"
                    >
                      <Edit size={16} className="me-2" />
                      Edit Rider
                    </Link>
                    
                    <button
                      onClick={toggleStatus}
                      className={`btn ${rider.status === "1" ? "btn-warning" : "btn-success"}`}
                    >
                      {rider.status === "1" ? (
                        <>
                          <Clock size={16} className="me-2" />
                          Deactivate Rider
                        </>
                      ) : (
                        <>
                          <BadgeCheck size={16} className="me-2" />
                          Activate Rider
                        </>
                      )}
                    </button>
                    
                    <button
                      onClick={() => router.push(`/admin/orders?rider=${riderId}`)}
                      className="btn btn-info"
                    >
                      <Package size={16} className="me-2" />
                      View Deliveries
                    </button>
                    
                    <button
                      onClick={handleDelete}
                      className="btn btn-danger"
                    >
                      <Shield size={16} className="me-2" />
                      Delete Rider
                    </button>
                    
                    <Link
                      href="/admin/riders/list"
                      className="btn btn-outline-secondary"
                    >
                      <ArrowLeft size={16} className="me-2" />
                      Back to List
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Information */}
      <div className="row mt-4">
        <div className="col-lg-10 mx-auto">
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <div className="row">
                <div className="col-md-4">
                  <div className="d-flex align-items-center mb-2">
                    <User size={14} className="me-2 text-muted" />
                    <small className="text-muted">Created By:</small>
                  </div>
                  <div className="fw-medium">
                    {rider.created_by?.name || 'N/A'}
                  </div>
                  <small className="text-muted">{rider.created_by?.email || ''}</small>
                </div>
                
                <div className="col-md-4">
                  <div className="d-flex align-items-center mb-2">
                    <Calendar size={14} className="me-2 text-muted" />
                    <small className="text-muted">Created At:</small>
                  </div>
                  <div className="fw-medium">
                    {formatDate(rider.created_at)}
                  </div>
                </div>
                
                <div className="col-md-4">
                  <div className="d-flex align-items-center mb-2">
                    <Calendar size={14} className="me-2 text-muted" />
                    <small className="text-muted">Last Updated:</small>
                  </div>
                  <div className="fw-medium">
                    {formatDate(rider.updated_at)}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}