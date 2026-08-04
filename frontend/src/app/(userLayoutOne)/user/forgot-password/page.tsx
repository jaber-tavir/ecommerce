"use client";
import React, { useState } from "react";
import { ChevronLeft } from "lucide-react";
import "./../../../tailwind.css";
import { toast } from "react-hot-toast";
import { useRouter } from "next/navigation";
import { useIsDark } from "../../hooks/useIsDark";

import Header from "@/app/(userLayoutOne)/components/layout/Header";
import Footer from "@/app/(userLayoutOne)/components/layout/Footer";


export default function ForgotPasswordPage() {
	const darkMode = useIsDark();
	const [loading, setLoading] = useState(false);
	const [email, setEmail] = useState("");
	const router = useRouter();

	const themeClasses = darkMode
		? "bg-theme-dark text-primary-100"
		: "bg-gray-50 text-gray-900";

	const containerBg = darkMode ? "bg-theme-card" : "bg-white";
	const containerBorder = darkMode ? "border-primary/20" : "border-gray-200";
	const inputBg = darkMode ? "bg-theme-dark" : "bg-gray-50";
	const inputBorder = darkMode ? "border-primary/20" : "border-gray-300";
	const inputText = darkMode ? "text-primary-100" : "text-gray-900";
	const textColor = darkMode ? "text-primary-100" : "text-gray-900";
	const textMuted = darkMode ? "text-white/50" : "text-gray-500";
	const labelText = darkMode ? "text-primary-300" : "text-primary";

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();

		if (!email) return toast.error("Email is required!");

		const payload = { email };

		setLoading(true);
		try {
			const res = await fetch(
				`${process.env.NEXT_PUBLIC_API_URL}/common/forgot-password-request`,
				{
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify(payload),
				},
			);

			const data = await res.json();

			if (!res.ok) {
				throw new Error(data.error);
			}

			toast.success("OTP sent to your email");
			router.push(`/user/otp/${encodeURIComponent(btoa(email))}`);
		} catch (err: any) {
			toast.error(err.message || "Request failed");
		} finally {
			setLoading(false);
		}
	};

	const handleBackToLogin = () => {
		window.history.back();
	};

	return (
		<div
			className={`min-h-screen transition-colors duration-300 relative ${themeClasses}`}>
			<Header darkModes={darkMode} toggleDarkModes={""} />
			{/* Background blobs */}
			<div className='absolute inset-0 overflow-hidden pointer-events-none'>
				<div className='absolute -top-32 -left-32 w-96 h-96 rounded-full blur-3xl opacity-10 bg-primary animate-pulse'></div>
				<div className='absolute -bottom-32 -right-32 w-96 h-96 rounded-full blur-3xl opacity-10 bg-primary animate-pulse delay-1000'></div>
			</div>

			<section className='relative z-10 px-4 py-8 md:py-16'>
				<div className='flex justify-center items-center py-8'>
					<div
						className={`p-8 md:p-10 border ${containerBorder} rounded-2xl ${containerBg} shadow-2xl shadow-primary/5 w-full max-w-md`}>
						{/* Icon + Header */}
						<div className='text-center mb-8'>
							<div className='inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 border border-primary/20 mb-5'>
								<svg
									xmlns='http://www.w3.org/2000/svg'
									className='w-8 h-8 text-primary'
									fill='none'
									viewBox='0 0 24 24'
									stroke='currentColor'>
									<path
										strokeLinecap='round'
										strokeLinejoin='round'
										strokeWidth={2}
										d='M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z'
									/>
								</svg>
							</div>
							<div className='flex items-center justify-center gap-3 mb-2'>
								<div className='w-1 h-6 rounded-full bg-primary'></div>
								<h1 className={`text-2xl md:text-3xl font-bold ${textColor}`}>
									Forgot Password?
								</h1>
							</div>
							<p className={`text-sm ${textMuted}`}>
								No worries, we&apos;ll send you reset instructions.
							</p>
						</div>

						{/* Form */}
						<form onSubmit={handleSubmit} className='space-y-5'>
							<div className='space-y-2'>
								<label className={`block text-sm font-semibold ${labelText}`}>
									Email Address
								</label>
								<input
									type='email'
									value={email}
									onChange={(e) => setEmail(e.target.value)}
									required
									className={`w-full ${inputBg} border ${inputBorder} ${inputText} placeholder:text-white/30 p-3 md:p-4 rounded-xl transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50`}
									placeholder='Enter your email address'
									disabled={loading}
								/>
							</div>

							<button
								type='submit'
								disabled={loading}
								className='w-full bg-primary hover:bg-primary/90 text-white p-3 md:p-4 rounded-xl font-semibold transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg shadow-primary/20'>
								{loading ? (
									<>
										<svg
											className='animate-spin h-5 w-5'
											xmlns='http://www.w3.org/2000/svg'
											fill='none'
											viewBox='0 0 24 24'>
											<circle
												className='opacity-25'
												cx='12'
												cy='12'
												r='10'
												stroke='currentColor'
												strokeWidth='4'></circle>
											<path
												className='opacity-75'
												fill='currentColor'
												d='M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z'></path>
										</svg>
										Processing...
									</>
								) : (
									"Send Reset Instructions"
								)}
							</button>

							<div
								onClick={handleBackToLogin}
								className={`flex items-center justify-center gap-2 text-sm font-medium cursor-pointer py-2 rounded-xl transition ${darkMode ? "text-white/50 hover:text-primary-100" : "text-gray-500 hover:text-gray-900"}`}>
								<ChevronLeft size={16} />
								<span>Back to Login</span>
							</div>
						</form>
					</div>
				</div>
			</section>
			<Footer darkMode={darkMode} />
		</div>
	);
}
