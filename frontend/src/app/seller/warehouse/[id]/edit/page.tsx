"use client";
import { useEffect, useState } from "react";
import { getCookie } from "cookies-next";
import { useRouter, useParams } from "next/navigation";
import { toast } from "react-toastify";
import Link from "next/link";
import Select from "react-select";
import { ArrowLeft, Save, Edit2 } from "lucide-react";

interface OptionType {
  value: string;
  label: string;
}

export default function EditWarehousePage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  /* ---------- Location ---------- */
  const [countries, setCountries] = useState<OptionType[]>([]);
  const [states, setStates] = useState<OptionType[]>([]);
  const [cities, setCities] = useState<OptionType[]>([]);

  /* ---------- Form ---------- */
  const [form, setForm] = useState({
    title: "",
    contact_person: "",
    phone: "",
    country_id: "",
    state_id: "",
    city_id: "",
    postal_code: "",
    status: "1",
    address: "",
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

    // 🔥 IMPORTANT: value must be string
    return json.map((d: any) => ({
      value: d.id.toString(),
      label: d.name,
    }));
  };

  /* ---------- Load warehouse ---------- */
  useEffect(() => {
    const load = async () => {
      try {
        // 1️⃣ load countries
        const countryData = await fetchData("countries");
        setCountries(countryData);

        // 2️⃣ load warehouse
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/warehouses/${id}`,
          {
            headers: {
              Authorization: `Bearer ${getCookie("token")}`,
            },
          }
        );

        if (!res.ok) throw new Error("Failed to load warehouse");

        const { data: w } = await res.json();

        // 3️⃣ set form (string ids)
        setForm({
          title: w.title || "",
          contact_person: w.contact_person || "",
          phone: w.phone || "",
          country_id: w.country_id?.toString() || "",
          state_id: w.state_id?.toString() || "",
          city_id: w.city_id?.toString() || "",
          postal_code: w.postal_code || "",
          status: w.status?.toString() || "1",
          address: w.address?.toString() || "",
        
        });

        // 4️⃣ load states
        if (w.country_id) {
          const stateData = await fetchData("states", {
            country_id: w.country_id,
          });
          setStates(stateData);
        }

        // 5️⃣ load cities
        if (w.state_id) {
          const cityData = await fetchData("cities", {
            state_id: w.state_id,
          });
          setCities(cityData);
        }
      } catch (err: any) {
        toast.error(err.message);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [id]);

  /* ---------- Update ---------- */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/warehouses/${id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${getCookie("token")}`,
          },
          body: JSON.stringify(form),
        }
      );

      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || "Update failed");

      toast.success("Warehouse updated successfully");
      router.replace("/seller/warehouse/list");
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary" />
      </div>
    );
  }

  return (
    <div className="card border-0 shadow-sm rounded-3 overflow-hidden mb-3">
      <div className="card-header bg-white d-flex justify-content-between">
        <div className="d-flex align-items-center">
          <Edit2 className="me-2 text-primary" />
          <div>
            <h5 className="mb-0">Edit Warehouse</h5>
            <small className="text-muted">Update warehouse information</small>
          </div>
        </div>
        <Link href="/seller/warehouse/list" className="btn btn-outline-secondary">
          <ArrowLeft size={16} /> Back
        </Link>
      </div>

      <div className="card-body p-4">
        <form onSubmit={handleSubmit}>
          <div className="card bg-light border-0">
            <div className="card-body p-4 row">

              {/* Title */}
              <div className="mb-3 col-md-4">
                <label className="form-label">Warehouse Title <span className="text-danger">*</span></label>
                <input
                  className="form-control"
                  required
                  value={form.title}
                  onChange={(e) =>
                    setForm({ ...form, title: e.target.value })
                  }
                />
              </div>

              {/* Contact */}
              <div className="mb-3 col-md-4">
                <label className="form-label">Contact Person <span className="text-danger">*</span></label>
                <input
                  className="form-control"
                  required
                  value={form.contact_person}
                  onChange={(e) =>
                    setForm({ ...form, contact_person: e.target.value })
                  }
                />
              </div>

              {/* Phone */}
              <div className="mb-3 col-md-4">
                <label className="form-label">Phone <span className="text-danger">*</span></label>
                <input
                 type="text"
                  className="form-control"
                  required
                  value={form.phone}
                  onChange={(e) =>
                    setForm({ ...form, phone: e.target.value.replace(/\D/g, ""), })
                  }
                />
              </div>

              {/* Country */}
              <div className="mb-3 col-md-4">
                <label className="form-label">Country <span className="text-danger">*</span></label>
                <Select
                  options={countries}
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
                      setStates(
                        await fetchData("states", {
                          country_id: selected.value,
                        })
                      );
                    } else {
                      setStates([]);
                    }
                  }}
                />
              </div>

              {/* State */}
              <div className="mb-3 col-md-4">
                <label className="form-label">State <span className="text-danger">*</span></label>
                <Select
                  options={states}
                  value={states.find(s => s.value === form.state_id) || null}
                  onChange={async (selected) => {
                    setForm({
                      ...form,
                      state_id: selected?.value || "",
                      city_id: "",
                    });
                    if (selected) {
                      setCities(
                        await fetchData("cities", {
                          state_id: selected.value,
                        })
                      );
                    } else {
                      setCities([]);
                    }
                  }}
                />
              </div>

              {/* City */}
              <div className="mb-3 col-md-4">
                <label className="form-label">City <span className="text-danger">*</span></label>
                <Select
                  options={cities}
                  value={cities.find(c => c.value === form.city_id) || null}
                  onChange={(selected) =>
                    setForm({ ...form, city_id: selected?.value || "" })
                  }
                />
              </div>

              {/* Postal */}
              <div className="mb-3 col-md-4">
                <label className="form-label">Postal Code</label>
                <input
                  className="form-control"
                  value={form.postal_code}
                  onChange={(e) =>
                    setForm({ ...form, postal_code: e.target.value })
                  }
                />
              </div>

              {/* Status */}
              <div className="col-md-4">
                <label className="form-label">Status</label>
                <select
                  className="form-select"
                  value={form.status}
                  onChange={(e) =>
                    setForm({ ...form, status: e.target.value })
                  }
                >
                  <option value="1">Active</option>
                  <option value="0">Inactive</option>
                </select>
              </div>

               <div className="col-md-4">
                <label className="form-label">Address</label>
               <input type="text"
                      name="address"
                      value={form.address}
                      onChange={(e) =>
                     setForm({ ...form, address: e.target.value })
                     }
                      placeholder="Address"
                      className={`form-control`}
                  />
              </div>

            </div>
          </div>

          <div className="text-end mt-4">
            <button className="btn btn-primary" disabled={submitting}>
              {submitting ? "Updating..." : (
                <>
                  <Save size={16} className="me-1" /> Update Warehouse
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
