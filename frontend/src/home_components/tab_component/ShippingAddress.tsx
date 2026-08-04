"use client";
import React, { useState, useEffect } from "react";
import Select from "react-select";
import { Lock } from "lucide-react"; 
import { useCartStore } from "@/store/cartStore"; 
import EmptyCart from "./../EmptyCart";
import Skeleton, { SkeletonTheme } from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { toast } from "react-hot-toast";

interface PaymentProps {
  onBack: () => void;
  onNext: () => void;
}

const CheckoutPage: React.FC<PaymentProps> = ({ onBack, onNext }) => {
  const { items: cartItems, totalPrice, couponDiscount,items,checkoutData,setCheckoutData,shippingCost,setShippingCost } = useCartStore();
const [isShippingActive, setIsShippingActive] = useState(false);


  const subtotal = Number(totalPrice()) || 0;
  const discount = Number(couponDiscount) || 0;
  const shipping = Number(shippingCost) || 0;

  const total = subtotal + shipping - discount;

  // ---------------- Location Data ----------------
  const [divisions, setDivisions] = useState<any[]>([]);
  const [districts, setDistricts] = useState<any[]>([]);
  const [upazillas, setUpazillas] = useState<any[]>([]);
  const [unions, setUnions] = useState<any[]>([]);
  const [shippingCharge, setShippingCharge] = useState<any[]>([]);
 const [loading, setLoading] = useState(true);


  


  useEffect(() => {
    fetchData("divisions").then(setDivisions);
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


  // ---------------- Form Data ----------------
    const [shippingData, setShippingData] = useState({
    price: 0,
    extra_price: 0,
    after_weight: 0,
  });


  const [formData, setFormData] = useState({
    email: "",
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
    note: "",
  });


    
  useEffect(() => {
  const controller = new AbortController();

 
  const { division_id, district_id } = formData;

  // skip if not selected
  if (!division_id || !district_id) return;

  const payload = {
    division_id,
    district_id,
  };

  const fetchShippingCharge = async () => {
    setLoading(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/common/get-shipping-charge`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
          signal: controller.signal, 
        }
      );

      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);

      const json = await res.json();
      setShippingData({
        price: json.price,
        extra_price: json.extra_price,
        after_weight: json.after_weight,
      });

      
    } catch (err: any) {
      if (err.name !== "AbortError") {

        toast.error("Failed to fetch shipping charge:", err);
        
      }
    } finally {
      setLoading(false);
    }
  };

  fetchShippingCharge();

    return () => controller.abort();
  }, [formData.division_id, formData.district_id,formData]);




    useEffect(() => {

      if (items.length === 0) {
        setShippingCost(0);
        setIsShippingActive(false);
        return;
      }

      
      const summary = items.reduce((acc: any, item) => {
        if (item.shipping_type === "free_shipping") return acc;

        if (!acc[item.seller_id]) {
          acc[item.seller_id] = { seller_id: item.seller_id, total_products: 0, total_weight: 0 };
        }

        acc[item.seller_id].total_products += 1;
        acc[item.seller_id].total_weight += item.weight * item.quantity;
        return acc;
      }, {});

      const groupedSellers = Object.values(summary).map((item: any) => ({
        ...item,
        total_weight: parseFloat(item.total_weight.toFixed(2)),
      }));

      const basePrice = parseFloat(shippingData.price || 0);
      const extraPrice = parseFloat(shippingData.extra_price || 0);
      const baseWeight = parseFloat(shippingData.after_weight || 0);

      let totalShippingCost = 0;
      groupedSellers.forEach((seller: any) => {
        const weight = seller.total_weight;
        if (weight <= baseWeight) totalShippingCost += basePrice;
        else totalShippingCost += basePrice + (weight - baseWeight) * extraPrice;
      });

      setShippingCost(totalShippingCost.toFixed(2));

    
      const allFreeShipping = items.every((item) => item.shipping_type === "free_shipping");
      setIsShippingActive(allFreeShipping || totalShippingCost > 0);

  }, [items, shippingData]);



  useEffect(() => {
  const loadLocationData = async () => {
    if (checkoutData) {
      setFormData(checkoutData);

      if (checkoutData.division_id) {
        const districtsData = await fetchData("districts", {
          division_id: checkoutData.division_id,
        });
        setDistricts(districtsData);
      }

      if (checkoutData.district_id) {
        const upazillasData = await fetchData("upazillas", {
          district_id: checkoutData.district_id,
        });
        setUpazillas(upazillasData);
      }

      if (checkoutData.upazilla_id) {
        const unionsData = await fetchData("unions", {
          upazilla_id: checkoutData.upazilla_id,
        });
        setUnions(unionsData);
      }
    }
  };

  loadLocationData();
}, [checkoutData]);


  // validation check
  const isFormValid =
  formData.phone.trim() !== "" &&
  formData.address.trim() !== "" &&
  formData.first_name.trim() !== "" &&
  formData.last_name.trim() !== "" &&
  formData.division_id !== "" &&
  formData.district_id !== "" &&
  formData.upazilla_id !== "" &&
  formData.union_id !== "" &&
  isShippingActive;

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };


  const handlePlaceOrder = () => {
   
    alert("Order placed successfully!");
  };



  return (
    <section>
      <div className="bg-gray-50 min-h-screen px-2 py-10 md:px-10 lg:px-20">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* ---------------- Left Form ---------------- */}
          <div className="lg:col-span-2 space-y-8">
            {/* Contact Info */}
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

              {/* Division / District / Upazilla / Union */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Division */}
                <div className="flex flex-col">
                  <label className="mb-1 font-medium text-gray-700">
                    Division
                  </label>
                  <Select
                    options={divisions}
                    value={
                      divisions.find((d) => d.value === formData.division_id) ||
                      null
                    }
                    onChange={async (selected) => {
                      setFormData((prev) => ({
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
                  />
                </div>

                {/* District */}
                <div className="flex flex-col">
                  <label className="mb-1 font-medium text-gray-700">
                    District
                  </label>
                  <Select
                    options={districts}
                    value={
                      districts.find((d) => d.value === formData.district_id) ||
                      null
                    }
                    onChange={async (selected) => {
                      setFormData((prev) => ({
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
                  />
                </div>

                {/* Upazilla */}
                <div className="flex flex-col">
                  <label className="mb-1 font-medium text-gray-700">
                    Upazilla
                  </label>
                  <Select
                    options={upazillas}
                    value={
                      upazillas.find((u) => u.value === formData.upazilla_id) ||
                      null
                    }
                    onChange={async (selected) => {
                      setFormData((prev) => ({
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
                  />
                </div>

                {/* Union */}
                <div className="flex flex-col">
                  <label className="mb-1 font-medium text-gray-700">Union</label>
                  <Select
                    options={unions}
                    value={
                      unions.find((u) => u.value === formData.union_id) || null
                    }
                    onChange={(selected) => {
                      setFormData((prev) => ({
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

          {/* ---------------- Right Summary ---------------- */}
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-lg shadow">
              <h2 className="font-bold text-lg mb-4">Order Summary</h2>
              {cartItems.length === 0 ? (
                <p className="text-gray-500 text-center">
                   <EmptyCart/>
                </p>
              ) : (
                cartItems.map((item) => (
                  <div
                    key={`${item.product_id}-${item.variant_id || "default"}`}
                    className="flex items-center justify-between py-2 border-b last:border-none"
                  >
                    <div className="relative flex-shrink-0 w-16 h-16 mr-4">
                      {item.image && (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-full h-full object-cover rounded"
                        />
                      )}
                      <span className="absolute -top-2 -right-2 bg-[#ff9900] text-white text-xs font-bold w-5 h-5 flex items-center justify-center rounded-full">
                        {item.quantity}
                      </span>
                    </div>
                    <span className="flex-1">{item.name}</span>
                    <span>৳{(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))
              )}

              <div className="flex justify-between mt-4 font-semibold">
                <span>Subtotal</span>
                <span>৳{subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between mt-4 font-semibold">
                <span>Shipping Charge</span>
                <span>+ ৳{shippingCost}</span>
              </div>
              {couponDiscount > 0 && (
                <div className="flex justify-between mt-2 items-center text-green-600">
                  <span>Discount</span>
                  <span>- ৳{couponDiscount.toFixed(2)}</span>
                </div>
              )}
             
             <div className="flex justify-between mt-2 font-bold text-lg">
              <span>Total</span>
              <span>
                ৳{total.toFixed(2)}
              </span>
            </div>

            
            </div>
          </div>
        </div>

        {/* Bottom Navigation Buttons */}
        <div className="flex justify-between items-center pt-4">
          <button
            onClick={onBack}
            className="px-5 py-2 bg-gray-200 rounded-lg hover:bg-gray-300 transition"
          >
            Back
          </button>

           <button
                  onClick={() => {
                    if (isFormValid) {
                      setCheckoutData(formData); 
                      onNext();
                    }
                  }}
                  disabled={items.length === 0 || !isFormValid}
                  className={`px-6 py-2 rounded-lg flex items-center space-x-2 transition 
                    ${
                      items.length === 0 || !isFormValid
                        ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                        : "bg-[#ff9900] text-white hover:bg-orange-600"
                    }`}
                >
                  <Lock size={16} />
                  <span>Continue</span>
            </button>

        </div>
      </div>
    </section>
  );
};

export default CheckoutPage;
