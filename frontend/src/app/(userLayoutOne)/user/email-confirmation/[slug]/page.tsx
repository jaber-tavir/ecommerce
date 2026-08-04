"use client";
import { useEffect, useState } from "react";
import {
	ChevronLeft,
	CircleCheck,
	AlertTriangle,
	ShieldCheck,
} from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useIsDark } from "../../../hooks/useIsDark";
import Header from "@/app/(userLayoutOne)/components/layout/Header";
import Footer from "@/app/(userLayoutOne)/components/layout/Footer";

type VerificationState = "loading" | "success" | "already-verified" | "error";

interface VerificationData {
	email?: string;
	status?: string;
	type?: string;
}

export default function Home() {
	const [verificationState, setVerificationState] =
		useState<VerificationState>("loading");
	const [verificationData, setVerificationData] = useState<VerificationData>(
		{},
	);
	const [errorMessage, setErrorMessage] = useState<string>("");

	const darkMode = useIsDark();
	const params = useParams();
	const { slug } = params || {};

	// Theme variables
	const themeClasses = darkMode
		? "bg-theme-dark text-primary-100"
		: "bg-gray-50 text-gray-900";
	const containerBg = darkMode ? "bg-theme-card" : "bg-white";
	const borderColor = darkMode ? "border-primary/20" : "border-gray-200";
	const textColor = darkMode ? "text-primary-100" : "text-gray-900";
	const textMuted = darkMode ? "text-white/50" : "text-gray-500";

	useEffect(() => {
		if (!slug) {
			setVerificationState("error");
			setErrorMessage("Verification token is missing.");
			return;
		}
		const fetchData = async () => {
			try {
				const res = await fetch(
					`${process.env.NEXT_PUBLIC_API_URL}/auth/email-verification/${slug}`,
					{
						method: "POST",
						headers: { "Content-Type": "application/json" },
					},
				);
				const data = await res.json();

				if (!data.success) {
					setVerificationState("error");
					setErrorMessage(
						data.error || "Invalid or expired verification token.",
					);
					return;
				}

				// Already verified case
				if (data.message === "Email is already verified") {
					setVerificationState("already-verified");
					setVerificationData(data.data || {});
					return;
				}

				// Normal success
				setVerificationState("success");
				setVerificationData(data.data || {});
			} catch {
				setVerificationState("error");
				setErrorMessage("Something went wrong. Please try again.");
			}
		};
		fetchData();
	}, [slug]);

	const loginHref =
		verificationData.type === "seller" ? "/vendor/login" : "/user/login";

	if (verificationState === "loading") {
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
					{/* ── ERROR STATE ── */}
					{verificationState === "error" && (
						<div
							className={`p-8 sm:p-10 md:p-12 border ${darkMode ? "border-red-500/20" : "border-red-200"} rounded-2xl w-full max-w-md ${containerBg} shadow-2xl shadow-red-500/5 text-center`}>
							{/* Error Icon */}
							<div className='inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-red-500/10 border border-red-500/20 mb-6 mx-auto'>
								<AlertTriangle size={40} className='text-red-500' />
							</div>

							{/* Accent bar + Header */}
							<div className='flex items-center justify-center gap-3 mb-3'>
								<div className='w-1 h-6 rounded-full bg-red-500'></div>
								<h1 className={`text-xl sm:text-2xl font-bold ${textColor}`}>
									Verification Failed
								</h1>
							</div>

							<p className={`mb-1 ${textMuted}`}>{errorMessage}</p>
							<p className={`mb-8 text-sm ${textMuted}`}>
								The link may have expired or already been used. Please request a
								new verification email.
							</p>

							<div className='flex flex-col gap-3'>
								<Link
									href='/user/login'
									className={`flex items-center justify-center gap-2 text-sm font-medium py-2 rounded-xl transition ${darkMode ? "text-white/50 hover:text-primary-100" : "text-gray-500 hover:text-gray-900"}`}>
									<ChevronLeft size={16} />
									Back to Login
								</Link>
							</div>
						</div>
					)}

					{/* ── ALREADY VERIFIED STATE ── */}
					{verificationState === "already-verified" && (
						<div
							className={`p-8 sm:p-10 md:p-12 border ${darkMode ? "border-amber-500/20" : "border-amber-200"} rounded-2xl w-full max-w-md ${containerBg} shadow-2xl shadow-amber-500/5 text-center`}>
							{/* Icon */}
							<div className='inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-amber-500/10 border border-amber-500/20 mb-6 mx-auto'>
								<ShieldCheck size={40} className='text-amber-500' />
							</div>

							{/* Accent bar + Header */}
							<div className='flex items-center justify-center gap-3 mb-3'>
								<div className='w-1 h-6 rounded-full bg-amber-500'></div>
								<h1 className={`text-xl sm:text-2xl font-bold ${textColor}`}>
									Already Verified
								</h1>
							</div>

							<p className={`mb-1 ${textMuted}`}>
								Your email is already verified.
							</p>
							{verificationData.email && (
								<p
									className={`mb-2 text-sm font-medium ${darkMode ? "text-primary-300" : "text-primary"}`}>
									{verificationData.email}
								</p>
							)}
							<p className={`mb-8 text-sm ${textMuted}`}>
								You can go ahead and log in to your account.
							</p>

							<div className='flex flex-col gap-3'>
								<Link
									href={loginHref}
									className='p-3 sm:p-4 bg-primary text-center text-white rounded-xl font-semibold hover:bg-primary/90 transition-all duration-300 shadow-lg shadow-primary/20'>
									Continue to Login
								</Link>
								<Link
									href={loginHref}
									className={`flex items-center justify-center gap-2 text-sm font-medium py-2 rounded-xl transition ${darkMode ? "text-white/50 hover:text-primary-100" : "text-gray-500 hover:text-gray-900"}`}>
									<ChevronLeft size={16} />
									Go back to Login
								</Link>
							</div>
						</div>
					)}

					{/* ── SUCCESS STATE ── */}
					{verificationState === "success" && (
						<div
							className={`p-8 sm:p-10 md:p-12 border ${borderColor} rounded-2xl w-full max-w-md ${containerBg} shadow-2xl shadow-primary/5 text-center`}>
							{/* Success Icon */}
							<div className='inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-primary/10 border border-primary/20 mb-6 mx-auto'>
								<CircleCheck size={40} className='text-primary' />
							</div>

							{/* Accent bar + Header */}
							<div className='flex items-center justify-center gap-3 mb-3'>
								<div className='w-1 h-6 rounded-full bg-primary'></div>
								<h1 className={`text-xl sm:text-2xl font-bold ${textColor}`}>
									Email Confirmed!
								</h1>
							</div>

							<p className={`mb-1 ${textMuted}`}>
								Your email has been verified successfully.
							</p>
							{verificationData.email && (
								<p
									className={`mb-2 text-sm font-medium ${darkMode ? "text-primary-300" : "text-primary"}`}>
									{verificationData.email}
								</p>
							)}
							<p className={`mb-8 ${textMuted}`}>
								You can now log in to your account.
							</p>

							<div className='flex flex-col gap-3'>
								<Link
									href={loginHref}
									className='p-3 sm:p-4 bg-primary text-center text-white rounded-xl font-semibold hover:bg-primary/90 transition-all duration-300 shadow-lg shadow-primary/20'>
									Continue to Login
								</Link>
								<Link
									href={loginHref}
									className={`flex items-center justify-center gap-2 text-sm font-medium py-2 rounded-xl transition ${darkMode ? "text-white/50 hover:text-primary-100" : "text-gray-500 hover:text-gray-900"}`}>
									<ChevronLeft size={16} />
									Go back to Login
								</Link>
							</div>
						</div>
					)}
				</div>
			</section>
			<Footer darkMode={darkMode} />
		</div>
	);
}
