// pages/index.js
"use client";
import React, { useState } from "react";

import Header from "@/app/(userLayoutOne)/components/layout/Header";
import Footer from "@/app/(userLayoutOne)/components/layout/Footer";
import { Eye, EyeOff } from "lucide-react";
import { Toaster, toast } from "react-hot-toast";
import Link from "next/link";
import { useIsDark } from "../../hooks/useIsDark";

export default function Home() {
	const [formData, setFormData] = useState({
		first_name: "",
		last_name: "",
		email: "",
		phone: "",
		password: "",
		confirm_password: "",
	});

	const [showPassword, setShowPassword] = useState(false);
	const [showConfirm, setShowConfirm] = useState(false);
	const [errors, setErrors] = useState<string[]>([]);
	const [loading, setLoading] = useState(false);

	const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const { name, value } = e.target;
		setFormData((prev) => ({ ...prev, [name]: value }));
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		const newErrors: string[] = [];

		if (!formData.first_name.trim()) newErrors.push("First name is required");
		if (!formData.last_name.trim()) newErrors.push("Last name is required");
		if (!formData.email.trim()) newErrors.push("Email is required");
		if (!formData.phone.trim()) newErrors.push("Phone number is required");
		if (!formData.password.trim()) newErrors.push("Password is required");
		if (formData.password !== formData.confirm_password)
			newErrors.push("Passwords do not match");

		setErrors(newErrors);
		newErrors.forEach((err) => toast.error(err));
		if (newErrors.length > 0) return;

		const payload = {
			first_name: formData.first_name,
			last_name: formData.last_name,
			email: formData.email,
			phone: formData.phone,
			password: formData.password,
		};

		setLoading(true);
		try {
			const res = await fetch(
				`${process.env.NEXT_PUBLIC_API_URL}/auth/customer/register`,
				{
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify(payload),
				},
			);

			const data = await res.json();
			if (!res.ok) {
				// toast.error(data.error || "Something went wrong");
				throw new Error(data.error);
			}

			// setCookie("token", data.token);
			// setCookie("loginUser", JSON.stringify(data.user));
			toast.success(data.message);

			setFormData({
				first_name: "",
				last_name: "",
				email: "",
				phone: "",
				password: "",
				confirm_password: "",
			});
		} catch (err: any) {
			toast.error(err.message || "Request failed");
		} finally {
			setLoading(false);
		}
	};

	const darkMode = useIsDark();

	// Theme variables
	const themeClasses = darkMode
		? "bg-theme-dark text-primary-100"
		: "bg-gray-50 text-gray-900";
	const containerBorder = darkMode ? "border-primary/20" : "border-gray-200";
	const inputBg = darkMode ? "bg-theme-dark" : "bg-white";
	const inputBorder = darkMode ? "border-primary/20" : "border-gray-300";
	const inputText = darkMode
		? "text-primary-100 placeholder:text-white/30"
		: "text-gray-900 placeholder:text-gray-400";
	const textColor = darkMode ? "text-primary-100" : "text-gray-900";
	const textMuted = darkMode ? "text-white/50" : "text-gray-500";
	const labelColor = darkMode ? "text-primary-300" : "text-primary";

	const inputClass = `w-full ${inputBg} border ${inputBorder} ${inputText} p-3 rounded-xl transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50`;

	return (
		<div
			className={`min-h-screen transition-colors duration-300 ${themeClasses}`}>
			<Toaster position='top-center' />
			<Header darkModes={darkMode} toggleDarkModes={""} />

			<section className='px-4 md:px-6 lg:px-8 xl:px-16 2xl:px-24 py-8 md:py-16'>
				<div
					className={`grid grid-cols-1 lg:grid-cols-2 rounded-2xl border ${containerBorder} overflow-hidden shadow-2xl shadow-primary/5 ${darkMode ? "bg-theme-card" : "bg-white"}`}>
					{/* Image side */}
					<div className='relative hidden lg:block'>
						<img
							src='/images/39.png'
							className='w-full h-full object-cover'
							alt='Registration visual'
						/>
						<div className='absolute inset-0 bg-gradient-to-r from-primary/60 to-transparent'></div>
						<div className='absolute inset-0 flex flex-col justify-end p-10'>
							<h2 className='text-3xl font-bold text-white mb-2'>
								Join Us Today!
							</h2>
							<p className='text-white/70 text-base'>
								Create your account and start your shopping journey.
							</p>
						</div>
					</div>

					{/* Form side */}
					<div className='relative p-8 md:p-12'>
						{/* Background blobs */}
						<div className='absolute inset-0 overflow-hidden pointer-events-none'>
							<div className='absolute -top-20 -right-20 w-64 h-64 rounded-full blur-3xl opacity-5 bg-primary animate-pulse'></div>
							<div className='absolute -bottom-20 -left-20 w-64 h-64 rounded-full blur-3xl opacity-5 bg-primary animate-pulse delay-1000'></div>
						</div>

						<div className='relative z-10 max-w-sm mx-auto w-full'>
							{/* Icon + heading */}
							<div className='mb-7'>
								<div className='inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-primary/10 border border-primary/20 mb-5'>
									<svg
										xmlns='http://www.w3.org/2000/svg'
										className='w-7 h-7 text-primary'
										fill='none'
										viewBox='0 0 24 24'
										stroke='currentColor'>
										<path
											strokeLinecap='round'
											strokeLinejoin='round'
											strokeWidth={2}
											d='M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z'
										/>
									</svg>
								</div>
								<div className='flex items-center gap-3'>
									<div className='w-1 h-7 rounded-full bg-primary'></div>
									<h1 className={`text-2xl md:text-3xl font-bold ${textColor}`}>
										Create Account
									</h1>
								</div>
								<p className={`mt-1 ml-4 text-sm ${textMuted}`}>
									Fill in the details below to get started
								</p>
							</div>

							<form onSubmit={handleSubmit} className='flex flex-col gap-4'>
								<div className='grid grid-cols-2 gap-4'>
									<div className='space-y-1.5'>
										<label
											className={`block text-sm font-semibold ${labelColor}`}>
											First Name
										</label>
										<input
											type='text'
											name='first_name'
											value={formData.first_name}
											onChange={handleChange}
											required
											className={inputClass}
											placeholder='First name'
										/>
									</div>
									<div className='space-y-1.5'>
										<label
											className={`block text-sm font-semibold ${labelColor}`}>
											Last Name
										</label>
										<input
											type='text'
											name='last_name'
											value={formData.last_name}
											onChange={handleChange}
											required
											className={inputClass}
											placeholder='Last name'
										/>
									</div>
								</div>

								<div className='space-y-1.5'>
									<label
										className={`block text-sm font-semibold ${labelColor}`}>
										Email Address
									</label>
									<input
										type='email'
										name='email'
										value={formData.email}
										onChange={handleChange}
										required
										className={inputClass}
										placeholder='Enter your email'
									/>
								</div>

								<div className='space-y-1.5'>
									<label
										className={`block text-sm font-semibold ${labelColor}`}>
										Phone Number
									</label>
									<input
										type='number'
										name='phone'
										value={formData.phone}
										onChange={handleChange}
										required
										className={inputClass}
										placeholder='Enter phone number'
									/>
								</div>

								<div className='space-y-1.5'>
									<label
										className={`block text-sm font-semibold ${labelColor}`}>
										Password
									</label>
									<div className='relative'>
										<input
											type={showPassword ? "text" : "password"}
											name='password'
											value={formData.password}
											onChange={handleChange}
											required
											className={inputClass + " pr-11"}
											placeholder='Create a password'
										/>
										<button
											type='button'
											onClick={() => setShowPassword((v) => !v)}
											className={`absolute inset-y-0 right-3 flex items-center ${textMuted} hover:text-primary transition`}>
											{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
										</button>
									</div>
								</div>

								<div className='space-y-1.5'>
									<label
										className={`block text-sm font-semibold ${labelColor}`}>
										Confirm Password
									</label>
									<div className='relative'>
										<input
											type={showConfirm ? "text" : "password"}
											name='confirm_password'
											value={formData.confirm_password}
											onChange={handleChange}
											required
											className={inputClass + " pr-11"}
											placeholder='Confirm your password'
										/>
										<button
											type='button'
											onClick={() => setShowConfirm((v) => !v)}
											className={`absolute inset-y-0 right-3 flex items-center ${textMuted} hover:text-primary transition`}>
											{showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
										</button>
									</div>
								</div>

								<button
									type='submit'
									disabled={loading}
									className='w-full bg-primary hover:bg-primary/90 text-white p-3 rounded-xl font-semibold transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg shadow-primary/20 mt-1'>
									{loading ? (
										<>
											<span className='animate-spin rounded-full h-4 w-4 border-b-2 border-white'></span>
											Creating Account...
										</>
									) : (
										"Create Account"
									)}
								</button>
							</form>

							<div
								className={`border-t mt-5 pt-5 ${darkMode ? "border-primary/10" : "border-gray-100"}`}>
								<p className={`text-center text-sm ${textMuted}`}>
									Already have an account?{" "}
									<Link
										href='/user/login'
										className='font-semibold text-primary hover:text-primary/80 underline hover:no-underline transition'>
										Login
									</Link>
								</p>
							</div>
						</div>
					</div>
				</div>
			</section>

			<Footer darkMode={darkMode} />
		</div>
	);
}
