"use client";
import React, { useState, useEffect } from "react";
import Header from "../../../home_components/Header";
import Footer from "../../../home_components/Footer";
import Select from "react-select";
import "./../../tailwind.css";

const CheckoutPage = () => {
  // --- Location data ---
  const [divisions, setDivisions] = useState<any[]>([]);
  const [districts, setDistricts] = useState<any[]>([]);
  const [upazillas, setUpazillas] = useState<any[]>([]);
  const [unions, setUnions] = useState<any[]>([]);

  // Fetch divisions on mount
  useEffect(() => {
    fetchData("divisions").then(setDivisions);
  }, []);

  const fetchData = async (endpoint: string, body = {}) => {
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
  };

  // --- Form Data ---
  const [formData, setFormData] = useState({
    email: "",
    phone: "",
    address: "",
    note: "",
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

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // --- Cart Items ---
  const [cartItems] = useState([
    { id: 1, name: "Fit Long Poplin Shirt", price: 150, qty: 1, img: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=300&h=300&fit=crop" },
    { id: 2, name: "Nulla mollis vulpu", price: 225, qty: 2, img: "https://images.unsplash.com/photo-1603791440384-56cd371ee9a7?w=800&h=800&fit=crop" },
    { id: 3, name: "Sit amet cursus", price: 300, qty: 1, img: "https://images.unsplash.com/photo-1512436991641-6745cdb1723f?w=600&h=400&fit=crop" },
  ]);

  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.qty, 0);

  const handlePlaceOrder = () => {
    alert("Order placed successfully!");
  };

  console.log('formData',formData)
  
  return (
    <section>
      <Header />

      <div className="bg-gray-50 min-h-screen px-6 py-10 md:px-16 lg:px-24">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* ----------------- Left Form ----------------- */}
          <div className="lg:col-span-2 space-y-8">
            {/* Contact Information */}
            <div className="bg-white p-6 rounded-lg shadow">
              <h2 className="font-bold text-lg mb-4">Contact Information</h2>
              <input
                type="email"
                name="email"
                placeholder="Email address"
                value={formData.email}
                onChange={handleChange}
                className="w-full border p-3 rounded mb-2 focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
              <input
                type="text"
                name="phone"
                placeholder="Phone"
                value={formData.phone}
                onChange={handleChange}
                className="w-full border p-3 rounded mb-2 focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>

            {/* Billing Address */}
            <div className="bg-white p-6 rounded-lg shadow space-y-4">
              <h2 className="font-bold text-lg mb-4">Billing Address</h2>

              <div className="flex gap-4">
                <input
                  type="text"
                  name="first_name"
                  placeholder="First Name"
                  value={formData.first_name}
                  onChange={handleChange}
                  className="flex-1 border p-3 rounded focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
                <input
                  type="text"
                  name="last_name"
                  placeholder="Last Name"
                  value={formData.last_name}
                  onChange={handleChange}
                  className="flex-1 border p-3 rounded focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <input
                type="text"
                name="address"
                placeholder="Address"
                value={formData.address}
                onChange={handleChange}
                className="w-full border p-3 rounded focus:outline-none focus:ring-2 focus:ring-orange-500"
              />

              {/* Division/District/Upazilla/Union */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Division */}
                <div className="flex flex-col">
                  <label htmlFor="division" className="mb-1 font-medium text-gray-700">
                    Division
                  </label>
                  <Select
                    options={divisions}
                    value={divisions.find(d => d.value === formData.division_id) || null}
                    onChange={async (selected) => {
                      setFormData(prev => ({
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
                        const districtsData = await fetchData("districts", { division_id: selected.value });
                        setDistricts(districtsData);
                      } else setDistricts([]);
                      setUpazillas([]);
                      setUnions([]);
                    }}
                    placeholder="Select Division"
                    isClearable
                  />
                </div>

                {/* District */}
                <div className="flex flex-col">
                  <label htmlFor="district" className="mb-1 font-medium text-gray-700">
                    District
                  </label>
                  <Select
                    options={districts}
                    value={districts.find(d => d.value === formData.district_id) || null}
                    onChange={async (selected) => {
                      setFormData(prev => ({
                        ...prev,
                        district_id: selected?.value || "",
                        district: selected?.label || "",
                        upazilla_id: "",
                        upazilla: "",
                        union_id: "",
                        union: "",
                      }));
                      if (selected) {
                        const upazillasData = await fetchData("upazillas", { district_id: selected.value });
                        setUpazillas(upazillasData);
                      } else setUpazillas([]);
                      setUnions([]);
                    }}
                    placeholder="Select District"
                    isClearable
                  />
                </div>

                {/* Upazilla */}
                <div className="flex flex-col">
                  <label htmlFor="upazilla" className="mb-1 font-medium text-gray-700">
                    Upazilla
                  </label>
                  <Select
                    options={upazillas}
                    value={upazillas.find(u => u.value === formData.upazilla_id) || null}
                    onChange={async (selected) => {
                      setFormData(prev => ({
                        ...prev,
                        upazilla_id: selected?.value || "",
                        upazilla: selected?.label || "",
                        union_id: "",
                        union: "",
                      }));
                      if (selected) {
                        const unionsData = await fetchData("unions", { upazilla_id: selected.value });
                        setUnions(unionsData);
                      } else setUnions([]);
                    }}
                    placeholder="Select Upazilla"
                    isClearable
                  />
                </div>

                {/* Union */}
                <div className="flex flex-col">
                  <label htmlFor="union" className="mb-1 font-medium text-gray-700">
                    Union
                  </label>
                  <Select
                    options={unions}
                    value={unions.find(u => u.value === formData.union_id) || null}
                    onChange={selected => {
                      setFormData(prev => ({
                        ...prev,
                        union_id: selected?.value || "",
                        union: selected?.label || "",
                      }));
                    }}
                    placeholder="Select Union"
                    isClearable
                  />
                </div>
              </div>
            </div>

            {/* Note */}
            <div className="bg-white p-6 rounded-lg shadow">
              <label className="flex items-center gap-2">
                <input type="checkbox" className="accent-orange-500" />
                Add a note to your order
              </label>
              <textarea
                name="note"
                placeholder="Write your note..."
                value={formData.note}
                onChange={handleChange}
                className="w-full border p-3 rounded mt-2 focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>
          </div>

          {/* ----------------- Right Order Summary ----------------- */}
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-lg shadow">
              <h2 className="font-bold text-lg mb-4">Order Summary</h2>
              {cartItems.map((item) => (
                <div key={item.id} className="flex items-center justify-between py-2 border-b last:border-none">
                  <div className="relative flex-shrink-0 w-16 h-16 mr-4">
                    <img src={item.img} alt={item.name} className="w-full h-full object-cover rounded" />
                    <span className="absolute -top-2 -right-2 bg-[#ff9900] text-white text-xs font-bold w-5 h-5 flex items-center justify-center rounded-full">
                      {item.qty}
                    </span>
                  </div>
                  <span className="flex-1">{item.name}</span>
                  <span>${(item.price * item.qty).toFixed(2)}</span>
                </div>
              ))}

              <div className="mt-4">
                <input
                  type="text"
                  placeholder="Enter coupon code"
                  className="w-full border p-3 rounded mb-2 focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
                <button className="w-full bg-[#ff9900] hover:bg-orange-400 text-white py-3 rounded font-semibold">
                  Apply
                </button>
              </div>

              <div className="flex justify-between mt-4 font-semibold">
                <span>Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between mt-2 font-bold text-lg">
                <span>Total</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>

              <button
                onClick={handlePlaceOrder}
                className="mt-6 w-full bg-[#ff9900] hover:bg-orange-400 text-white py-3 rounded font-semibold transition"
              >
                Place Order
              </button>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </section>
  );
};

export default CheckoutPage;
