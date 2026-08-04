"use client";
import { ChevronLeft, CircleCheck } from "lucide-react";
import "./../../../tailwind.css";
import { useIsDark } from "../../hooks/useIsDark";
import Link from "next/link";

import Header from "@/app/(userLayoutOne)/components/layout/Header";
import Footer from "@/app/(userLayoutOne)/components/layout/Footer";

export default function Home() {
	const darkMode = useIsDark();

	// Theme variables
	const themeClasses = darkMode
		? "bg-theme-dark text-primary-100"
		: "bg-gray-50 text-gray-900";

	const containerBg = darkMode ? "bg-theme-card" : "bg-white";
	const borderColor = darkMode ? "border-primary/20" : "border-gray-200";
	const textColor = darkMode ? "text-primary-100" : "text-gray-900";
	const textMuted = darkMode ? "text-white/50" : "text-gray-500";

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
						className={`p-8 sm:p-10 md:p-12 border ${borderColor} rounded-2xl w-full max-w-md ${containerBg} shadow-2xl shadow-primary/5 text-center`}>
						{/* Success Icon */}
						<div className='inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-primary/10 border border-primary/20 mb-6 mx-auto'>
							<CircleCheck size={40} className='text-primary' />
						</div>

						{/* Header */}
						<div className='flex items-center justify-center gap-3 mb-3'>
							<div className='w-1 h-6 rounded-full bg-primary'></div>
							<h1 className={`text-xl sm:text-2xl font-bold ${textColor}`}>
								Password Reset!
							</h1>
						</div>

						{/* Success Messages */}
						<p className={`mb-1 ${textMuted}`}>
							Your password has been successfully reset.
						</p>
						<p className={`mb-8 ${textMuted}`}>
							You can now log in with your new password.
						</p>

						{/* Action Buttons */}
						<div className='flex flex-col gap-3'>
							<Link
								href='/user/login'
								className='p-3 sm:p-4 bg-primary text-center text-white rounded-xl font-semibold hover:bg-primary/90 transition-all duration-300 shadow-lg shadow-primary/20'>
								Continue to Login
							</Link>
							<Link
								href='/user/login'
								className={`flex items-center justify-center gap-2 text-sm font-medium py-2 rounded-xl transition ${darkMode ? "text-white/50 hover:text-primary-100" : "text-gray-500 hover:text-gray-900"}`}>
								<ChevronLeft size={16} />
								Go back to Login
							</Link>
						</div>
					</div>
				</div>
			</section>
			<Footer darkMode={darkMode} />
		</div>
	);
}
