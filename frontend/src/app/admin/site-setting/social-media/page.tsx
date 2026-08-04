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


interface socialMedia {
  facebook_link: string;
  instagram_link: string;
  twitter_link: string;
  linkedin_link: string;
  youtube_link: string;
 
}



export default function AdminDashboard() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("system_settings");
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);

  const logoInputRef = useRef<HTMLInputElement>(null);

 
  // System Settings State
  const [socialMedia, setSocialMedia] = useState<socialMedia>({
    facebook_link: "",
    instagram_link: "",
    twitter_link: "",
    linkedin_link: "",
    youtube_link: ""
  });



  const fetchSocialMedia = async () => {
    try {
      const res = await fetch(

        `${process.env.NEXT_PUBLIC_API_URL}/settings/fetch/social-setting`,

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
      
        setSocialMedia(prev => ({
          ...prev,
          facebook_link: data.data.facebook_link || "",
          twitter_link: data.data.twitter_link || "",
          youtube_link: data.data.youtube_link || "",
          instagram_link: data.data.instagram_link || "",
          linkedin_link: data.data.linkedin_link || "",
        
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
          fetchSocialMedia()
        ]);
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setFetchLoading(false);
      }
    };

    fetchAllData();
  }, []);

  
  const handleSocialMediaChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value, files } = e.target as HTMLInputElement;

      setSocialMedia(prev => ({
        ...prev,
        [name]: value
      }));
    
  };

  const handleSocialMediaSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      
   
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/settings/social-media`,
        {
            method: "POST",
            headers: {
            Authorization: `Bearer ${getCookie("token")}`,
            "Content-Type": "application/json",
            },
            body: JSON.stringify(socialMedia),
        }
        );

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || "Failed to update Social media");
        return;
      }

      toast.success("Social media updated successfully");
  
      await fetchSocialMedia();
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
    <PermissionGuard permission="social_media">
    <div className="container-fluid py-4">
      
        <div className="row">
          <div className="col-lg-10 mx-auto">
            {/* System Basic Settings */}
            <div className="card mb-4">
              <div className="card-header">
                <h5 className="mb-0">Social Media</h5>
              </div>
              <div className="card-body">
                
                <form onSubmit={handleSocialMediaSubmit}>
                  <div className="form-group row mb-3">
                    <label className="col-sm-3 col-form-label">Facebook</label>
                    <div className="col-sm-9">
                      <input
                        type="text"
                        name="facebook_link"
                        className="form-control"
                        value={socialMedia.facebook_link}
                        onChange={handleSocialMediaChange}
                      />
                    </div>
                  </div>

                  <div className="form-group row mb-3">
                    <label className="col-sm-3 col-form-label">Instagram</label>
                    <div className="col-sm-9">
                      <input
                        type="text"
                        name="instagram_link"
                        className="form-control"
                        value={socialMedia.instagram_link}
                        onChange={handleSocialMediaChange}
                      />
                    </div>
                  </div>

                  <div className="form-group row mb-3">
                    <label className="col-sm-3 col-form-label">Twitter</label>
                    <div className="col-sm-9">
                      <input
                        type="text"
                        name="twitter_link"
                        className="form-control"
                        value={socialMedia.twitter_link}
                        onChange={handleSocialMediaChange}
                      />
                    </div>
                  </div>

                  <div className="form-group row mb-3">
                    <label className="col-sm-3 col-form-label">LinkedIn</label>
                    <div className="col-sm-9">
                      <input
                        type="text"
                        name="linkedin_link"
                        className="form-control"
                        value={socialMedia.linkedin_link}
                        onChange={handleSocialMediaChange}
                      />
                    </div>
                  </div>

                  
                  <div className="form-group row mb-3">
                    <label className="col-sm-3 col-form-label">Youtube</label>
                    <div className="col-sm-9">
                      <input
                        type="text"
                        name="youtube_link"
                        className="form-control"
                        value={socialMedia.youtube_link}
                        onChange={handleSocialMediaChange}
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
    </PermissionGuard>
  );
}