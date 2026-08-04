// src/app/admin/dashboard/page.tsx
"use client";

import { useState, useEffect, useRef } from "react";
import "react-date-range/dist/styles.css";
import "react-date-range/dist/theme/default.css";

import { getCookie } from "cookies-next";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
import SwitchToggle from "@/components/SwitchToggle";


interface pixelSettings {
    facebook_pixel: number;
    facebook_pixel_id: string;
    google_analytics: number;
    google_analytic_tracking_id: string;
}



export default function AdminDashboard() {
    const router = useRouter();
    const [activeTab, setActiveTab] = useState("system_settings");
    const [loading, setLoading] = useState(false);
    const [fetchLoading, setFetchLoading] = useState(true);

    const logoInputRef = useRef<HTMLInputElement>(null);


    // System Settings State
    const [pixelSettings, setPixelSettings] = useState<pixelSettings>({
        facebook_pixel: 0,
        facebook_pixel_id: "",
        google_analytics: 0,
        google_analytic_tracking_id: "",
        
    });


    const fetchPixelSettings = async () => {
        try {
            const res = await fetch(

                `${process.env.NEXT_PUBLIC_API_URL}/settings/fetch/pixel-setting`,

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

                setPixelSettings(prev => ({
                    ...prev,
                    facebook_pixel: data.data.facebook_pixel || 0,
                    facebook_pixel_id: data.data.facebook_pixel_id || "",
                    google_analytics: data.data.google_analytics || 0,
                    google_analytic_tracking_id: data.data.google_analytic_tracking_id || "",

                  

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
                    fetchPixelSettings()
                ]);
            } catch (error) {
                console.error("Error fetching data:", error);
            } finally {
                setFetchLoading(false);
            }
        };

        fetchAllData();
    }, []);


    const handlePixelSettingChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
    ) => {
        const { name, value, files } = e.target as HTMLInputElement;

        
            setPixelSettings(prev => ({
                ...prev,
                [name]: value
            }));
        
    };


 const handlePixcelToggle = (value: number,field: string) => {
     
    console.log('value is',value)
    setPixelSettings(prev => ({
      ...prev,
      [field]: value
    }));
  };

    const handlePixelSettingsSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
           

        const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/settings/pixel-setting`,
        {
            method: "POST",
            headers: {
            Authorization: `Bearer ${getCookie("token")}`,
            "Content-Type": "application/json",
            },
            body: JSON.stringify(pixelSettings),
        }
        );

            const data = await res.json();

            if (!res.ok) {
                toast.error(data.error || "Failed to update SEO settings");
                return;
            }

            toast.success("SEO settings updated successfully");

            await fetchPixelSettings();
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
                    <div className="card">
                        <div className="card-header">
                            <h5 className="mb-0">Pixel Setting</h5>
                        </div>
                        <div className="card-body">
                            <form onSubmit={handlePixelSettingsSubmit}>

                                 <div className="form-group row mb-3 mt-4">
                                    <SwitchToggle
                                        label="Facebook Pixel"
                                        name="facebook_pixel"
                                        value={pixelSettings.facebook_pixel?? 0}
                                        onChange={() => handlePixcelToggle(pixelSettings.facebook_pixel === 1 ? 0 : 1, "facebook_pixel")}
                                        disabled={loading}
                                        labelCol={4}
                                        inputCol={6}
                                    />
                                </div>

                                    <div className="form-group row mb-3">
                                            <label className="col-sm-3 col-form-label">Facebook Pixel ID</label>
                                            <div className="col-sm-9">
                                                <input
                                                    type="text"
                                                    name="facebook_pixel_id"
                                                    className="form-control"
                                                    value={pixelSettings.facebook_pixel_id}
                                                    onChange={handlePixelSettingChange}
                                                />
                                         </div>
                                  </div>

                                  <div className="form-group row mb-3 mt-4">
                                    <SwitchToggle
                                        label="Google Analytics"
                                        name="google_analytics"
                                        value={pixelSettings.google_analytics?? 0}
                                        onChange={() => handlePixcelToggle(pixelSettings.google_analytics === 1 ? 0 : 1, "google_analytics")}
                                        disabled={loading}
                                        labelCol={4}
                                        inputCol={6}
                                    />
                                </div>

                                    <div className="form-group row mb-3">
                                            <label className="col-sm-3 col-form-label">Google Analytic Tracking ID</label>
                                            <div className="col-sm-9">
                                                <input
                                                    type="text"
                                                    name="google_analytic_tracking_id"
                                                    className="form-control"
                                                    value={pixelSettings.google_analytic_tracking_id}
                                                    onChange={handlePixelSettingChange}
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