// pages/index.js
"use client";
import { ChevronLeft } from "lucide-react";
import "./../../../tailwind.css";
import { useIsDark } from "../../hooks/useIsDark";
import { useEffect, useState } from "react";

import Header from "@/app/(userLayoutOne)/components/layout/Header";
import Footer from "@/app/(userLayoutOne)/components/layout/Footer";

export default function Home() {
	const darkMode = useIsDark();
	const [isLoaded, setIsLoaded] = useState(true);
	useEffect(() => {
		const timer = setTimeout(() => {
			setIsLoaded(false);
		}, 500);

		return () => clearTimeout(timer);
	}, []);

	// Theme variables
	const themeClasses = darkMode
		? "bg-theme-dark text-primary-100"
		: "bg-gray-50 text-gray-900";

	const containerBg = darkMode ? "bg-theme-card" : "bg-white";
	const borderColor = darkMode ? "border-primary/20" : "border-gray-200";
	const textColor = darkMode ? "text-primary-100" : "text-gray-900";
	const textMuted = darkMode ? "text-white/50" : "text-gray-500";
	const linkColor = "text-primary";

	if (isLoaded) {
		return (
			<div
				className={`min-h-screen flex items-center justify-center ${darkMode ? "bg-theme-dark" : "bg-gray-50"}`}>
				<div className='animate-spin rounded-full h-12 w-12 border-b-2 border-primary'></div>
			</div>
		);
	}

	return (
		<div
			className={`min-h-screen transition-colors duration-300 relative ${themeClasses}`}>
			<Header darkModes={darkMode} toggleDarkModes={""} />
			{/* Background blobs */}
			<div className='absolute inset-0 overflow-hidden pointer-events-none'>
				<div className='absolute -top-32 -left-32 w-96 h-96 rounded-full blur-3xl opacity-10 bg-primary animate-pulse'></div>
				<div className='absolute -bottom-32 -right-32 w-96 h-96 rounded-full blur-3xl opacity-10 bg-primary animate-pulse delay-1000'></div>
			</div>
			<section className='relative z-10 px-4 sm:px-6 py-8 md:py-16'>
				<div className='flex justify-center items-center py-8'>
					<div
						className={`p-8 sm:p-10 border ${borderColor} rounded-2xl w-full max-w-md ${containerBg} shadow-2xl shadow-primary/5 text-center`}>
						{/* Icon */}
						<div className='inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-primary/10 border border-primary/20 mb-6 mx-auto'>
							<svg
								xmlns='http://www.w3.org/2000/svg'
								className='w-9 h-9 text-primary'
								fill='none'
								viewBox='0 0 24 24'
								stroke='currentColor'>
								<path
									strokeLinecap='round'
									strokeLinejoin='round'
									strokeWidth={2}
									d='M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z'
								/>
							</svg>
						</div>

						{/* Header */}
						<div className='flex items-center justify-center gap-3 mb-3'>
							<div className='w-1 h-6 rounded-full bg-primary'></div>
							<h1 className={`text-xl sm:text-2xl font-bold ${textColor}`}>
								Check your email
							</h1>
						</div>

						{/* Message */}
						<p className={`mb-1 ${textMuted}`}>
							We sent a password reset link to
						</p>
						<p className={`underline mb-8 font-medium ${linkColor}`}>
							info@example.com
						</p>

						{/* Action Buttons */}
						<div className='flex flex-col gap-3'>
							<button className='p-3 sm:p-4 bg-primary text-white rounded-xl font-semibold hover:bg-primary/90 transition-all duration-300 w-full shadow-lg shadow-primary/20'>
								Open email app
							</button>
							<p className={`text-sm ${textMuted}`}>
								Didn&apos;t receive the email?{" "}
								<a
									href=''
									className={`font-semibold ${linkColor} hover:underline`}>
									Click to Resend
								</a>
							</p>
							<button
								className={`flex items-center justify-center gap-2 text-sm font-medium py-2 rounded-xl transition ${darkMode ? "text-white/50 hover:text-primary-100" : "text-gray-500 hover:text-gray-900"}`}>
								<ChevronLeft size={16} />
								Go back to Login
							</button>
						</div>
					</div>
				</div>
			</section>
			<Footer darkMode={darkMode} />
		</div>
	);
}
