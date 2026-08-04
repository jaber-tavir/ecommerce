"use client";
import { useEffect, useState } from "react";
import { getCookie } from "cookies-next";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import Link from "next/link";
import Select from "react-select";
import { Plus, ArrowLeft, Save, Info } from "lucide-react";
import { type } from './../../../../../.next/types/routes.d';

interface OptionType {
  value: string;
  label: string;
}

export default function CreateWarehousePage() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);

  /* ---------- Location data ---------- */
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
    address: ""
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
  }, []);

  /* ---------- Submit ---------- */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/warehouses`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${getCookie("token")}`,
          },
          body: JSON.stringify(form),
        }
      );

      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || "Failed");

      toast.success("Warehouse created successfully");
      router.replace("/seller/warehouse/list");
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  console.log('form',form)

  return (
     <div className="card border-0 shadow-sm rounded-3 overflow-hidden mb-3">
      <div className="card-header bg-white d-flex justify-content-between">
        <div className="d-flex align-items-center">
          <Plus className="me-2 text-primary" />
          <div>
            <h5 className="mb-0">Create Warehouse</h5>
            <small className="text-muted">Add warehouse location</small>
          </div>
        </div>
        <Link href="/admin/warehouse" className="btn btn-outline-secondary">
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
                />
              </div>

              {/* State */}
              <div className="mb-3 col-md-4">
                <label className="form-label">State <span className="text-danger">*</span></label>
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
                />
              </div>

              {/* City */}
              <div className="mb-3 col-md-4">
                <label className="form-label">City <span className="text-danger">*</span></label>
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
              {submitting ? "Saving..." : (
                <>
                  <Save size={16} className="me-1" /> Create Warehouse
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
