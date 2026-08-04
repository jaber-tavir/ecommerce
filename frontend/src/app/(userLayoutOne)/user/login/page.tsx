"use client";
import { useState, useEffect } from "react";
import Image from "next/image";

import Header from "@/app/(userLayoutOne)/components/layout/Header";
import Footer from "@/app/(userLayoutOne)/components/layout/Footer";
import { Eye, EyeOff } from "lucide-react";
import { Toaster, toast } from "react-hot-toast";
import { getCookie, setCookie } from "cookies-next";
import Link from "next/link";
import { useIsDark } from "../../hooks/useIsDark";

export default function Home() {
	const [showPassword, setShowPassword] = useState(false);
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [loading, setLoading] = useState(false);

	useEffect(() => {
		const savedToken = getCookie("token");
		if (savedToken) {
		}
	}, []);

	const handleLogin = async (e: React.FormEvent) => {
		e.preventDefault();
		if (loading) return;

		setLoading(true);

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
					if (typeof window !== "undefined") window.location.replace("/rider");
				} else if (data.user.user_type === "customer") {
					window.location.replace("/");
				} else {
					window.location.replace("/");
				}
			} else {
				toast.error("Invalid email or password!");
			}
		} catch (err: unknown) {
			const msg = err instanceof Error ? err.message : "Something went wrong";
			toast.error(msg);
		} finally {
			setLoading(false);
		}
	};

	const darkMode = useIsDark();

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
						<Image
							src='/images/38.png'
							fill
							className='object-cover'
							alt='Login visual'
						/>
						<div className='absolute inset-0 bg-gradient-to-r from-primary/60 to-transparent'></div>
						<div className='absolute inset-0 flex flex-col justify-end p-10'>
							<h2 className='text-3xl font-bold text-white mb-2'>
								Welcome Back!
							</h2>
							<p className='text-white/70 text-base'>
								Sign in to access your account and continue shopping.
							</p>
						</div>
					</div>

					{/* Form side */}
					<div className='relative p-8 md:p-12 flex flex-col justify-center'>
						{/* Background blobs */}
						<div className='absolute inset-0 overflow-hidden pointer-events-none'>
							<div className='absolute -top-20 -right-20 w-64 h-64 rounded-full blur-3xl opacity-5 bg-primary animate-pulse'></div>
							<div className='absolute -bottom-20 -left-20 w-64 h-64 rounded-full blur-3xl opacity-5 bg-primary animate-pulse delay-1000'></div>
						</div>

						<div className='relative z-10 max-w-sm mx-auto w-full'>
							{/* Icon + heading */}
							<div className='mb-8'>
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
											d='M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z'
										/>
									</svg>
								</div>
								<div className='flex items-center gap-3'>
									<div className='w-1 h-7 rounded-full bg-primary'></div>
									<h1 className={`text-2xl md:text-3xl font-bold ${textColor}`}>
										Sign In
									</h1>
								</div>
								<p className={`mt-1 ml-4 text-sm ${textMuted}`}>
									Enter your credentials to continue
								</p>
							</div>

							<form onSubmit={handleLogin} className='flex flex-col gap-5'>
								{/* Email */}
								<div className='space-y-1.5'>
									<label
										className={`block text-sm font-semibold ${labelColor}`}>
										Email Address
									</label>
									<input
										type='email'
										name='email'
										id='email'
										autoComplete='off'
										value={email}
										required
										onChange={(e) => setEmail(e.target.value)}
										className={`w-full ${inputBg} border ${inputBorder} ${inputText} p-3 rounded-xl transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50`}
										placeholder='Enter your email'
									/>
								</div>

								{/* Password */}
								<div className='space-y-1.5'>
									<div className='flex items-center justify-between'>
										<label
											className={`block text-sm font-semibold ${labelColor}`}>
											Password
										</label>
										<Link
											href='/user/forgot-password'
											className={`text-xs font-medium text-primary hover:text-primary/80 transition`}>
											Forgot Password?
										</Link>
									</div>
									<div className='relative'>
										<input
											type={showPassword ? "text" : "password"}
											name='password'
											id='password'
											value={password}
											required
											onChange={(e) => setPassword(e.target.value)}
											className={`w-full ${inputBg} border ${inputBorder} ${inputText} p-3 pr-11 rounded-xl transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50`}
											placeholder='Enter your password'
										/>
										<button
											type='button'
											onClick={() => setShowPassword((v) => !v)}
											className={`absolute inset-y-0 right-3 flex items-center ${textMuted} hover:text-primary transition`}>
											{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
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
											Logging in...
										</>
									) : (
										"Login"
									)}
								</button>
							</form>

							<div
								className={`border-t mt-6 pt-5 ${darkMode ? "border-primary/10" : "border-gray-100"}`}>
								<p className={`text-center text-sm ${textMuted}`}>
									Don&apos;t have an account yet?{" "}
									<Link
										href='/user/registration'
										className='font-semibold text-primary hover:text-primary/80 underline hover:no-underline transition'>
										Register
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
