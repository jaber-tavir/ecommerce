"use client";
import React, { useState,useEffect } from "react";
import { Phone, ChevronDown, Menu, X } from "lucide-react";
import Link from "next/link";
import { deleteCookie, getCookie } from "cookies-next";
import { useRouter } from "next/navigation";
import { Toaster, toast } from "react-hot-toast";
import { useCartStore } from "@/store/cartStore";
const TopHeader = () => {
   const clearCart = useCartStore((state) => state.clearCart);

  const router = useRouter();
  const [languageOpen, setLanguageOpen] = useState(false);
  const [currencyOpen, setCurrencyOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userType, setUserType] = useState();

  const [selectedLanguage, setSelectedLanguage] = useState({
    code: "us",
    name: "English",
  });


   const [token, setToken] = useState<string | null>(null);
  
      useEffect(() => {
      const savedToken = getCookie("token");
      const login_user = getCookie("loginUser");
      
      let parsedUser = null;
      try {
        parsedUser = login_user ? JSON.parse(login_user) : null;
      } catch (e) {
        parsedUser = null;
      }

      setUserType(parsedUser?.user_type || null);
      setToken(savedToken ? savedToken.toString() : null);
    }, []);


   


  const [selectedCurrency, setSelectedCurrency] = useState("৳ BDT");

  const toggleLanguage = () => {
    setLanguageOpen(!languageOpen);
    setCurrencyOpen(false);
  };

  const toggleCurrency = () => {
    setCurrencyOpen(!currencyOpen);
    setLanguageOpen(false);
  };

  const handleLanguageSelect = (code, name) => {
    setSelectedLanguage({ code, name });
    setLanguageOpen(false);
  };

  const handleCurrencySelect = (currency) => {
    setSelectedCurrency(currency);
    setCurrencyOpen(false);
  };



  const cookieData = getCookie("loginUser") as string | undefined;
	const loginUser = cookieData ? JSON.parse(cookieData) : null;

      const logout = () => {
      ["token", "loginUser"].forEach((name) => deleteCookie(name));

      toast.success("Logout successfully");

      router.replace("/");
      setTimeout(() => {
        window.location.reload();
      }, 3000);
    };

   useEffect(() => {
  if (userType && (userType === "admin" || userType === "seller")) {
    console.log("Clearing cart for userType:", userType);
    clearCart();
  }
}, [userType, clearCart]);


 
  return (
    <div className="bg-gray-50 border-b border-[#ff9900] text-sm text-gray-600 relative z-50">
      <div className="max-w-7xl mx-auto px-4 py-2 flex justify-between items-center">
        {/* Left Section */}
        <div className="flex items-center space-x-6">
          {/* Hamburger for mobile */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden text-gray-700"
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>

          {/* Helpline */}
          <div className="hidden sm:flex items-center space-x-1">
            <Phone size={14} />
            <span>Help line 01775457008</span>
          </div>
        </div>

        {/* Right Section */}
        <div className="hidden md:flex items-center space-x-4">
          {/* Language Dropdown */}
          <div className="relative">
            <button
              onClick={toggleLanguage}
              className="flex items-center space-x-1 cursor-pointer"
            >
              <img
                src={`https://flagcdn.com/w20/${selectedLanguage.code}.png`}
                alt={selectedLanguage.name}
                className="w-5 h-3"
              />
              <span>{selectedLanguage.name}</span>
              <ChevronDown size={14} className="text-gray-500" />
            </button>

            {languageOpen && (
              <div className="absolute top-full left-0 w-32 bg-white border rounded shadow-md z-50 mt-1">
                <ul className="py-1">
                  <li
                    className="px-3 py-1 hover:bg-gray-100 cursor-pointer flex items-center space-x-2"
                    onClick={() => handleLanguageSelect("us", "English")}
                  >
                    <img src="https://flagcdn.com/w20/us.png" alt="English" className="w-5 h-3" />
                    <span>English</span>
                  </li>
                  <li
                    className="px-3 py-1 hover:bg-gray-100 cursor-pointer flex items-center space-x-2"
                    onClick={() => handleLanguageSelect("bd", "বাংলা")}
                  >
                    <img src="https://flagcdn.com/w20/bd.png" alt="Bangla" className="w-5 h-3" />
                    <span>বাংলা</span>
                  </li>
                </ul>
              </div>
            )}
          </div>

          {/* Currency Dropdown */}
          <div className="relative">
            <button
              onClick={toggleCurrency}
              className="flex items-center space-x-1 cursor-pointer"
            >
              <span>{selectedCurrency}</span>
              <ChevronDown size={14} className="text-gray-500" />
            </button>

            {currencyOpen && (
              <div className="absolute top-full left-0 w-28 bg-white border rounded shadow-md z-[9999] mt-1">
                <ul className="py-1">
                  {["৳ BDT", "$ USD", "€ EUR", "₹ INR"].map((cur) => (
                    <li
                      key={cur}
                      onClick={() => handleCurrencySelect(cur)}
                      className={`px-3 py-1 hover:bg-gray-100 cursor-pointer ${
                        cur === selectedCurrency ? "bg-gray-100 font-medium" : ""
                      }`}
                    >
                      {cur}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Auth Links */}

         {!token && (
          <>
            <Link href="/my-account" className="hover:text-blue-600 transition">
              Login
            </Link>
            <Link href="/create-account" className="hover:text-blue-600 transition">
              Sign Up
            </Link>
          </>
        )}

        {token && (
          <>
            <button onClick={logout} className="hover:text-blue-600 transition">
  Logout
</button>
           
          </>
        )}

          
          
        </div>
      </div>

      {/* Mobile Dropdown Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-gray-200 shadow-md py-3 px-4 space-y-3">
          <div className="flex items-center space-x-2">
            <Phone size={14} />
            <span>Help line 01775457008</span>
          </div>

          <hr />

          {/* Language Section */}
          <div>
            <p className="font-medium mb-1">Language</p>
            <div className="space-y-1">
              <div
                className={`flex items-center space-x-2 cursor-pointer ${
                  selectedLanguage.code === "us" ? "font-semibold text-blue-600" : ""
                }`}
                onClick={() => handleLanguageSelect("us", "English")}
              >
                <img src="https://flagcdn.com/w20/us.png" alt="English" className="w-5 h-3" />
                <span>English</span>
              </div>
              <div
                className={`flex items-center space-x-2 cursor-pointer ${
                  selectedLanguage.code === "bd" ? "font-semibold text-blue-600" : ""
                }`}
                onClick={() => handleLanguageSelect("bd", "বাংলা")}
              >
                <img src="https://flagcdn.com/w20/bd.png" alt="Bangla" className="w-5 h-3" />
                <span>বাংলা</span>
              </div>
            </div>
          </div>

          {/* Currency Section */}
          <div>
            <p className="font-medium mb-1">Currency</p>
            <div className="space-y-1">
              {["৳ BDT", "$ USD", "€ EUR", "₹ INR"].map((cur) => (
                <div
                  key={cur}
                  className={`cursor-pointer ${
                    cur === selectedCurrency ? "font-semibold text-blue-600" : ""
                  }`}
                  onClick={() => handleCurrencySelect(cur)}
                >
                  {cur}
                </div>
              ))}
            </div>
          </div>

          <hr />

          <div className="flex space-x-4">
            <Link href="/my-account" className="cursor-pointer hover:text-blue-600 transition">
              Login
            </Link>
            <Link href="/create-account" className="cursor-pointer hover:text-blue-600 transition">
              Sign Up
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};

export default TopHeader;
