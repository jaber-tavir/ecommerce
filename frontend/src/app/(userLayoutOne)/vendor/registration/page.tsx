"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-hot-toast";
import Select from "react-select";
import { Eye, EyeOff, User, Store, Mail, Phone, MapPin, Lock, FileText } from "lucide-react";
import { useTheme } from "../../hooks/useTheme";
import Footer from "../../components/layout/Footer";
import Header from "../../components/layout/Header";
import { useIsDark } from "../../hooks/useIsDark";

export default function Registration() {
  const router = useRouter();
  // const { darkMode, toggleDarkMode, isLoaded } = useTheme();
  const darkMode = useIsDark();
  // Theme variables
  const pageBg = darkMode 
    ? "bg-gradient-to-br from-gray-900 to-[#0e1a1f]" 
    : "bg-gray-50";
  
  const containerBg = darkMode 
    ? "bg-gray-800/90 backdrop-blur-sm border-gray-700" 
    : "bg-white border-gray-200";
  
  const textPrimary = darkMode 
    ? "text-white" 
    : "text-gray-900";
  
  const textSecondary = darkMode 
    ? "text-gray-300" 
    : "text-gray-600";
  
  const textTertiary = darkMode 
    ? "text-gray-400" 
    : "text-gray-500";
  
  const borderColor = darkMode 
    ? "border-gray-600" 
    : "border-gray-300";
  
  const inputBg = darkMode 
    ? "bg-gray-700 border-gray-600" 
    : "bg-white border border-[#07B6CD]";
  
  const inputText = darkMode 
    ? "text-white placeholder-gray-400" 
    : "text-gray-900 placeholder-gray-500";
  
  const progressBg = darkMode 
    ? "bg-gray-700" 
    : "bg-gray-200";
  
  const selectStyles = {
    control: (base: any, state: any) => ({
      ...base,
       backgroundColor: darkMode ? '#374151' : '#f9fafb',
      borderColor: darkMode ? '#4b5563' : '#d1d5db',
      borderRadius: '6px',
      minHeight: '42px',
      boxShadow: state.isFocused 
        ? darkMode 
          ? '0 0 0 2px rgba(147, 51, 234, 0.3)' 
          : '0 0 0 2px rgba(147, 51, 234, 0.2)'
        : 'none',
      '&:hover': {
        borderColor: darkMode ? '#6b7280' : '#9ca3af'
      }
    }),
    option: (base: any, state: any) => ({
      ...base,
      backgroundColor: state.isFocused 
        ? darkMode 
          ? '#1f2937' 
          : '#f3f4f6'
        : 'transparent',
      color: darkMode ? '#f3f4f6' : '#111827',
      cursor: 'pointer',
      '&:active': {
        backgroundColor: darkMode ? '#374151' : '#e5e7eb'
      }
    }),
    menu: (base: any) => ({
      ...base,
      backgroundColor: darkMode ? '#374151' : '#ffffff',
      borderRadius: '8px',
      zIndex: 50
    }),
    singleValue: (base: any) => ({
      ...base,
      color: darkMode ? '#f3f4f6' : '#111827'
    }),
    placeholder: (base: any) => ({
      ...base,
      color: darkMode ? '#9ca3af' : '#6b7280'
    }),
    input: (base: any) => ({
      ...base,
      color: darkMode ? '#f3f4f6' : '#111827'
    }),
    indicatorSeparator: (base: any) => ({
      ...base,
      backgroundColor: darkMode ? '#4b5563' : '#d1d5db'
    }),
    dropdownIndicator: (base: any) => ({
      ...base,
      color: darkMode ? '#9ca3af' : '#6b7280',
      '&:hover': {
        color: darkMode ? '#d1d5db' : '#374151'
      }
    }),
    clearIndicator: (base: any) => ({
      ...base,
      color: darkMode ? '#9ca3af' : '#6b7280',
      '&:hover': {
        color: darkMode ? '#ef4444' : '#dc2626'
      }
    })
  };

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [shop, setShop] = useState("");
  const [address, setAddress] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [loading, setLoading] = useState(false);

  const [countries, setCountries] = useState<any[]>([]);
  const [states, setStates] = useState<any[]>([]);
  const [cities, setCities] = useState<any[]>([]);

  const [selectedCountry, setSelectedCountry] = useState<any>(null);
  const [selectedState, setSelectedState] = useState<any>(null);
  const [selectedCity, setSelectedCity] = useState<any>(null);

  // Password fields
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [showCPass, setShowCPass] = useState(false);

  const [errors, setErrors] = useState<string[]>([]);

  // Fetch countries on mount
  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/get/countries`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
    })
      .then((res) => res.json())
      .then((json) =>
        setCountries(
          json.map((c: any) => ({
            value: c.id,
            label: c.name,
          }))
        )
      )
      .catch((error) => {
        console.error("Error fetching countries:", error);
        toast.error("Failed to load countries");
      });
  }, []);

  // Fetch states when country is selected
  useEffect(() => {
    if (!selectedCountry) {
      setStates([]);
      setSelectedState(null);
      return;
    }

    fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/get/states`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ country_id: selectedCountry.value }),
    })
      .then((res) => res.json())
      .then((json) =>
        setStates(
          json.map((s: any) => ({
            value: s.id,
            label: s.name,
          }))
        )
      )
      .catch((error) => {
        console.error("Error fetching states:", error);
        toast.error("Failed to load states");
      });
  }, [selectedCountry]);

  // Fetch cities when state is selected
  useEffect(() => {
    if (!selectedState) {
      setCities([]);
      setSelectedCity(null);
      return;
    }

    fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/get/cities`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ state_id: selectedState.value }),
    })
      .then((res) => res.json())
      .then((json) =>
        setCities(
          json.map((c: any) => ({
            value: c.id,
            label: c.name,
          }))
        )
      )
      .catch((error) => {
        console.error("Error fetching cities:", error);
        toast.error("Failed to load cities");
      });
  }, [selectedState]);

  const handleSubmit = async (e: any) => {
    e.preventDefault();

    const errs = [];
    if (!firstName.trim()) errs.push("First Name is required");
    if (!lastName.trim()) errs.push("Last Name is required");
    if (!email.trim()) errs.push("Email is required");
    if (!phone.trim()) errs.push("Phone is required");
    if (!address.trim()) errs.push("Address is required");
    if (!postalCode.trim()) errs.push("Postal Code is required");
    if (!selectedCountry) errs.push("Country is required");
    if (!selectedState) errs.push("State is required");
    if (!selectedCity) errs.push("City is required");

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (email && !emailRegex.test(email)) {
      errs.push("Please enter a valid email address");
    }

    // Phone validation (basic)
    const phoneRegex = /^[0-9+\-\s]+$/;
    if (phone && !phoneRegex.test(phone)) {
      errs.push("Please enter a valid phone number");
    }

    // Password checks
    if (!password) errs.push("Password is required");
    if (!confirmPassword) errs.push("Confirm Password is required");
    if (password.length < 6) errs.push("Password must be at least 6 characters");
    if (password !== confirmPassword) errs.push("Passwords do not match");

    if (!agreed) errs.push("You must agree to the terms");

    setErrors(errs);
    if (errs.length > 0) {
      // errs.forEach((err) => toast.error(err));
      return;
    }

    const payload = {
      first_name: firstName,
      last_name: lastName,
      email,
      phone,
      shop,
      address,
      postal_code: postalCode,
      country_id: selectedCountry.value,
      state_id: selectedState.value,
      city_id: selectedCity.value,
      country: selectedCountry.label,
      state: selectedState.label,
      city: selectedCity.label,
      password,
    };

    setLoading(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/auth/vendor/register`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || data.message || "Something went wrong");
        return;
      }
       
      toast.success("Please check your email inbox for the verification");

      // Reset form
      setFirstName("");
      setLastName("");
      setEmail("");
      setPhone("");
      setShop("");
      setAddress("");
      setPostalCode("");
      setSelectedCountry(null);
      setSelectedState(null);
      setSelectedCity(null);
      setPassword("");
      setConfirmPassword("");
      setAgreed(false);

    } catch (error) {
      console.error("Registration error:", error);
      toast.error("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`min-h-screen transition-colors duration-500 ${pageBg}`}>
      <Header darkMode={darkMode} toggleDarkMode={""} />
      
      {/* Page Header */}
      <div className={`py-8 ${darkMode ? 'bg-[#0e1a1f]' : 'bg-purple-50'} border-b ${darkMode ? 'border-purple-800/30' : 'border-purple-100'}`}>
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex items-center justify-center gap-3 mb-2">
            <Store className={`w-8 h-8 ${darkMode ? 'text-[#07B6CD]' : 'text-[#07B6CD]'}`} />
            <h1 className="text-center text-2xl md:text-3xl font-bold uppercase text-[#07B6CD]">
              Seller Application
            </h1>
          </div>
          <p className={`text-center ${darkMode ? 'text-white' : 'text-black'} max-w-2xl mx-auto`}>
            Join our marketplace and start selling to millions of customers
          </p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-8 md:py-12">
        <form
          className={`${containerBg} p-4 md:p-8 lg:p-10 rounded-xl shadow-lg space-y-8 border ${borderColor}`}
          onSubmit={handleSubmit}
        >
          {/* Seller Info Section */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className={`p-2 rounded-lg ${darkMode ? 'bg-gray-700' : 'bg-gray-100'}`}>
                <User className={`w-5 h-5 ${darkMode ? 'text-purple-400' : 'text-purple-600'}`} />
              </div>
              <div>
                <h2 className={`text-lg md:text-xl font-bold ${textPrimary}`}>Seller Information</h2>
                <p className={`text-sm ${textSecondary}`}>
                  Fill the form below — We will help you as soon as possible.
                </p>
              </div>
            </div>

            <div className={`w-full h-2 ${progressBg} rounded-full mt-3 mb-6`}>
              <div className="h-full bg-[#07B6CD] rounded-full w-[5%] transition-all duration-500"></div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
              <div className="space-y-2">
                <label className={`font-semibold text-sm flex items-center gap-2 ${textPrimary}`}>
                  <User className="w-4 h-4" />
                  First Name <span className="text-red-500">*</span>
                </label>
                <input
                  className={`w-full rounded-lg px-4 py-3 focus:outline-none focus:ring-2 transition-all duration-200 ${inputBg} ${inputText} ${darkMode ? 'focus:ring-[#07B6CD]' : 'focus:ring-[#07B6CD]'}`}
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="Enter first name"
                  disabled={loading}
                />
              </div>

              <div className="space-y-2">
                <label className={`font-semibold text-sm flex items-center gap-2 ${textPrimary}`}>
                  <User className="w-4 h-4" />
                  Last Name <span className="text-red-500">*</span>
                </label>
                <input
                  className={`w-full rounded-lg px-4 py-3 focus:outline-none focus:ring-2 transition-all duration-200 ${inputBg} ${inputText} ${darkMode ? 'focus:ring-[#07B6CD]' : 'focus:ring-[#07B6CD]'}`}
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Enter last name"
                  disabled={loading}
                />
              </div>

              <div className="space-y-2">
                <label className={`font-semibold text-sm flex items-center gap-2 ${textPrimary}`}>
                  <Mail className="w-4 h-4" />
                  Email <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  className={`w-full rounded-lg px-4 py-3 focus:outline-none focus:ring-2 transition-all duration-200 ${inputBg} ${inputText} ${darkMode ? 'focus:ring-[#07B6CD]' : 'focus:ring-[#07B6CD]'}`}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter email address"
                  disabled={loading}
                />
              </div>

              <div className="space-y-2">
                <label className={`font-semibold text-sm flex items-center gap-2 ${textPrimary}`}>
                  <Phone className="w-4 h-4" />
                  Phone Number <span className="text-red-500">*</span>
                </label>
                <input
                  type="tel"
                  className={`w-full rounded-lg px-4 py-3 focus:outline-none focus:ring-2 transition-all duration-200 ${inputBg} ${inputText} ${darkMode ? 'focus:ring-[#07B6CD]' : 'focus:ring-[#07B6CD]'}`}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Enter phone number"
                  disabled={loading}
                />
              </div>
            </div>
          </div>

          {/* Shop Info Section */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className={`p-2 rounded-lg ${darkMode ? 'bg-gray-700' : 'bg-gray-100'}`}>
                <Store className={`w-5 h-5 ${darkMode ? 'text-purple-400' : 'text-purple-600'}`} />
              </div>
              <div>
                <h2 className={`text-lg md:text-xl font-bold ${textPrimary}`}>Shop Information</h2>
                <p className={`text-sm ${textSecondary}`}>Fill your shop details below.</p>
              </div>
            </div>

            <div className={`w-full h-2 ${progressBg} rounded-full mt-3 mb-6`}>
              <div className="h-full bg-[#07B6CD] rounded-full w-[10%] transition-all duration-500"></div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
              <div className="space-y-2">
                <label className={`font-semibold text-sm flex items-center gap-2 ${textPrimary}`}>
                  <Store className="w-4 h-4" />
                  Shop Name <span className="text-red-500">*</span>
                </label>
                <input
                  className={`w-full rounded-lg px-4 py-3 focus:outline-none focus:ring-2 transition-all duration-200 ${inputBg} ${inputText} ${darkMode ? 'focus:ring-[#07B6CD]' : 'focus:ring-[#07B6CD]'}`}
                  value={shop}
                  onChange={(e) => setShop(e.target.value)}
                  placeholder="Enter shop name"
                  disabled={loading}
                />
              </div>

              <div className="space-y-2">
                <label className={`font-semibold text-sm flex items-center gap-2 ${textPrimary}`}>
                  <MapPin className="w-4 h-4" />
                  Country <span className="text-red-500">*</span>
                </label>
                <Select
                  options={countries}
                  value={selectedCountry}
                  onChange={(option) => {
                    setSelectedCountry(option);
                    setSelectedState(null);
                    setSelectedCity(null);
                  }}
                  placeholder="Select Country"
                  isClearable
                  styles={selectStyles}
                  isDisabled={loading}
                />
              </div>

              <div className="space-y-2">
                <label className={`font-semibold text-sm flex items-center gap-2 ${textPrimary}`}>
                  <MapPin className="w-4 h-4" />
                  State <span className="text-red-500">*</span>
                </label>
                <Select
                  options={states}
                  value={selectedState}
                  onChange={(option) => {
                    setSelectedState(option);
                    setSelectedCity(null);
                  }}
                  placeholder="Select State"
                  isClearable
                  styles={selectStyles}
                  isDisabled={!selectedCountry || loading}
                />
              </div>

              <div className="space-y-2">
                <label className={`font-semibold text-sm flex items-center gap-2 ${textPrimary}`}>
                  <MapPin className="w-4 h-4" />
                  City <span className="text-red-500">*</span>
                </label>
                <Select
                  options={cities}
                  value={selectedCity}
                  onChange={setSelectedCity}
                  placeholder="Select City"
                  isClearable
                  styles={selectStyles}
                  isDisabled={!selectedState || loading}
                />
              </div>

              <div className="space-y-2">
                <label className={`font-semibold text-sm flex items-center gap-2 ${textPrimary}`}>
                  <MapPin className="w-4 h-4" />
                  Postal Code <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  className={`w-full rounded-lg px-4 py-3 focus:outline-none focus:ring-2 transition-all duration-200 ${inputBg} ${inputText} ${darkMode ? 'focus:ring-[#07B6CD]' : 'focus:ring-[#07B6CD]'}`}
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  placeholder="Enter postal code"
                  disabled={loading}
                />
              </div>

              <div className="space-y-2 md:col-span-2">
                <label className={`font-semibold text-sm flex items-center gap-2 ${textPrimary}`}>
                  <MapPin className="w-4 h-4" />
                  Address <span className="text-red-500">*</span>
                </label>
                <textarea
                  className={`w-full rounded-lg px-4 py-3 h-28 focus:outline-none focus:ring-2 transition-all duration-200 ${inputBg} ${inputText} ${darkMode ? 'focus:ring-[#07B6CD]' : 'focus:ring-[#07B6CD]'} resize-none`}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Enter detailed address"
                  disabled={loading}
                />
              </div>
            </div>
          </div>

          {/* Password Section */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className={`p-2 rounded-lg ${darkMode ? 'bg-gray-700' : 'bg-gray-100'}`}>
                <Lock className={`w-5 h-5 ${darkMode ? 'text-purple-400' : 'text-purple-600'}`} />
              </div>
              <div>
                <h2 className={`text-lg md:text-xl font-bold ${textPrimary}`}>Create Password</h2>
                <p className={`text-sm ${textSecondary}`}>Set a secure password for your account.</p>
              </div>
            </div>

            <div className={`w-full h-2 ${progressBg} rounded-full mt-3 mb-6`}>
              <div className="h-full bg-[#07B6CD] rounded-full w-[15%] transition-all duration-500"></div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
              {/* Password */}
              <div className="space-y-2">
                <label className={`font-semibold text-sm flex items-center gap-2 ${textPrimary}`}>
                  <Lock className="w-4 h-4" />
                  Password <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type={showPass ? "text" : "password"}
                    className={`w-full rounded-lg px-4 py-3 pr-12 focus:outline-none focus:ring-2 transition-all duration-200 ${inputBg} ${inputText} ${darkMode ? 'focus:ring-[#07B6CD]' : 'focus:ring-[#07B6CD]'}`}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    disabled={loading}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    className={`absolute right-3 top-1/2 transform -translate-y-1/2 p-1 ${textTertiary} hover:${darkMode ? 'text-gray-200' : 'text-gray-700'} transition-colors`}
                  >
                    {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {/* Confirm Password */}
              <div className="space-y-2">
                <label className={`font-semibold text-sm flex items-center gap-2 ${textPrimary}`}>
                  <Lock className="w-4 h-4" />
                  Confirm Password <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type={showCPass ? "text" : "password"}
                    className={`w-full rounded-lg px-4 py-3 pr-12 focus:outline-none focus:ring-2 transition-all duration-200 ${inputBg} ${inputText} ${darkMode ? 'focus:ring-[#07B6CD]' : 'focus:ring-[#07B6CD]'}`}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm your password"
                    disabled={loading}
                  />
                  <button
                    type="button"
                    onClick={() => setShowCPass(!showCPass)}
                    className={`absolute right-3 top-1/2 transform -translate-y-1/2 p-1 ${textTertiary} hover:${darkMode ? 'text-gray-200' : 'text-gray-700'} transition-colors`}
                  >
                    {showCPass ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
            </div>

            {/* Password strength and match text */}
            <div className="mt-4 space-y-2">
              {password && password.length < 6 && (
                <p className="text-red-600 text-sm flex items-center gap-1">
                  ⚠️ Password must be at least 6 characters
                </p>
              )}
              {password.length >= 6 && (
                <p className="text-green-600 text-sm flex items-center gap-1">
                  ✓ Password length is good
                </p>
              )}
              {password && confirmPassword && (
                <p className={`font-medium text-sm flex items-center gap-1 ${
                  password === confirmPassword ? "text-green-600" : "text-red-600"
                }`}>
                  {password === confirmPassword
                    ? "✓ Passwords match"
                    : "✗ Passwords do not match"}
                </p>
              )}
            </div>
          </div>

          {/* Terms Agreement */}
          <div className={`flex items-start gap-3 p-4 rounded-lg ${darkMode ? 'bg-gray-800/50' : 'bg-gray-50'} border ${borderColor}`}>
            <input
              type="checkbox"
              id="agreement"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="w-5 h-5 mt-1 flex-shrink-0"
              disabled={loading}
            />
            <label htmlFor="agreement" className={`text-sm cursor-pointer ${textSecondary}`}>
              I agree to all terms and conditions of{" "}
              <span className="font-medium text-purple-600 dark:text-purple-400">
                {process.env.NEXT_PUBLIC_SITE_NAME || "Our Marketplace"}
              </span>
              . I understand that my information will be used in accordance with the privacy policy.
            </label>
          </div>

          {/* Submit Button */}
          <div className="pt-4">
            <button
              type="submit"
              disabled={loading || !agreed}
              className={`w-full md:w-auto md:min-w-[300px] mx-auto flex items-center justify-center gap-2 bg-[#07B6CD] hover:bg-[#03a7bd] text-white font-semibold py-3 px-8 rounded-lg transition-all duration-200 hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-[#07B6CD] ${loading ? 'animate-pulse' : ''}`}
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  Creating Account...
                </>
              ) : (
                <>
                  <FileText className="w-5 h-5" />
                  Create Seller Account
                </>
              )}
            </button>
          </div>

          {/* Error Display */}
          {errors.length > 0 && (
            <div className={`p-4 rounded-lg ${darkMode ? 'bg-red-900/20 border-red-800' : 'bg-red-50 border-red-200'} border`}>
              <p className={`font-medium ${darkMode ? 'text-red-300' : 'text-red-600'} mb-2`}>
                Please fix the following errors:
              </p>
              <ul className="list-disc list-inside space-y-1">
                {errors.map((error, index) => (
                  <li key={index} className={`text-sm ${darkMode ? 'text-red-400' : 'text-red-600'}`}>
                    {error}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </form>

        {/* Additional Info */}
        {/* <div className={`mt-6 text-center ${textSecondary}`}>
          <p className="text-sm">
            Already have an account?{" "}
            <button
              onClick={() => router.push("/login")}
              className="text-purple-600 dark:text-purple-400 font-medium hover:underline"
            >
              Sign in here
            </button>
          </p>
          <p className="text-xs mt-2">
            By creating an account, you agree to our Terms of Service and Privacy Policy.
          </p>
        </div> */}
      </div>
      
      <Footer darkMode={darkMode} />
    </div>
  );
}