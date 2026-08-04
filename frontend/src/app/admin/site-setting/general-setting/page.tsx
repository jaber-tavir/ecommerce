// src/app/admin/dashboard/page.tsx
"use client";

import { useState, useEffect, useRef } from "react";
import "react-date-range/dist/styles.css";
import "react-date-range/dist/theme/default.css";

import { getCookie } from "cookies-next";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import { useRouter } from "next/navigation";
import SwitchToggle from "@/components/SwitchToggle";
import { CloudUpload, X } from "lucide-react";
import TextEditor from "@/components/TextEditor";
import PermissionGuard from "@/components/partials/PermissionGuard";

// Types
interface BusinessRule {
  id: number;
  name: string;
  value: number;
  field_name: string;
}

interface SystemSettings {
  site_name: string;
  website_name: string;
  site_motto: string;
  timezone: string;
  site_icon: File | null;
  system_logo_white: File | null;
  system_logo_black: File | null;
  site_icon_preview: string | null;
  system_logo_black_preview: string | null;
  system_logo_white_preview: string | null;
}

interface GeneralSettings {
  base_color: string;
  base_hov_color: string;
  secondary_base_color: string;
  secondary_base_hov_color: string;
}

interface CookiesSettings {
  agreement_text: string;
  show_agreement: number;
}

export default function AdminDashboard() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("system_settings");
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);

  const logoInputRef = useRef<HTMLInputElement>(null);


  const [businessRules, setBusinessRules] = useState<BusinessRule[]>([
    { id: 1, name: "HTTPS Activation", value: 0, field_name: "https_activation" },
    { id: 2, name: "Maintenance Mode Activation", value: 0, field_name: "maintenance_mode_activation" },
    { id: 3, name: "Coupon System Activation", value: 0, field_name: "coupon_system_activation" },
    { id: 4, name: "Admin Approval On Seller Product", value: 0, field_name: "admin_approval_seller_product" },
    { id: 5, name: "Email Verification", value: 0, field_name: "email_verification" },
    { id: 6, name: "Newsletter Activation", value: 0, field_name: "newsletter_activation" },
  ]);



  // System Settings State
  const [systemSettings, setSystemSettings] = useState<SystemSettings>({
    site_name: "",
    website_name: "",
    site_motto: "Best Desi Ecommerce for desi people.",
    timezone: "UTC",
    site_icon: null,
    system_logo_white: null,
    system_logo_black: null,
    system_logo_white_preview: "",
    system_logo_black_preview: "",
    site_icon_preview: "",
    warehouse_status: ""
  });

  // General Settings State
  const [generalSettings, setGeneralSettings] = useState<GeneralSettings>({
    base_color: "#377dff",
    base_hov_color: "#377dff",
    secondary_base_color: "#377dff",
    secondary_base_hov_color: "#377dff",
  });

  // Cookies Settings State
  const [cookiesSettings, setCookiesSettings] = useState<CookiesSettings>({
    agreement_text: "",
    show_agreement: 1,
  });

  const handleDeleteFile = (field: string) => {
    let previewField = "";

    if (field === "system_logo_white") {
      previewField = "system_logo_white_preview";
    } else if (field === "system_logo_black") {
      previewField = "system_logo_black_preview";
    } else if (field === "site_icon") {
      previewField = "site_icon_preview";
    }

    setSystemSettings((prev) => ({
      ...prev,
      [field]: null,
      [previewField]: null,
    }));

    // Reset file input
    const fileInput = document.querySelector(`input[name="${field}"]`) as HTMLInputElement;
    if (fileInput) {
      fileInput.value = "";
    }
  };

  const fetchBusinessRules = async () => {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/settings/business-rules`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${getCookie("token")}`,
            "Content-Type": "application/json",
          },
        }
      );

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || "Failed to fetch business rules");
        return;
      }

      if (data.success && data.data) {
        setBusinessRules(data.data);
      }
    } catch (err) {
      toast.error("Network error while fetching business rules");
      console.error(err);
    }
  };

  const fetchSystemSettings = async () => {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/settings/system-settings`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${getCookie("token")}`,
            "Content-Type": "application/json",
          },
        }
      );

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || "Failed to fetch system settings");
        return;
      }

      if (data.success && data.data) {
        setSystemSettings(prev => ({
          ...prev,
          site_name: data?.data?.site_name || "",
          website_name: data?.data?.website_name || "",
          site_motto: data?.data?.site_motto || "",
          timezone: data?.data?.timezone || "UTC",
          warehouse_status: Number(data?.data?.warehouse_status) || 0,

          system_logo_white_preview: data.data.system_logo_white
            ? `${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${data.data.system_logo_white}`
            : "",

          site_icon_preview: data.data.site_icon
            ? `${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${data.data.site_icon}`
            : "",
          system_logo_black_preview: data.data.system_logo_black
            ? `${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${data.data.system_logo_black}`
            : "",
        }));

        // Set general settings from system settings data
        setGeneralSettings(prev => ({
          ...prev,
          base_color: data.data.base_color || "#377dff",
          base_hov_color: data.data.base_hov_color || "#377dff",
          secondary_base_color: data.data.secondary_base_color || "#377dff",
          secondary_base_hov_color: data.data.secondary_base_hov_color || "#377dff",
        }));
      }
    } catch (err) {
      toast.error("Network error while fetching system settings");
      console.error(err);
    }
  };

  const fetchCookiesSettings = async () => {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/settings/cookies-settings`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${getCookie("token")}`,
            "Content-Type": "application/json",
          },
        }
      );

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || "Failed to fetch cookies settings");
        return;
      }

      if (data.success && data.data) {
        setCookiesSettings(prev => ({
          ...prev,
          agreement_text: data.data.cookies_agreement_text || "",
          show_agreement: data.data.show_cookies_agreement || 0,
        }));
      }
    } catch (err) {
      toast.error("Network error while fetching cookies settings");
      console.error(err);
    }
  };

  // Fetch all data on component mount
  useEffect(() => {
    const fetchAllData = async () => {
      setFetchLoading(true);
      try {
        await Promise.all([
          fetchBusinessRules(),
          fetchSystemSettings(),
          fetchCookiesSettings(),
        ]);
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setFetchLoading(false);
      }
    };

    fetchAllData();
  }, []);

  // Business Rule Toggle
  const toggleBusinessRule = async (val: number, fieldName: string) => {
    console.log('ssaa', val);
    const result = await Swal.fire({
      title: "Are you sure?",
      text: "Please confirm to continue",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, Change it!",
      cancelButtonText: "Cancel",
    });

    if (result.isConfirmed) {
      try {
        setLoading(true);
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/settings/business-rules/toggle`,
          {
            method: "POST",
            body: JSON.stringify({
              field_val: val,
              field_name: fieldName,
            }),
            headers: {
              Authorization: `Bearer ${getCookie("token")}`,
              "Content-Type": "application/json",
            },
          }
        );

        const data = await res.json();

        if (!res.ok) {
          toast.error(data.error || "Something went wrong");
          return;
        }

        // Refetch business rules to get updated data
        await fetchBusinessRules();
        toast.success("Updated successfully");
      } catch (err) {
        toast.error("Network error");
      } finally {
        setLoading(false);
      }
    }
  };

  const handleSystemSettingsChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value, files } = e.target as HTMLInputElement;

    if (files && files.length > 0) {
      const file = files[0];
      const previewUrl = URL.createObjectURL(file);

      setSystemSettings(prev => ({
        ...prev,
        [name]: file,
        [`${name}_preview`]: previewUrl
      }));
    } else {
      setSystemSettings(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleSystemSettingsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    console.log(systemSettings?.warehouse_status)
    try {
      const formData = new FormData();

      // Append text fields
      formData.append("site_name", systemSettings.site_name);
      formData.append("website_name", systemSettings.website_name);
      formData.append("site_motto", systemSettings.site_motto);
      formData.append("timezone", systemSettings.timezone);
      formData.append("warehouse_status", systemSettings?.warehouse_status);

      // Append files if they exist
      if (systemSettings.site_icon) {
        formData.append("site_icon", systemSettings.site_icon);
      }
      if (systemSettings.system_logo_white) {
        formData.append("system_logo_white", systemSettings.system_logo_white);
      }
      if (systemSettings.system_logo_black) {
        formData.append("system_logo_black", systemSettings.system_logo_black);
      }

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/settings/system-settings`,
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
        toast.error(data.error || "Failed to update system settings");
        return;
      }

      toast.success("System settings updated successfully");
      // Refetch system settings
      await fetchSystemSettings();
    } catch (err) {
      toast.error("Network error occurred");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // General Settings Handlers
  const handleGeneralSettingsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setGeneralSettings(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleGeneralSettingsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/settings/general-settings`,
        {
          method: "POST",
          body: JSON.stringify({
            base_color: generalSettings.base_color,
            base_hov_color: generalSettings.base_hov_color,
            secondary_base_color: generalSettings.secondary_base_color,
            secondary_base_hov_color: generalSettings.secondary_base_hov_color,
          }),
          headers: {
            Authorization: `Bearer ${getCookie("token")}`,
            "Content-Type": "application/json",
          },
        }
      );

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || "Failed to update general settings");
        return;
      }

      toast.success("General settings updated successfully");
    } catch (err) {
      toast.error("Network error occurred");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Cookies Settings Handlers
  const handleCookiesSettingsChange = (agreementText: string) => {
    setCookiesSettings(prev => ({
      ...prev,
      agreement_text: agreementText
    }));
  };

  const handleCookiesToggle = (value: number) => {
    setCookiesSettings(prev => ({
      ...prev,
      show_agreement: value
    }));
  };

  const handleWarehouseToggle = (value: number) => {
    setSystemSettings(prev => ({
      ...prev,
      warehouse_status: value
    }));
  };

  const handleCookiesSettingsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/settings/cookies-settings`,
        {
          method: "POST",
          body: JSON.stringify({
            cookies_agreement_text: cookiesSettings.agreement_text,
            show_cookies_agreement: cookiesSettings.show_agreement,
          }),
          headers: {
            Authorization: `Bearer ${getCookie("token")}`,
            "Content-Type": "application/json",
          },
        }
      );

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || "Failed to update cookies settings");
        return;
      }

      toast.success("Cookies settings updated successfully");
    } catch (err) {
      toast.error("Network error occurred");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };



  if (fetchLoading) {
    return (
      <div className="container-fluid py-4">
        <div className="d-flex justify-content-center align-items-center" style={{ height: '50vh' }}>
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <span className="ms-2">Loading settings...</span>
        </div>
      </div>
    );
  }

  return (
    <PermissionGuard permission="general_settings">
    <div className="container-fluid py-4">
      {/* ---------- TABS ---------- */}
      <ul className="nav nav-tabs mb-4">
        <li className="nav-item">
          <button
            className={`nav-link ${activeTab === "system_settings" ? "active" : ""}`}
            onClick={() => setActiveTab("system_settings")}
          >
            System Settings
          </button>
        </li>

        <li className="nav-item d-none">
          <button
            className={`nav-link ${activeTab === "business_rules" ? "active" : ""}`}
            onClick={() => setActiveTab("business_rules")}
          >
            Business Rules Setup
          </button>
        </li>
      </ul>

      {/* ---------- TAB PANELS ---------- */}

      {/* Business Rules Setup */}
      {activeTab === "business_rules" && (
        <div className="card border-0 shadow-sm rounded-3 mb-4">
          <div className="card-body p-5">
            <h4 className="mb-4">Business Rules Setup</h4>

            <div className="row">
              {businessRules?.map((rule) => (
                <SwitchToggle
                  key={rule.id}
                  label={rule.name}
                  name={rule.field_name}
                  value={rule.value == 1 ? 1 : 0}
                  onChange={() => toggleBusinessRule(rule.value, rule.field_name)}
                  disabled={loading}
                  labelCol={4}
                  inputCol={6}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* System Settings */}
      {activeTab === "system_settings" && (
        <div className="row">
          <div className="col-lg-8 mx-auto">
            {/* System Basic Settings */}
            <div className="card mb-4">
              <div className="card-header">
                <h5 className="mb-0">System Settings</h5>
              </div>
              <div className="card-body">
                <form onSubmit={handleSystemSettingsSubmit}>
                  <div className="form-group row mb-3">
                    <label className="col-sm-3 col-form-label">System Name</label>
                    <div className="col-sm-9">
                      <input
                        type="text"
                        name="site_name"
                        className="form-control"
                        value={systemSettings.site_name}
                        onChange={handleSystemSettingsChange}
                      />
                    </div>
                  </div>

                  <div className="form-group row mb-3 d-none">
                    <label className="col-sm-3 col-form-label">Website Name</label>
                    <div className="col-sm-9">
                      <input
                        type="text"
                        name="website_name"
                        className="form-control"
                        value={systemSettings.website_name}
                        onChange={handleSystemSettingsChange}
                      />
                    </div>
                  </div>

                  <div className="form-group row mb-3">
                    <label className="col-sm-3 col-form-label">Site Motto</label>
                    <div className="col-sm-9">
                      <input
                        type="text"
                        name="site_motto"
                        className="form-control"
                        value={systemSettings.site_motto}
                        onChange={handleSystemSettingsChange}
                      />
                    </div>
                  </div>

                  <div className="form-group row mb-3 d-none">
                    <label className="col-sm-3 col-form-label">System Timezone</label>
                    <div className="col-sm-9">
                      <select
                        name="timezone"
                        className="form-control"
                        value={systemSettings.timezone}
                        onChange={handleSystemSettingsChange}
                      >
                        <option value="UTC">(GMT) UTC</option>
                        <option value="Europe/London">(GMT) London</option>
                      </select>
                    </div>
                  </div>

                  <div className="form-group row mb-3">
                    <label className="col-sm-3 col-form-label">Site Icon</label>
                    <div className="col-sm-9">
                      <div className='py-3'>
                        {systemSettings.site_icon_preview ? (
                          <div className='position-relative d-inline-block'>
                            <img
                              src={systemSettings.site_icon_preview}
                              alt='Preview'
                              className='rounded-3 shadow-sm'
                              style={{
                                width: "100px",
                                height: "100px",
                                objectFit: "cover",
                              }}
                            />
                            <button
                              type='button'
                              className='position-absolute'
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
                              onClick={() => handleDeleteFile("site_icon")}
                            >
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
                      </div>
                      <input
                        type='file'
                        name='site_icon'
                        className='form-control form-control-sm mt-2'
                        accept=".jpg,.jpeg,image/jpeg" 
                        onChange={handleSystemSettingsChange}
                      />
                    </div>
                  </div>

                  <div className="form-group row mb-3">
                    <label className="col-sm-3 col-form-label">System Logo - White</label>
                    <div className="col-sm-9">
                      {systemSettings.system_logo_white_preview ? (
                        <div className='position-relative d-inline-block'>
                          <img
                            src={systemSettings.system_logo_white_preview}
                            alt='Preview'
                            className='rounded-3 shadow-sm'
                            style={{
                              width: "100px",
                              height: "100px",
                              objectFit: "cover",
                            }}
                          />
                          <button
                            type='button'
                            className='position-absolute'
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
                            onClick={() => handleDeleteFile("system_logo_white")}
                          >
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
                        name='system_logo_white'
                        className='form-control form-control-sm mt-2'
                        accept=".jpg,.jpeg,image/jpeg" 
                        onChange={handleSystemSettingsChange}
                      />
                    </div>
                  </div>

                  <div className="form-group row mb-3">
                    <label className="col-sm-3 col-form-label">System Logo - Black</label>
                    <div className="col-sm-9">
                      {systemSettings.system_logo_black_preview ? (
                        <div className='position-relative d-inline-block'>
                          <img
                            src={systemSettings.system_logo_black_preview}
                            alt='Preview'
                            className='rounded-3 shadow-sm'
                            style={{
                              width: "100px",
                              height: "100px",
                              objectFit: "cover",
                            }}
                          />
                          <button
                            type='button'
                            className='position-absolute'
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
                            onClick={() => handleDeleteFile("system_logo_black")}
                          >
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
                        name='system_logo_black'
                        className='form-control form-control-sm mt-2'
                        accept=".jpg,.jpeg,image/jpeg" 
                        onChange={handleSystemSettingsChange}
                      />
                    </div>
                  </div>

                  <div className="form-group row mb-3 mt-4" >
                    

                    <SwitchToggle
                      label="Warehouse Show/Hide Status"
                      name="warehouse_status"
                      value={systemSettings?.warehouse_status} // now works
                      onChange={() => handleWarehouseToggle(systemSettings?.warehouse_status === 1 ? 0 : 1)}
                      disabled={loading}
                      labelCol={4}
                      inputCol={6}
                    />
                  </div>


                  <div className="mt-4 text-right">
                    <button
                      type="submit"
                      className="btn btn-success px-4"
                      disabled={loading}
                    >
                      {loading ? "Updating..." : "Update"}
                    </button>
                  </div>
                </form>
              </div>
            </div>

            {/* General Settings */}
            <div className="card mb-4 d-none">
              <div className="card-header">
                <h5 className="mb-0">General Settings</h5>
              </div>
              <div className="card-body">
                <form onSubmit={handleGeneralSettingsSubmit}>
                  <div className="form-group row mb-3">
                    <label className="col-sm-3 col-form-label">Website Primary Color</label>
                    <div className="col-sm-9">
                      <input
                        type="text"
                        name="base_color"
                        className="form-control"
                        placeholder="#377dff"
                        value={generalSettings.base_color}
                        onChange={handleGeneralSettingsChange}
                      />
                      <small className="text-muted">Hex Color Code</small>
                    </div>
                  </div>

                  <div className="form-group row mb-3">
                    <label className="col-sm-3 col-form-label">Website Primary Hover Color</label>
                    <div className="col-sm-9">
                      <input
                        type="text"
                        name="base_hov_color"
                        placeholder="#377dff"
                        className="form-control"
                        value={generalSettings.base_hov_color}
                        onChange={handleGeneralSettingsChange}
                      />
                      <small className="text-muted">Hex Color Code</small>
                    </div>
                  </div>

                  <div className="form-group row mb-3">
                    <label className="col-sm-3 col-form-label">Website Secondary Color</label>
                    <div className="col-sm-9">
                      <input
                        type="text"
                        name="secondary_base_color"
                        className="form-control"
                        placeholder="#377dff"
                        value={generalSettings.secondary_base_color}
                        onChange={handleGeneralSettingsChange}
                      />
                      <small className="text-muted">Hex Color Code</small>
                    </div>
                  </div>

                  <div className="form-group row mb-3">
                    <label className="col-sm-3 col-form-label">Website Secondary Hover Color</label>
                    <div className="col-sm-9">
                      <input
                        type="text"
                        name="secondary_base_hov_color"
                        placeholder="#377dff"
                        className="form-control"
                        value={generalSettings.secondary_base_hov_color}
                        onChange={handleGeneralSettingsChange}
                      />
                      <small className="text-muted">Hex Color Code</small>
                    </div>
                  </div>

                  <div className="mt-4 text-right">
                    <button
                      type="submit"
                      className="btn btn-success px-4"
                      disabled={loading}
                    >
                      {loading ? "Updating..." : "Update"}
                    </button>
                  </div>
                </form>
              </div>
            </div>

            {/* Cookies Settings */}
            <div className="card d-none">
              <div className="card-header">
                <h5 className="mb-0">Cookies Agreement</h5>
              </div>
              <div className="card-body">
                <form onSubmit={handleCookiesSettingsSubmit}>
                  <div className="form-group row mb-3">
                    <label className="col-sm-3 col-form-label">Cookies Agreement Text</label>
                    <div className="col-sm-9">
                      <TextEditor
                        content={cookiesSettings.agreement_text}
                        onUpdate={handleCookiesSettingsChange}
                        placeholder='Write here...'
                      />
                    </div>
                  </div>

                  <div className="form-group row mb-3 mt-4">
                    <SwitchToggle
                      label="Show Cookies Agreement"
                      name="show_cookies_agreement"
                      value={cookiesSettings.show_agreement}
                      onChange={() => handleCookiesToggle(cookiesSettings.show_agreement === 1 ? 0 : 1)}
                      disabled={loading}
                      labelCol={4}
                      inputCol={6}
                    />
                  </div>

                  <div className="mt-4 text-right">
                    <button
                      type="submit"
                      className="btn btn-success px-4"
                      disabled={loading}
                    >
                      {loading ? "Updating..." : "Update"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>    </PermissionGuard>  );
}