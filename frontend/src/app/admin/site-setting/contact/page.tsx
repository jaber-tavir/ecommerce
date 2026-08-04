"use client";

import { useState, useEffect } from "react";
import { getCookie } from "cookies-next";
import { toast } from "react-toastify";
import PermissionGuard from "@/components/partials/PermissionGuard";

interface ContactSettings {
  address: string;
  support_phone: string;
  support_email: string;
}

export default function ContactSettingsPage() {
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);

  const [contact, setContact] = useState<ContactSettings>({
    address: "",
    support_phone: "",
    support_email: "",
  });

  // =========== Fetch Existing Settings ===========
  const fetchContactSettings = async () => {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/settings/fetch/contact-settings`,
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
        toast.error(data.error || "Failed to fetch contact settings");
        return;
      }

      if (data.success && data.data) {
        setContact({
          address: data.data?.address || "",
          support_phone: data.data?.support_phone || "",
          support_email: data.data?.support_email || "",
        });
      }
    } catch (err) {
      toast.error("Network error while fetching settings");
      console.error(err);
    }
  };

  useEffect(() => {
    const loadData = async () => {
      setFetchLoading(true);
      await fetchContactSettings();
      setFetchLoading(false);
    };

    loadData();
  }, []);

  // =========== Handle Input ===========
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setContact((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  // =========== Submit ===========
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/settings/contact-settings`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${getCookie("token")}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(contact),
        }
      );

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || "Failed to update contact settings");
        return;
      }

      toast.success("Contact settings saved successfully!");

      await fetchContactSettings();
    } catch (err) {
      toast.error("Network error");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // =========== Loading State ===========
  if (fetchLoading) {
    return (
      <div className="container-fluid py-4">
        <div className="d-flex justify-content-center align-items-center" style={{ height: "50vh" }}>
          <div className="spinner-border text-primary"></div>
          <span className="ms-2">Loading settings...</span>
        </div>
      </div>
    );
  }

  return (
    <PermissionGuard permission="contacts">
    <div className="container-fluid py-4">
      <div className="row">
        <div className="col-lg-10 mx-auto">
          <div className="card mb-4">
            <div className="card-header">
              <h5 className="mb-0">Contact Settings</h5>
            </div>

            <div className="card-body">
              <form onSubmit={handleSubmit}>
                
                {/* Address */}
                <div className="form-group row mb-3">
                  <label className="col-sm-3 col-form-label">Address</label>
                  <div className="col-sm-9">
                    <textarea
                      name="address"
                      rows={3}
                      className="form-control"
                      value={contact.address}
                      onChange={handleChange}
                      placeholder="Full office address"
                    />
                  </div>
                </div>

                {/* Phone */}
                <div className="form-group row mb-3">
                  <label className="col-sm-3 col-form-label">Support Phone</label>
                  <div className="col-sm-9">
                    <input
                      type="text"
                      name="support_phone"
                      className="form-control"
                      value={contact.support_phone}
                      onChange={handleChange}
                      placeholder="+8801XXXXXXXX"
                    />
                  </div>
                </div>

                {/* Email */}
                <div className="form-group row mb-3">
                  <label className="col-sm-3 col-form-label">Support Email</label>
                  <div className="col-sm-9">
                    <input
                      type="email"
                      name="support_email"
                      className="form-control"
                      value={contact.support_email}
                      onChange={handleChange}
                      placeholder="support@domain.com"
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
