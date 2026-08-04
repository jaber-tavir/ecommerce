"use client";
import React, { useState, useEffect } from "react";
import Header from "../../../home_components/Header";
import Footer from "../../../home_components/Footer";
import "./../../tailwind.css";
import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";
import { Toaster, toast } from "react-hot-toast";
import { getCookie, setCookie } from "cookies-next";

const MyAccount = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const savedToken = getCookie("token");
    setToken(savedToken ? savedToken.toString() : null);
    console.log("token:", savedToken);
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;

    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (data.token) {
        setCookie("token", data.token);
        setCookie("loginUser", JSON.stringify(data.user));
        toast.success("Login successfully");

        if (data?.user?.user_type === "admin") {
          window.location.replace("/admin");
        } else if (data.user.user_type === "seller") {
          window.location.replace("/seller");
        } else if (data.user.user_type === "rider") {

					typeof window !== "undefined" && window.location.replace("/rider");
          
				} else if (data.user.user_type === "customer") {
          window.location.replace("/checkout-tab");
          setTimeout(() => {
              window.location.reload();
            }, 500);
            
        } else {
          window.location.replace("/");
        }
      } else {
        setError("Invalid email or password!");
        toast.error("Invalid email or password!");
      }
    } catch (err) {
      toast.error("Something went wrong");
      setError("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Header />
      <main className="min-h-screen flex items-center justify-center bg-gray-100 px-4 py-10">
        <div className="max-w-4xl w-full bg-white shadow-lg rounded-xl p-8 md:p-12">
          <h2 className="text-center text-3xl font-bold text-gray-800 mb-8">
            SIGN IN OR REGISTER
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">

            <form className="" onSubmit={handleLogin}>
              <div className="p-6 bg-gray-50 rounded-lg shadow-sm">
                <h3 className="text-xl font-semibold mb-6 text-gray-700">
                  Login 
                </h3>

                <div className="mb-4">
                  <label className="block text-gray-600 mb-2">Email</label>
                  <input
                    type="text"
                    name="email"
                    id="email"
                    autoComplete="off"
                    value={email}
                    required
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full border border-gray-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Enter Email"
                  />
                </div>

               <div className="mb-4">
                  <label className="block text-gray-600 mb-2">Password</label>
                  
                  <div className="relative flex items-center">
                    <input
                      type={showPassword ? "text" : "password"}
                      name="password"
                      id="password"
                      value={password}
                      required
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full border border-gray-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 pr-10"
                      placeholder="Enter password"
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 text-gray-500 hover:text-gray-700 focus:outline-none"
                    >
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                <p className="text-sm text-blue-600 mb-6 cursor-pointer hover:underline">
                  Forgot your password?
                </p>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-[#ff9900] text-white py-3 rounded-lg hover:bg-[#f89e18] transition duration-300 font-semibold flex items-center justify-center"
                >
                  {loading && (
                    <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></span>
                  )}
                  {loading ? "Logging in..." : "Login"}
                </button>

                {error && (
                  <p className="text-red-500 text-sm mt-4 text-center">
                    {error}
                  </p>
                )}
              </div>
            </form>


            <div className="p-6 bg-gray-50 rounded-lg shadow-sm flex flex-col justify-between">
              <div>
                <h3 className="text-xl font-semibold mb-4 text-gray-700">
                  New Here?
                </h3>
                <p className="text-gray-600 mb-6">
                  Registration is free and easy!
                </p>

                <ul className="space-y-2 text-gray-600 text-sm list-disc list-inside">
                  <li>Faster checkout</li>
                  <li>Save multiple shipping addresses</li>
                  <li>View and track orders and more</li>
                </ul>
              </div>

              <Link
                href="/create-account"
                className="text-center w-full mt-6 bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 transition duration-300 font-semibold"
              >
                CREATE ACCOUNT
              </Link>
            </div>
          </div>
        </div>
      </main>
      <Footer />
      <Toaster position="top-center" reverseOrder={false} />
    </>
  );
};

export default MyAccount;
