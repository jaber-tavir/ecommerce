"use client";
import { useState, useEffect } from "react";
import { MoreVertical, Edit, Star, Trash2, Plus } from "lucide-react";
import Select from "react-select";
import { toast } from "react-hot-toast";
import { getCookie } from "cookies-next";
import Swal from "sweetalert2";
import { useTheme } from "../../hooks/useTheme";
import { useIsDark } from "../../hooks/useIsDark";

const AddressList = () => {
  // const { darkMode } = useTheme();
  const darkMode = useIsDark();

  const [openMenu, setOpenMenu] = useState<number | null>(null);
  const [showAddressModal, setShowAddressModal] = useState(false);

  const [countries, setCountries] = useState<any[]>([]);
  const [states, setStates] = useState<any[]>([]);
  const [cities, setCities] = useState<any[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState<number | null>(null);

  const [formBillingData, setFormBillingData] = useState({
    phone: "",
    address: "",
    first_name: "",
    last_name: "",
    postal_code: "",
    country_id: "",
    state_id: "",
    city_id: "",
    country: "",
    state: "",
    city: "",
  });

  const [addresses, setAddresses] = useState<any[]>([]);

  useEffect(() => {
    document.body.style.overflow = showAddressModal ? "hidden" : "auto";
  }, [showAddressModal]);

  const handleBillingAddressChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormBillingData({ ...formBillingData, [e.target.name]: e.target.value });
  };

  useEffect(() => {
    fetchData("countries").then(setCountries);
    fetchAddress();
  }, []);

  const fetchData = async (endpoint: string, body = {}) => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/get/${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: Object.keys(body).length ? JSON.stringify(body) : undefined,
      });
      const json = await res.json();
      return json.map((d: any) => ({
        value: d.id,
        label: `${d.name}`,
      }));
    } catch (err) {
      console.error("Error fetching", endpoint, err);
      return [];
    }
  };

  const fetchAddress = async () => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/users/customer/fetch/address`, {
        method: "GET",
        headers: { Authorization: `Bearer ${getCookie("token")}` },
      });
      const json = await res.json();
      setAddresses(json.data);
    } catch (err) {
      console.error("Error fetching addresses", err);
    }
  };

  const selectStyles = {
    menuPortal: (base: any) => ({ ...base, zIndex: 9999 }),
    menu: (base: any) => ({ ...base, zIndex: 9999 }),
    control: (base: any) => ({
      ...base,
      backgroundColor: darkMode ? "#022c33" : "#fff",
      color: darkMode ? "#e0e0e0" : "#000",
      borderColor: darkMode ? "#555" : "#ccc",
    }),
    singleValue: (base: any) => ({
      ...base,
      color: darkMode ? "#e0e0e0" : "#000",
    }),
    placeholder: (base: any) => ({
      ...base,
      color: darkMode ? "#aaa" : "#888",
    }),
    option: (base: any, state: any) => ({
      ...base,
      backgroundColor: state.isFocused
        ? (darkMode ? "#1a2a32" : "#e5e7eb")
        : "transparent",
      color: darkMode ? "#e0e0e0" : "#000",
    }),
  };

  const submitAddress = async () => {
    const requiredFields = [
      "phone",
      "address",
      "first_name",
      "last_name",
      "country",
      "state",
      "city",
      "postal_code",
    ];

    for (const field of requiredFields) {
      if (!formBillingData[field as keyof typeof formBillingData]) {
        toast.error(`Please fill the ${field.replace("_", " ")} field`);
        return;
      }
    }

    setSubmitting(true);
    const payload = { ...formBillingData };

    try {
      const url = editingAddressId
        ? `${process.env.NEXT_PUBLIC_API_URL}/users/customer/shipping/address/edit/${editingAddressId}`
        : `${process.env.NEXT_PUBLIC_API_URL}/users/customer/shipping-address/add`;
      const method = editingAddressId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        body: JSON.stringify(payload),
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getCookie("token")}`,
        },
      });

      const data = await res.json();
      if (data.success) {
        toast.success(data.message || (editingAddressId ? "Address updated successfully" : "Address added successfully"));
        setShowAddressModal(false);
        resetForm();
        fetchAddress();
      } else toast.error(data.message || "Something went wrong");
    } catch (err) {
      console.error("Request failed:", err);
      toast.error("Failed to save address");
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = async (address: any) => {
    const nameParts = address.shipping_name?.split(" ") || [];
    setFormBillingData({
      phone: address.phone || "",
      address: address.address || "",
      first_name: nameParts[0] || "",
      last_name: nameParts.slice(1).join(" ") || "",
      postal_code: address.postal_code || "",
      country_id: address.country?.id || "",
      state_id: address.state?.id || "",
      city_id: address.city?.id || "",
      country: address.country?.name || "",
      state: address.state?.name || "",
      city: address.city?.name || "",
    });

    setEditingAddressId(address.id);

    if (address.country?.id) {
      setStates(await fetchData("states", { country_id: address.country.id }));
    }
    if (address.state?.id) {
      setCities(await fetchData("cities", { state_id: address.state.id }));
    }

    setShowAddressModal(true);
    setOpenMenu(null);
  };

  const handleDelete = async (id: any) => {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: "This action cannot be undone.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, delete it!",
      cancelButtonText: "Cancel",
    });

    if (result.isConfirmed) {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/users/customer/address/${id}`, {
          method: "DELETE",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${getCookie("token")}` },
        });
        if (!res.ok) throw new Error(`Failed to delete: ${res.status}`);
        const data = await res.json();
        toast.success(data.message);
        fetchAddress();
      } catch {
        toast.error("Something went wrong");
      }
    }
  };

  const handleMakeDefault = async (id: any) => {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: "Do you want to mark this address as default?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, mark as default",
      cancelButtonText: "Cancel",
    });

    if (result.isConfirmed) {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/users/address/${id}/make-default`, {
          method: "PUT",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${getCookie("token")}` },
        });
        if (!res.ok) throw new Error(`Failed to update: ${res.status}`);
        const data = await res.json();
        toast.success(data.message);
        fetchAddress();
      } catch (err) {
        console.error(err);
        toast.error("Something went wrong");
      }
    }
  };

  const resetForm = () => {
    setFormBillingData({
      phone: "",
      address: "",
      first_name: "",
      last_name: "",
      postal_code: "",
      country_id: "",
      state_id: "",
      city_id: "",
      country: "",
      state: "",
      city: "",
    });
    setEditingAddressId(null);
    setStates([]);
    setCities([]);
  };

  const primaryButton = darkMode
    ? "bg-cyan-500 hover:bg-cyan-600 text-white"
    : "bg-[#ff9900] hover:bg-orange-600 text-white";

  const secondaryButton = darkMode
    ? "bg-gray-700 hover:bg-gray-600 text-gray-200"
    : "bg-gray-200 hover:bg-gray-300 text-gray-800";

  return (
    <div className={`${darkMode ? "bg-[#0f262d] text-gray-200 border-[#0f3f47]" : "bg-white text-gray-800 border"} xmax-w-3xl mx-auto border p-6 rounded-lg transition-all`}>
      <h2 className="text-xl font-semibold mb-6 border-b pb-3">Address</h2>

      <div className="space-y-4">
        {addresses?.map((item: any) => (
          <div
            key={item.id}
            className={`border p-4 relative ${item.set_default ? "border-[#ff9900]" : darkMode ? "border-gray-600" : "border-gray-200"} rounded-md`}
          >
            <div className="flex justify-between">
              <div className="text-sm space-y-1">
                <p><span className="font-semibold">Full Name:</span> {item.shipping_name}</p>
                <p><span className="font-semibold">Address:</span> {item.address}</p>
                <p><span className="font-semibold">Country:</span> {item.country?.name}</p>
                <p><span className="font-semibold">State:</span> {item.state?.name}</p>
                <p><span className="font-semibold">City:</span> {item.city?.name}</p>
                <p><span className="font-semibold">Postal Code:</span> {item.postal_code}</p>
                <p><span className="font-semibold">Phone:</span> {item.phone}</p>
                {item.set_default === 1 && <p className="text-xs text-[#ff9900] font-medium">Default Address</p>}
              </div>

              <div className="relative">
                <button
                  onClick={() => setOpenMenu(openMenu === item.id ? null : item.id)}
                  className={`p-2 rounded-md ${darkMode ? "hover:bg-gray-700" : "hover:bg-gray-100"}`}
                >
                  <MoreVertical className="w-5 h-5" />
                </button>

                {openMenu === item.id && (
                  <div className={`${darkMode ? "bg-[#022c33] border-gray-600 text-gray-200" : "bg-white border"} absolute right-0 mt-2 w-44 border rounded-md shadow-md z-10`}>
                    <button onClick={() => handleEdit(item)} className="flex items-center gap-2 w-full text-left px-4 py-2 text-sm hover:bg-gray-100">
                      <Edit size={14} /> Edit
                    </button>
                    <button onClick={() => handleMakeDefault(item.id)} disabled={item.set_default} className={`flex items-center gap-2 w-full text-left px-4 py-2 text-sm ${item.set_default ? "text-gray-400 cursor-not-allowed" : "hover:bg-gray-100"}`}>
                      <Star size={14} /> Make Default
                    </button>
                    <button onClick={() => handleDelete(item.id)} className="flex items-center gap-2 w-full text-left px-4 py-2 text-sm text-red-500 hover:bg-red-50">
                      <Trash2 size={14} /> Delete
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6">
        <button
          onClick={() => { setShowAddressModal(true); resetForm(); }}
          className={`${primaryButton} w-full flex items-center justify-center gap-2 py-3 rounded-md transition`}
        >
          <Plus className="w-4 h-4" /> Add New Address
        </button>
      </div>

      {showAddressModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className={`${darkMode ? "bg-[#0f262d] text-gray-200 border-gray-600" : "bg-white text-gray-800 border"} rounded-lg shadow-lg w-full max-w-2xl p-6 relative max-h-[90vh] overflow-y-auto transition-all border`}>
            <button onClick={() => { setShowAddressModal(false); resetForm(); }} className="absolute top-3 right-3 hover:text-gray-400">✕</button>

            <h2 className="text-xl font-bold mb-4">{editingAddressId ? "Edit Address" : "Add New Billing Address"}</h2>

            <div className="space-y-4">
              <div className="flex gap-4">
                <input type="text" name="first_name" placeholder="First Name" value={formBillingData.first_name} onChange={handleBillingAddressChange} className={`${darkMode ? "bg-[#022c33] text-gray-200 border-gray-600 placeholder-gray-400" : "bg-white text-gray-800 border-gray-300 placeholder-gray-500"} flex-1 border p-3 rounded focus:outline-none focus:ring-2 focus:ring-cyan-500`} />
                <input type="text" name="last_name" placeholder="Last Name" value={formBillingData.last_name} onChange={handleBillingAddressChange} className={`${darkMode ? "bg-[#022c33] text-gray-200 border-gray-600 placeholder-gray-400" : "bg-white text-gray-800 border-gray-300 placeholder-gray-500"} flex-1 border p-3 rounded focus:outline-none focus:ring-2 focus:ring-cyan-500`} />
              </div>

              <div className="flex gap-4">
                <input type="number" name="phone" placeholder="Enter Phone" value={formBillingData.phone} onChange={handleBillingAddressChange} className={`${darkMode ? "bg-[#022c33] text-gray-200 border-gray-600 placeholder-gray-400" : "bg-white text-gray-800 border-gray-300 placeholder-gray-500"} flex-1 border p-3 rounded focus:outline-none focus:ring-2 focus:ring-cyan-500`} />
                <input type="text" name="address" placeholder="Address" value={formBillingData.address} onChange={handleBillingAddressChange} className={`${darkMode ? "bg-[#022c33] text-gray-200 border-gray-600 placeholder-gray-400" : "bg-white text-gray-800 border-gray-300 placeholder-gray-500"} flex-1 border p-3 rounded focus:outline-none focus:ring-2 focus:ring-cyan-500`} />
              </div>

              <div className="flex gap-4">
                <input type="text" name="postal_code" placeholder="Postal Code" value={formBillingData.postal_code} onChange={handleBillingAddressChange} className={`${darkMode ? "bg-[#022c33] text-gray-200 border-gray-600 placeholder-gray-400" : "bg-white text-gray-800 border-gray-300 placeholder-gray-500"} flex-1 border p-3 rounded focus:outline-none focus:ring-2 focus:ring-cyan-500`} />
              </div>

              {/* Country/State/City Selects */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Country */}
                <div className="flex flex-col">
                  <label className="mb-1 font-medium">Country</label>
                  <Select
                    options={countries}
                    value={countries.find(c => c.value === formBillingData.country_id) || null}
                    onChange={async (selected) => {
                      setFormBillingData((prev) => ({ 
                        ...prev, 
                        country_id: selected?.value || "", 
                        country: selected?.label || "", 
                        state_id: "", 
                        state: "", 
                        city_id: "", 
                        city: "" 
                      }));
                      if (selected) {
                        setStates(await fetchData("states", { country_id: selected.value }));
                      } else {
                        setStates([]);
                      }
                      setCities([]);
                    }}
                    placeholder="Select Country"
                    isClearable
                    menuPortalTarget={typeof document !== 'undefined' ? document.body : undefined}
                    menuPosition="fixed"
                    styles={selectStyles}
                  />
                </div>
                {/* State */}
                <div className="flex flex-col">
                  <label className="mb-1 font-medium">State</label>
                  <Select
                    options={states}
                    value={states.find(s => s.value === formBillingData.state_id) || null}
                    onChange={async (selected) => {
                      setFormBillingData((prev) => ({ 
                        ...prev, 
                        state_id: selected?.value || "", 
                        state: selected?.label || "", 
                        city_id: "", 
                        city: "" 
                      }));
                      if (selected) {
                        setCities(await fetchData("cities", { state_id: selected.value }));
                      } else {
                        setCities([]);
                      }
                    }}
                    placeholder="Select State"
                    isClearable
                    disabled={!formBillingData.country_id}
                    menuPortalTarget={typeof document !== 'undefined' ? document.body : undefined}
                    menuPosition="fixed"
                    styles={selectStyles}
                  />
                </div>
                {/* City */}
                <div className="flex flex-col">
                  <label className="mb-1 font-medium">City</label>
                  <Select
                    options={cities}
                    value={cities.find(c => c.value === formBillingData.city_id) || null}
                    onChange={(selected) => {
                      setFormBillingData((prev) => ({ 
                        ...prev, 
                        city_id: selected?.value || "", 
                        city: selected?.label || "" 
                      }));
                    }}
                    placeholder="Select City"
                    isClearable
                    disabled={!formBillingData.state_id}
                    menuPortalTarget={typeof document !== 'undefined' ? document.body : undefined}
                    menuPosition="fixed"
                    styles={selectStyles}
                  />
                </div>
              </div>

              {/* Modal Buttons */}
              <div className="flex justify-end gap-3 mt-6">
                <button onClick={() => { setShowAddressModal(false); resetForm(); }} className={`${secondaryButton} px-4 py-2 rounded-lg`}>Cancel</button>
                <button onClick={submitAddress} disabled={submitting} className={`${primaryButton} px-4 py-2 rounded-lg`}>
                  {submitting ? "Saving..." : editingAddressId ? "Update Address" : "Save Address"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AddressList;