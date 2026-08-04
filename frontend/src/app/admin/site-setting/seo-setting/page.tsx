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


interface SeoSettings {
  meta_title: string;
  meta_description: string;
  meta_keywords: string;
  meta_image: File | null;
  meta_img_preview: string | null;
}



export default function AdminDashboard() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("system_settings");
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);

  const logoInputRef = useRef<HTMLInputElement>(null);

 
  // System Settings State
  const [seoSettings, setSeoSettings] = useState<SeoSettings>({
    meta_title: "meta title",
    meta_description: "meta description",
    meta_keywords: "meta keywords",
    meta_image: "",
    meta_img_preview: ""
  });



  const handleDeleteFile = (field: string) => {
    let previewField = "";

    if (field === "meta_image") {
      previewField = "meta_img_preview";
    }

    setSeoSettings((prev) => ({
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

  const fetchSeoSettings = async () => {
    try {
      const res = await fetch(

        `${process.env.NEXT_PUBLIC_API_URL}/settings/fetch/seo-setting`,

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
      
        setSeoSettings(prev => ({
          ...prev,
          meta_title: data.data.meta_title || "",
          meta_description: data.data.meta_description || "",
          meta_keywords: data.data.meta_keywords || "",
          
          meta_img_preview: data.data.meta_image
            ? `${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${data.data.meta_image}`
            : "",

        }));

      }
    } catch (err) {
      toast.error("Network error while fetching business rules");
      console.error(err);
    }
  };



  // Fetch all data on component mount
  useEffect(() => {
    const fetchAllData = async () => {
      setFetchLoading(true);
      try {
        await Promise.all([
          fetchSeoSettings()
        ]);
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setFetchLoading(false);
      }
    };

    fetchAllData();
  }, []);

  
  const handleSystemSettingsChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value, files } = e.target as HTMLInputElement;

    if (files && files.length > 0) {
      const file = files[0];
      const previewUrl = URL.createObjectURL(file);
      
      setSeoSettings(prev => ({
        ...prev,
        [name]: file,
        [`${name}_preview`]: previewUrl
      }));
    } else {
      setSeoSettings(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleSystemSettingsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const formData = new FormData();

      // Append text fields
      formData.append("meta_title", seoSettings.meta_title);
      formData.append("meta_description", seoSettings.meta_description);
      formData.append("meta_keywords", seoSettings.meta_keywords);
   
      // Append files if they exist
      if (seoSettings.meta_image) {
        formData.append("meta_image", seoSettings.meta_image);
      }
    
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/settings/seo-settings`,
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
        toast.error(data.error || "Failed to update SEO settings");
        return;
      }

      toast.success("SEO settings updated successfully");
  
      await fetchSeoSettings();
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
    <div className="container-fluid py-4">
      
        <div className="row">
          <div className="col-lg-8 mx-auto">
            {/* System Basic Settings */}
            <div className="card mb-4">
              <div className="card-header">
                <h5 className="mb-0">Global SEO</h5>
              </div>
              <div className="card-body">
                <form onSubmit={handleSystemSettingsSubmit}>
                  <div className="form-group row mb-3">
                    <label className="col-sm-3 col-form-label">Meta Title</label>
                    <div className="col-sm-9">
                      <input
                        type="text"
                        name="meta_title"
                        className="form-control"
                        value={seoSettings.meta_title}
                        onChange={handleSystemSettingsChange}
                      />
                    </div>
                  </div>

                  <div className="form-group row mb-3">
                    <label className="col-sm-3 col-form-label">Meta Description</label>
                    <div className="col-sm-9">
                      <input
                        type="text"
                        name="meta_description"
                        className="form-control"
                        value={seoSettings.meta_description}
                        onChange={handleSystemSettingsChange}
                      />
                    </div>
                  </div>

                  <div className="form-group row mb-3">
                    <label className="col-sm-3 col-form-label">Meta Keywords</label>
                    <div className="col-sm-9">
                      <input
                        type="text"
                        name="meta_keywords"
                        className="form-control"
                        value={seoSettings.meta_keywords}
                        onChange={handleSystemSettingsChange}
                      />
                    </div>
                  </div>

                  

                  <div className="form-group row mb-3">
                    <label className="col-sm-3 col-form-label">Meta Image</label>
                    <div className="col-sm-9">
                      <div className='py-3'>
                        {seoSettings.meta_img_preview ? (
                          <div className='position-relative d-inline-block'>
                            <img
                              src={seoSettings.meta_img_preview}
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
                              onClick={() => handleDeleteFile("meta_image")}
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
                        name='meta_image'
                        className='form-control form-control-sm mt-2'
                        accept=".jpg,.jpeg,image/jpeg" 
                        onChange={handleSystemSettingsChange}
                      />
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
          </div>
        </div>
   
    </div>
  );
}