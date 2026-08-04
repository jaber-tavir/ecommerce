"use client";
import { useState, useRef, useEffect } from "react";
import { MoreVertical, Edit, Star, Trash2, Plus } from "lucide-react";
import Select from "react-select";
import { toast } from "react-hot-toast";
import { getCookie, setCookie } from "cookies-next";
import Swal from "sweetalert2";

const AddressList = () => {
  const [openMenu, setOpenMenu] = useState(null);
  const [showAddressModal, setShowAddressModal] = useState(false);

  const [divisions, setDivisions] = useState<any[]>([]);
  const [districts, setDistricts] = useState<any[]>([]);
  const [upazillas, setUpazillas] = useState<any[]>([]);
  const [unions, setUnions] = useState<any[]>([]);
  const [submitting, setSubmitting] = useState(false);
const [editingAddressId, setEditingAddressId] = useState<number | null>(null);

  // Fixed: Single declaration of formBillingData
  const [formBillingData, setFormBillingData] = useState({
    phone: "",
    address: "",
    first_name: "",
    last_name: "",
    division_id: "",
    district_id: "",
    upazilla_id: "",
    union_id: "",
    division: "",
    district: "",
    upazilla: "",
    union: "",
  });

  const [addresses, setAddresses] = useState([]);

  // Billing Address
  useEffect(() => {
    document.body.style.overflow = showAddressModal ? "hidden" : "auto";
  }, [showAddressModal]);

  const handleBillingAddressChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormBillingData({ ...formBillingData, [e.target.name]: e.target.value });
  };

  useEffect(() => {
    fetchData("divisions").then(setDivisions);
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
        label: `${d.name} (${d.bn_name})`,
      }));
    } catch (err) {
      console.error("Error fetching", endpoint, err);
      return [];
    }
  };

  const fetchAddress = async () => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/users/customer/get-address`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${getCookie("token")}`,
        },
      });
      const json = await res.json();
      setAddresses(json.data);
    } catch (err) {
      console.error("Error fetching addresses", err);
      return [];
    }
  };

  // Select styles for all dropdowns
  const selectStyles = {
    menuPortal: (base: any) => ({ ...base, zIndex: 9999 }),
    menu: (base: any) => ({ ...base, zIndex: 9999 }),
  };

  const submitAddress = async () => {
  const requiredFields = [
    "phone",
    "address",
    "first_name",
    "last_name",
    "division",
    "district",
    "upazilla",
    "union",
  ];

  for (const field of requiredFields) {
    if (!formBillingData[field]) {
      toast.error(`Please fill the ${field.replace("_", " ")} field`);
      return;
    }
  }

  const payload = { ...formBillingData };

  setSubmitting(true);

  try {
    const url = editingAddressId 
      ? `${process.env.NEXT_PUBLIC_API_URL}/users/customer/address/edit/${editingAddressId}`
      : `${process.env.NEXT_PUBLIC_API_URL}/users/customer/shipping-address`;

    const method = editingAddressId ? "PUT" : "POST";

    const res = await fetch(url, {
      method: method,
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
    } else {
      toast.error(data.message || "Something went wrong");
    }
  } catch (err) {
    console.error("Request failed:", err);
    toast.error("Failed to save address");
  } finally {
    setSubmitting(false);
  }
};

 
  const handleEdit = async (address: any) => {
  const nameParts = address.shipping_name?.split(" ") || [];

  // Set basic form data
  setFormBillingData({
    phone: address.phone || "",
    address: address.address || "",
    first_name: nameParts[0] || "",
    last_name: nameParts.slice(1).join(" ") || "",
    division_id: address.division?.id || "",
    district_id: address.district?.id || "",
    upazilla_id: address.upazilla?.id || "",
    union_id: address.union?.id || "",
    division: address.division?.name || "",
    district: address.district?.name || "",
    upazilla: address.upazilla?.name || "",
    union: address.union?.name || "",
  });
  
  setEditingAddressId(address.id);
  
  // Fetch districts based on division
  if (address.division?.id) {
    const districtsData = await fetchData("districts", {
      division_id: address.division.id,
    });
    setDistricts(districtsData);
  }
  
  // Fetch upazillas based on district
  if (address.district?.id) {
    const upazillasData = await fetchData("upazillas", {
      district_id: address.district.id,
    });
    setUpazillas(upazillasData);
  }
  
  // Fetch unions based on upazilla
  if (address.upazilla?.id) {
    const unionsData = await fetchData("unions", {
      upazilla_id: address.upazilla.id,
    });
    setUnions(unionsData);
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
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${getCookie("token")}`,
          },
        });

        if (!res.ok) throw new Error(`Failed to delete: ${res.status}`);
        const data = await res.json();
        toast.success(data.message);
        // Refresh addresses instead of reloading the whole page
        fetchAddress();
      } catch {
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
    division_id: "",
    district_id: "",
    upazilla_id: "",
    union_id: "",
    division: "",
    district: "",
    upazilla: "",
    union: "",
  });
  setEditingAddressId(null);
  setDistricts([]);
  setUpazillas([]);
  setUnions([]);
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
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${getCookie("token")}`,
          },
        });

        if (!res.ok) throw new Error(`Failed to update: ${res.status}`);
        const data = await res.json();
        toast.success(data.message);
        // Refresh addresses
        fetchAddress();
      } catch (err) {
        console.error(err);
        toast.error("Something went wrong");
      }
    }
  };

  return (
    <div className="xmax-w-3xl mx-auto bg-white border p-6">
      <h2 className="text-xl font-semibold text-gray-800 mb-6 border-b pb-3">
        Address
      </h2>

      <div className="space-y-4">
        {addresses?.map((item: any) => (
          <div
            key={item.id}
            className={`border p-4 relative ${
              item.set_default ? "border-[#ff9900]" : "border-gray-200"
            }`}
          >
            <div className="flex justify-between">
              <div className="text-sm space-y-1">
                <p>
                  <span className="font-semibold">Full Name:</span>{" "}
                  {item.shipping_name}
                </p>
                <p>
                  <span className="font-semibold">Address:</span>{" "}
                  {item.address}
                </p>
                <p>
                  <span className="font-semibold">Division:</span>{" "}
                  {item.division?.name}
                </p>
                <p>
                  <span className="font-semibold">District:</span> {item.district?.name}
                </p>
                <p>
                  <span className="font-semibold">Upazilla:</span>{" "}
                  {item.upazilla?.name}
                </p>
                <p>
                  <span className="font-semibold">Union:</span>{" "}
                  {item.union?.name}
                </p>
                <p>
                  <span className="font-semibold">Phone:</span> {item.phone}
                </p>
                {item.set_default === 1 && (
                  <p className="text-xs text-[#ff9900] font-medium">
                    Default Address
                  </p>
                )}
              </div>

              {/* --- Dropdown Button --- */}
              <div className="relative">
                <button
                  onClick={() =>
                    setOpenMenu(openMenu === item.id ? null : item.id)
                  }
                  className="p-2 rounded-md hover:bg-gray-100"
                >
                  <MoreVertical className="w-5 h-5 text-gray-500" />
                </button>

                {/* Dropdown Menu */}
                {openMenu === item.id && (
                  <div className="absolute right-0 mt-2 w-44 bg-white border rounded-md shadow-md z-10">
                    <button
                      onClick={() => handleEdit(item)}
                      className="flex items-center gap-2 w-full text-left px-4 py-2 text-sm hover:bg-gray-100"
                    >
                      <Edit size={14} /> Edit
                    </button>
                    <button
                      onClick={() => handleMakeDefault(item.id)}
                      disabled={item.set_default}
                      className={`flex items-center gap-2 w-full text-left px-4 py-2 text-sm ${
                        item.set_default
                          ? "text-gray-400 cursor-not-allowed"
                          : "hover:bg-gray-100"
                      }`}
                    >
                      <Star size={14} /> Make This Default
                    </button>
                    <button
                      onClick={() => handleDelete(item.id)}
                      className="flex items-center gap-2 w-full text-left px-4 py-2 text-sm text-red-500 hover:bg-red-50"
                    >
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
          onClick={() => {setShowAddressModal(true),resetForm()}}
          className="w-full flex items-center justify-center gap-2 border border-[#ff9900] bg-[#ff9900] py-3 rounded-md text-[#ffffff] hover:bg-[#ff9900] transition"
        >
          <Plus className="w-4 h-4" /> Add New Address
        </button>
      </div>

      {showAddressModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-lg w-full max-w-2xl p-6 relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => {setShowAddressModal(false),resetForm()}}
              className="absolute top-3 right-3 text-gray-500 hover:text-gray-700"
            >
              ✕
            </button>

            <h2 className="text-xl font-bold mb-4">
            {editingAddressId ? "Edit Address" : "Add New Billing Address"}
          </h2>

            <div className="space-y-4">
              <div className="flex gap-4">
                <input
                  type="text"
                  name="first_name"
                  placeholder="First Name"
                  value={formBillingData.first_name}
                  onChange={handleBillingAddressChange}
                  className="flex-1 border p-3 rounded focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
                <input
                  type="text"
                  name="last_name"
                  placeholder="Last Name"
                  value={formBillingData.last_name}
                  onChange={handleBillingAddressChange}
                  className="flex-1 border p-3 rounded focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <div className="flex gap-4">
                <input
                  type="number"
                  name="phone"
                  placeholder="Enter Phone"
                  value={formBillingData.phone}
                  onChange={handleBillingAddressChange}
                  className="flex-1 border p-3 rounded focus:outline-none focus:ring-2 focus:ring-orange-500"
                />

                <input
                  type="text"
                  name="address"
                  placeholder="Address"
                  value={formBillingData.address}
                  onChange={handleBillingAddressChange}
                  className="flex-1 border p-3 rounded focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>

              {/* Division / District / Upazilla / Union */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Division */}
                <div className="flex flex-col">
                  <label className="mb-1 font-medium text-gray-700">Division</label>
                  <Select
                    options={divisions}
                    value={
                      divisions.find((d) => d.value === formBillingData.division_id) || null
                    }
                    onChange={async (selected) => {
                      setFormBillingData((prev) => ({
                        ...prev,
                        division_id: selected?.value || "",
                        division: selected?.label || "",
                        district_id: "",
                        district: "",
                        upazilla_id: "",
                        upazilla: "",
                        union_id: "",
                        union: "",
                      }));
                      if (selected) {
                        const districtsData = await fetchData("districts", {
                          division_id: selected.value,
                        });
                        setDistricts(districtsData);
                      } else setDistricts([]);
                      setUpazillas([]);
                      setUnions([]);
                    }}
                    placeholder="Select Division"
                    isClearable
                    menuPortalTarget={typeof document !== 'undefined' ? document.body : undefined}
                    menuPosition="fixed"
                    styles={selectStyles}
                  />
                </div>

                {/* District */}
                <div className="flex flex-col">
                  <label className="mb-1 font-medium text-gray-700">District</label>
                  <Select
                    options={districts}
                    value={
                      districts.find((d) => d.value === formBillingData.district_id) || null
                    }
                    onChange={async (selected) => {
                      setFormBillingData((prev) => ({
                        ...prev,
                        district_id: selected?.value || "",
                        district: selected?.label || "",
                        upazilla_id: "",
                        upazilla: "",
                        union_id: "",
                        union: "",
                      }));
                      if (selected) {
                        const upazillasData = await fetchData("upazillas", {
                          district_id: selected.value,
                        });
                        setUpazillas(upazillasData);
                      } else setUpazillas([]);
                      setUnions([]);
                    }}
                    placeholder="Select District"
                    isClearable
                    menuPortalTarget={typeof document !== 'undefined' ? document.body : undefined}
                    menuPosition="fixed"
                    styles={selectStyles}
                  />
                </div>

                {/* Upazilla */}
                <div className="flex flex-col">
                  <label className="mb-1 font-medium text-gray-700">Upazilla</label>
                  <Select
                    options={upazillas}
                    value={
                      upazillas.find((u) => u.value === formBillingData.upazilla_id) || null
                    }
                    onChange={async (selected) => {
                      setFormBillingData((prev) => ({
                        ...prev,
                        upazilla_id: selected?.value || "",
                        upazilla: selected?.label || "",
                        union_id: "",
                        union: "",
                      }));
                      if (selected) {
                        const unionsData = await fetchData("unions", {
                          upazilla_id: selected.value,
                        });
                        setUnions(unionsData);
                      } else setUnions([]);
                    }}
                    placeholder="Select Upazilla"
                    isClearable
                    menuPortalTarget={typeof document !== 'undefined' ? document.body : undefined}
                    menuPosition="fixed"
                    styles={selectStyles}
                  />
                </div>

                {/* Union */}
                <div className="flex flex-col">
                  <label className="mb-1 font-medium text-gray-700">Union</label>
                  <Select
                    options={unions}
                    value={
                      unions.find((u) => u.value === formBillingData.union_id) || null
                    }
                    onChange={(selected) => {
                      setFormBillingData((prev) => ({
                        ...prev,
                        union_id: selected?.value || "",
                        union: selected?.label || "",
                      }));
                    }}
                    placeholder="Select Union"
                    isClearable
                    menuPortalTarget={typeof document !== 'undefined' ? document.body : undefined}
                    menuPosition="fixed"
                    styles={selectStyles}
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 mt-6">
                <button
                  onClick={() => {setShowAddressModal(false),resetForm()}}
                  className="px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300"
                >
                  Cancel
                </button>
                <button
                  onClick={submitAddress}
                  disabled={submitting}
                  className="px-4 py-2 bg-[#ff9900] text-white rounded-lg hover:bg-orange-600 disabled:opacity-50"
                >
                  {submitting 
                    ? "Saving..." 
                    : editingAddressId ? "Update Address" : "Save Address"
                  }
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