"use client";
import React, { useState, useEffect, useRef } from "react";
import { ChevronLeft, ArrowRight, Mail, Lock, RefreshCw } from "lucide-react";
import { toast } from "react-hot-toast";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useIsDark } from "../../../hooks/useIsDark";

import Header from "@/app/(userLayoutOne)/components/layout/Header";
import Footer from "@/app/(userLayoutOne)/components/layout/Footer";

export default function OTPConfirmPage() {
	const darkMode = useIsDark();
	const router = useRouter();

	const params = useParams();
	const emalilD = atob(decodeURIComponent(params?.email as string));
	const email = emalilD;
	const [loading, setLoading] = useState(false);
	const [verifying, setVerifying] = useState(false);
	const [otp, setOtp] = useState<string[]>(Array(6).fill(""));
	const [timer, setTimer] = useState(60);
	const [canResend, setCanResend] = useState(false);
	const inputRefs = useRef<Array<HTMLInputElement | null>>(Array(6).fill(null));

	const themeClasses = darkMode
		? "bg-theme-dark text-primary-100"
		: "bg-gray-50 text-gray-900";
	const containerBg = darkMode ? "bg-theme-card" : "bg-white";
	const containerBorder = darkMode
		? "border-primary/20 shadow-2xl shadow-primary/10"
		: "border-gray-200 shadow-xl";
	const inputBg = darkMode
		? "bg-theme-dark border-primary/20 text-primary-100"
		: "bg-gray-50 border-gray-300 text-gray-900";
	const inputFocus = darkMode
		? "focus:border-primary/50 focus:ring-primary/20"
		: "focus:border-primary/50 focus:ring-primary/20 focus:bg-white";
	const buttonBg = "bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20";
	const secondaryButton = darkMode
		? "bg-theme-dark border border-primary/20 hover:border-primary/40 text-primary-300"
		: "bg-gray-100 border border-gray-300 hover:bg-gray-200 text-gray-700";
	const secondaryText = darkMode ? "text-primary-300" : "text-primary";
	const accentText = darkMode ? "text-primary-100" : "text-primary";
	const resendBg = "bg-primary/5 border-primary/20";
	const textMuted = darkMode ? "text-white/50" : "text-gray-500";

	// Timer for OTP resend
	useEffect(() => {
		let interval: NodeJS.Timeout;
		if (timer > 0 && !canResend) {
			interval = setInterval(() => {
				setTimer((prev) => prev - 1);
			}, 1000);
		} else if (timer === 0) {
			setCanResend(true);
		}
		return () => clearInterval(interval);
	}, [timer, canResend]);

	// Auto-focus first input
	useEffect(() => {
		inputRefs.current[0]?.focus();
	}, []);

	const handleChange = (index: number, value: string) => {
		// Only allow numbers
		if (!/^\d*$/.test(value)) return;
		if (value.length > 1) return;

		const newOtp = [...otp];
		newOtp[index] = value;
		setOtp(newOtp);

		// Auto-focus next input
		if (value && index < 5) {
			inputRefs.current[index + 1]?.focus();
		}

		// Auto-submit when all digits are filled
		if (newOtp.every((digit) => digit !== "") && index === 5) {
			handleSubmit();
		}
	};

	const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
		if (e.key === "Backspace") {
			if (!otp[index] && index > 0) {
				// Move to previous input on backspace
				inputRefs.current[index - 1]?.focus();
			} else if (otp[index]) {
				// Clear current input
				const newOtp = [...otp];
				newOtp[index] = "";
				setOtp(newOtp);
			}
		}
	};

	const handlePaste = (e: React.ClipboardEvent) => {
		e.preventDefault();
		const pastedData = e.clipboardData
			.getData("text")
			.replace(/\D/g, "")
			.slice(0, 6);
		const pastedArray = pastedData.split("");

		const newOtp = [...otp];
		pastedArray.forEach((char, index) => {
			if (index < 6) {
				newOtp[index] = char;
			}
		});

		setOtp(newOtp);

		// Focus last filled input
		const lastFilledIndex = Math.min(pastedArray.length - 1, 5);
		inputRefs.current[lastFilledIndex]?.focus();
	};

	// OTP Verification API Call
	const handleSubmit = async () => {
		const otpString = otp.join("");

		if (otpString.length !== 6) {
			toast.error("Please enter 6-digit OTP");
			return;
		}

		if (!email) {
			toast.error("Email not found. Please try again.");
			router.push("/forgot-password");
			return;
		}

		setVerifying(true);

		try {
			const payload = { email, otp: otpString };

			const res = await fetch(
				`${process.env.NEXT_PUBLIC_API_URL}/common/verify-otp`,
				{
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify(payload),
				},
			);

			const data = await res.json();

			if (!res.ok) {
				toast.error(data.error || "Invalid OTP");
				// Clear OTP on error
				setOtp(Array(6).fill(""));
				inputRefs.current[0]?.focus();
				return;
			}

			toast.success("OTP verified successfully!");

			// Store reset token and redirect to password reset page
			if (data.resetToken) {
				// localStorage.setItem('resetToken', data.resetToken);
				// localStorage.setItem('resetEmail', email);
				router.push(`/user/reset-password?token=${data.resetToken}`);
			} else {
				// If no token, just go to reset password with email
				router.push(`/user/reset-password/${params.email}`);
			}
		} catch (err: any) {
			toast.error(err.message || "Verification failed");
		} finally {
			setVerifying(false);
		}
	};

	// Resend OTP API Call
	const handleResendOTP = async () => {
		if (!canResend || !email) return;

		setLoading(true);

		try {
			const payload = { email };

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
				toast.error(data.error || "Failed to resend OTP");
				return;
			}

			toast.success("New OTP sent to your email!");

			// Reset timer and OTP input
			setCanResend(false);
			setTimer(60);
			setOtp(Array(6).fill(""));
			inputRefs.current[0]?.focus();
		} catch (err: any) {
			toast.error(err.message || "Failed to resend OTP");
		} finally {
			setLoading(false);
		}
	};

	const handleBack = () => {
		router.push("//user/reset-password");
	};

	return (
		<div
			className={`min-h-screen transition-colors duration-300 relative ${themeClasses}`}>
			<Header darkModes={darkMode} toggleDarkModes={""} />
			{/* Animated Background */}
			<div className='absolute inset-0 overflow-hidden pointer-events-none'>
				<div className='absolute top-0 left-0 w-72 h-72 rounded-full blur-3xl opacity-10 bg-primary animate-pulse'></div>
				<div className='absolute bottom-0 right-0 w-96 h-96 rounded-full blur-3xl opacity-10 bg-primary animate-pulse delay-1000'></div>
			</div>

			<div className='relative z-10 px-4 py-8 md:py-16'>
				<div className='flex justify-center items-center py-8'>
					<div
						className={`w-full max-w-lg md:max-w-xl p-6 md:p-8 lg:p-10 rounded-3xl border ${containerBorder} ${containerBg} backdrop-blur-sm transition-all duration-500`}>
						{/* Header with Icon */}
						<div className='text-center mb-8 md:mb-10'>
							<div className='inline-flex items-center justify-center w-20 h-20 mb-6 rounded-2xl bg-primary/10 border border-primary/20'>
								<Lock className='w-10 h-10 text-primary' />
							</div>

							<div className='flex items-center justify-center gap-3 mb-2'>
								<div className='w-1 h-6 rounded-full bg-primary'></div>
								<h1
									className={`text-3xl md:text-4xl font-bold ${darkMode ? "text-primary-100" : "text-gray-900"}`}>
									Verify Your Email
								</h1>
							</div>

							<div className='flex items-center justify-center gap-3 my-4'>
								<Mail className='w-5 h-5 text-primary' />
								<p
									className={`text-base ${secondaryText} font-medium truncate max-w-xs`}>
									{email || "Loading..."}
								</p>
							</div>

							<p className={`text-sm ${textMuted} max-w-md mx-auto`}>
								We&apos;ve sent a 6-digit verification code to your email
								address. Please enter it below to continue.
							</p>
						</div>

						{/* OTP Input Section */}
						<div className='space-y-8'>
							{/* OTP Inputs */}
							<div className='space-y-4'>
								<label
									className={`block text-center text-sm font-semibold uppercase tracking-wider ${accentText}`}>
									Enter Verification Code
								</label>

								<div className='flex justify-center gap-2 md:gap-4'>
									{otp.map((digit, index) => (
										<div key={index} className='relative'>
											<input
												ref={(el) => {
													inputRefs.current[index] = el;
												}}
												type='text'
												inputMode='numeric'
												pattern='[0-9]*'
												maxLength={1}
												value={digit}
												onChange={(e) => handleChange(index, e.target.value)}
												onKeyDown={(e) => handleKeyDown(index, e)}
												onPaste={index === 0 ? handlePaste : undefined}
												disabled={verifying}
												className={`w-12 h-14 md:w-14 md:h-16 text-center text-2xl md:text-3xl font-bold rounded-xl border-2 transition-all duration-300 ${inputBg} ${inputFocus}
                          ${digit ? "border-primary scale-105" : ""}
                          ${verifying ? "animate-pulse" : ""}`}
											/>
											{/* Input label */}
											<span
												className={`absolute -bottom-6 left-1/2 transform -translate-x-1/2 text-xs ${textMuted}`}>
												{index + 1}
											</span>
										</div>
									))}
								</div>

								{/* Instructions */}
								<p className={`text-center text-sm ${textMuted} mt-6`}>
									Click or type to enter each digit
								</p>
							</div>

							{/* Action Buttons */}
							<div className='space-y-4'>
								<button
									onClick={handleSubmit}
									disabled={verifying || otp.join("").length !== 6}
									className={`w-full py-4 px-6 rounded-xl font-bold text-lg transition-all duration-300 transform hover:scale-[1.02] active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-3 ${buttonBg} text-white`}>
									{verifying ? (
										<>
											<div className='animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent'></div>
											Verifying...
										</>
									) : (
										<>
											Verify OTP
											<ArrowRight className='w-5 h-5' />
										</>
									)}
								</button>

								{/* Back Button */}
								<Link
									href='/user/login'
									onClick={handleBack}
									className={`w-full py-3 px-6 rounded-xl font-medium transition-all duration-300 ${secondaryButton} flex items-center justify-center gap-2`}>
									<ChevronLeft className='w-5 h-5' />
									Back to Login
								</Link>
							</div>

							{/* Resend Section */}
							<div
								className={`p-4 md:p-5 rounded-2xl text-center ${resendBg} border transition-all duration-300`}>
								<div className='flex flex-col md:flex-row items-center justify-between gap-4'>
									<div className='flex items-center gap-3'>
										<RefreshCw className='w-5 h-5 text-primary' />
										<div>
											<p
												className={`font-medium ${darkMode ? "text-primary-100" : "text-gray-700"}`}>
												Didn&apos;t receive the code?
											</p>
											<p className={`text-sm ${textMuted}`}>
												Request a new code in {timer}s
											</p>
										</div>
									</div>

									<button
										onClick={handleResendOTP}
										disabled={!canResend || loading}
										className={`px-6 py-3 rounded-lg font-semibold transition-all duration-300 ${
											canResend
												? `${buttonBg} text-white hover:shadow-lg`
												: `${darkMode ? "bg-theme-dark text-white/30" : "bg-gray-100 text-gray-400"} cursor-not-allowed`
										}`}>
										{loading ? (
											<div className='flex items-center gap-2'>
												<div className='animate-spin rounded-full h-4 w-4 border-2 border-current border-t-transparent'></div>
												Sending...
											</div>
										) : (
											"Resend OTP"
										)}
									</button>
								</div>
							</div>
						</div>

						{/* Development Helper */}
						{/* {process.env.NODE_ENV === 'development' && (
              <div className="mt-6 p-4 bg-yellow-100/20 border border-yellow-400/30 rounded-xl">
                <p className="text-sm text-yellow-600 dark:text-yellow-400 text-center">
                  Development Mode: OTP will be logged in console
                </p>
              </div>
            )} */}

						{/* Loading Overlay */}
						{verifying && (
							<div className='fixed inset-0 flex items-center justify-center bg-black/50 backdrop-blur-sm z-50'>
								<div className='animate-spin rounded-full h-20 w-20 border-b-2 border-primary'></div>
							</div>
						)}
					</div>
				</div>
			</div>

			{/* Floating Elements */}
			<div className='fixed bottom-10 right-10 hidden md:block'>
				<div
					className={`p-3 rounded-full ${darkMode ? "bg-theme-card" : "bg-white/80"} backdrop-blur-sm border border-primary/20`}>
					<div className='animate-pulse text-xs font-medium px-2 py-1 rounded-full bg-primary text-white'>
						Secure OTP
					</div>
				</div>
			</div>
			<Footer darkMode={darkMode} />
		</div>
	);
}
