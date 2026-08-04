"use client";
import { useState, useRef, useEffect } from "react";
import { Eye, EyeOff, CloudUpload, X } from "lucide-react";
import { toast } from "react-hot-toast";
import { getCookie, setCookie } from "cookies-next";
import Skeleton, { SkeletonTheme } from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import "./../../../tailwind.css";
import Select from "react-select";
import AddressList from "./../../user_account_component/AddressList";
const ManageProfile = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [passwordSubmitting, setPasswordSubmitting] = useState(false);
  const photoInputRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(true);
  const [userData, setUserData] = useState<any>(null);
 


  // Load user data from cookie
  useEffect(() => {
    const fetchUser = () => {
      setLoading(true);
      const login_user = getCookie("loginUser");

      let parsedUser = null;
      try {
        parsedUser = login_user ? JSON.parse(login_user) : null;
      } catch (e) {
        parsedUser = null;
      }

      setUserData(parsedUser || null);
      setLoading(false);
    };

    fetchUser();
  }, []);

  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    phone: "",
    email: "",
    photo: null as File | null,
    photoPreview: "",
  });

 

  const [passwordData, setPasswordData] = useState({
    password: "",
    confirmPassword: "",
  });

  // Update form when userData changes
  useEffect(() => {
    if (userData) {
      setFormData({
        first_name: userData.first_name || "",
        last_name: userData.last_name || "",
        phone: userData.phone || "",
        email: userData.email || "",
        photo: null,
        photoPreview: userData.photo
          ? `${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${userData.photo}`
          : "",
      });
    }
  }, [userData]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, files } = e.target;
    if (files && files.length > 0) {
      const file = files[0];
      setFormData({
        ...formData,
        [name]: file,
        photoPreview: URL.createObjectURL(file),
      });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  // Handle password input changes
  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setPasswordData({ ...passwordData, [name]: value });
  };

  const handleDeleteFile =  () => {
    setFormData((prev) => ({ ...prev, photo: null, photoPreview: "" }));
    if (photoInputRef.current) photoInputRef.current.value = "";
  };

  // Submit profile info

    
 


  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    const userFormData = new FormData();
    Object.keys(formData).forEach((key) => {
      const value = formData[key as keyof typeof formData];
      if (value instanceof File) {
        userFormData.append(key, value);
      } else if (!key.endsWith("Preview")) {
        userFormData.append(key, value || "");
      }
    });

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/users/customer`, {
        method: "POST",
        body: userFormData,
        headers: {
          Authorization: `Bearer ${getCookie("token")}`,
        },
      });

      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
      const data = await res.json();

      if (res.status === 200 || res.status === 201) {
        setCookie("loginUser", JSON.stringify(data.user_data));
        toast.success("Profile updated successfully!");
        setTimeout(() => window.location.reload(), 500);
      }
    } catch (err) {
      console.error("Request failed:", err);
      toast.error("Failed to update profile");
    } finally {
      setSubmitting(false);
    }
  };

  // Submit password update
  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (passwordData.password !== passwordData.confirmPassword) {
      toast.error("Passwords do not match!");
      return;
    }

    if (!passwordData.password) {
      toast.error("Please enter a new password");
      return;
    }

    setPasswordSubmitting(true);

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/users/customer/change-password`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getCookie("token")}`,
        },
        body: JSON.stringify({
          password: passwordData.password,
        }),
      });

      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);

      if (res.status === 200 || res.status === 201) {
        toast.success("Password updated successfully!");
        setTimeout(() => window.location.reload(), 500);
      }

      setPasswordData({ password: "", confirmPassword: "" });
    } catch (err) {
      console.error("Password update failed:", err);
      toast.error("Failed to update password");
    } finally {
      setPasswordSubmitting(false);
    }
  };

  

  // Skeleton while loading
  if (loading) {
    return (
      <SkeletonTheme baseColor="#f3f3f3" highlightColor="#ecebeb">
        <div className="bg-white border rounded-xl shadow-sm p-8">
          <Skeleton height={25} width={180} className="mb-4" />
          <Skeleton count={6} height={45} className="mb-3" />
          <Skeleton height={45} width={150} />
        </div>
      </SkeletonTheme>
    );
  }

  return (
    <div className="space-y-10">
      {/* PROFILE SECTION */}
      <div className="bg-white border  shadow-sm p-8 transition-all">
        <h2 className="text-xl font-semibold text-gray-800 mb-6 border-b pb-3">
          Basic Information
        </h2>

        <form onSubmit={handleProfileSubmit} className="space-y-6">
          {/* Name Fields */}
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-gray-700 font-medium mb-1">First Name</label>
              <input
                type="text"
                name="first_name"
                value={formData.first_name}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-orange-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-gray-700 font-medium mb-1">Last Name</label>
              <input
                type="text"
                name="last_name"
                value={formData.last_name}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-orange-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Phone + Email */}
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-gray-700 font-medium mb-1">Phone</label>
              <input
                type="text"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-orange-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-gray-700 font-medium mb-1">Email</label>
              <input
                type="text"
                name="email"
                readOnly
                value={formData.email}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 bg-gray-100 cursor-not-allowed focus:ring-0 focus:outline-none"
              />
            </div>
          </div>

          {/* Profile Photo */}
          <div>
            <label className="block text-gray-700 font-medium mb-2">Profile Photo</label>
            {formData.photoPreview ? (
              <div className="relative inline-block">
                <img
                  src={formData.photoPreview}
                  alt="Preview"
                  className="w-32 h-32 object-cover rounded-lg border border-gray-300 shadow-sm"
                />
                <button
                  type="button"
                  onClick={handleDeleteFile}
                  className="absolute -top-2 -right-2 bg-red-600 hover:bg-red-700 text-white rounded-full p-1"
                >
                  <X size={14} />
                </button>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center w-40 h-40 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50 transition">
                <CloudUpload className="text-gray-500 mb-2" size={32} />
                <span className="text-sm text-gray-600">Upload photo</span>
                <input
                  ref={photoInputRef}
                  type="file"
                  name="photo"
                  accept="image/*"
                  onChange={handleChange}
                  className="hidden"
                />
              </label>
            )}
          </div>

          {/* Submit */}
          <div className="flex justify-end pt-6 border-t mt-6">
            <button
              type="submit"
              disabled={submitting}
              className={`bg-[#ff9900] hover:bg-[#ff9900] text-white font-medium px-6 py-2.5 rounded-lg shadow-sm transition-all ${
                submitting ? "opacity-70 cursor-not-allowed" : ""
              }`}
            >
              {submitting ? "Updating..." : "Update Profile"}
            </button>
          </div>
        </form>
      </div>

      {/* PASSWORD SECTION */}
      <div className="bg-white border shadow-sm p-8 transition-all">
        <h2 className="text-xl font-semibold text-gray-800 mb-6 border-b pb-3">
          Change Password
        </h2>

        <form onSubmit={handlePasswordSubmit} className="space-y-6">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-gray-700 font-medium mb-1">New Password</label>
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Enter new password"
                value={passwordData.password}
                onChange={handlePasswordChange}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-orange-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-gray-700 font-medium mb-1">Confirm Password</label>
              <input
                type={showPassword ? "text" : "password"}
                name="confirmPassword"
                placeholder="Confirm password"
                value={passwordData.confirmPassword}
                onChange={handlePasswordChange}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-orange-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-between items-center mt-2">
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="flex items-center gap-2 text-sm text-gray-600 hover:text-orange-600 transition"
            >
              {showPassword ? (
                <>
                  <EyeOff size={16} /> Hide Passwords
                </>
              ) : (
                <>
                  <Eye size={16} /> Show Passwords
                </>
              )}
            </button>

            <button
              type="submit"
              disabled={passwordSubmitting}
              className={`bg-[#ff9900] hover:bg-[#ff9900] text-white font-medium px-6 py-2.5 rounded-lg shadow-sm transition-all ${
                passwordSubmitting ? "opacity-70 cursor-not-allowed" : ""
              }`}
            >
              {passwordSubmitting ? "Updating..." : "Update Password"}
            </button>
          </div>
        </form>
      </div>

      {/* <button
        onClick={() => setShowAddressModal(true)}
        className="bg-[#ff9900] text-white px-4 py-2 rounded-lg hover:bg-orange-600 transition"
      >
        Add New Address
      </button> */}
 
     <AddressList/>
      
    </div>
  );
};

export default ManageProfile;