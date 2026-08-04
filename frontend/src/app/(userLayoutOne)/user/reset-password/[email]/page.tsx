"use client";
import React, { useState, useEffect } from "react";
import {
	Eye,
	EyeOff,
	CheckCircle,
	Lock,
	ChevronLeft,
	Shield,
	Key,
	AlertCircle,
} from "lucide-react";
import { toast } from "react-hot-toast";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useIsDark } from "../../../hooks/useIsDark";

import Header from "@/app/(userLayoutOne)/components/layout/Header";
import Footer from "@/app/(userLayoutOne)/components/layout/Footer";

export default function ResetPasswordPage() {
	const darkMode = useIsDark();
	const router = useRouter();
	const params = useParams();
	const emailFromParams = atob(decodeURIComponent(params?.email as string));
	const [loading, setLoading] = useState(false);
	const [email, setEmail] = useState("");
	const resetToken = "";
	const [password, setPassword] = useState("");
	const [confirmPassword, setConfirmPassword] = useState("");
	const [showPassword, setShowPassword] = useState(false);
	const [showConfirmPassword, setShowConfirmPassword] = useState(false);
	const [passwordStrength, setPasswordStrength] = useState(0);
	const [passwordCriteria, setPasswordCriteria] = useState({
		length: false,
		uppercase: false,
		lowercase: false,
		number: false,
		special: false,
	});

	// Theme-based styles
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
	const backButton = darkMode
		? "bg-theme-dark border border-primary/20 hover:border-primary/40 text-primary-300"
		: "bg-gray-100 border border-gray-300 hover:bg-gray-200 text-gray-700";
	const secondaryText = darkMode ? "text-primary-300" : "text-primary";
	const accentText = darkMode ? "text-primary-100" : "text-primary";
	const textMuted = darkMode ? "text-white/50" : "text-gray-500";

	// Get token and email from URL params
	useEffect(() => {
		if (emailFromParams) {
			setEmail(emailFromParams);
		} else {
			toast.error("Invalid or expired reset link");
			router.push("/forgot-password");
		}
	}, [router]);

	// Check password strength and criteria
	useEffect(() => {
		const checks = {
			length: password.length >= 8,
			uppercase: /[A-Z]/.test(password),
			lowercase: /[a-z]/.test(password),
			number: /[0-9]/.test(password),
			special: /[!@#$%^&*(),.?":{}|<>]/.test(password),
		};

		setPasswordCriteria(checks);

		// Calculate strength (0-100)
		const trueCount = Object.values(checks).filter(Boolean).length;
		const strength = (trueCount / 5) * 100;
		setPasswordStrength(strength);
	}, [password]);

	// Handle password input change
	const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const value = e.target.value;
		setPassword(value);
	};

	// Handle confirm password change
	const handleConfirmPasswordChange = (
		e: React.ChangeEvent<HTMLInputElement>,
	) => {
		setConfirmPassword(e.target.value);
	};

	// Toggle password visibility
	const togglePasswordVisibility = () => {
		setShowPassword(!showPassword);
	};

	// Toggle confirm password visibility
	const toggleConfirmPasswordVisibility = () => {
		setShowConfirmPassword(!showConfirmPassword);
	};

	// Get password strength color
	const getStrengthColor = () => {
		if (passwordStrength < 20) return "bg-red-500";
		if (passwordStrength < 40) return "bg-orange-500";
		if (passwordStrength < 60) return "bg-yellow-500";
		if (passwordStrength < 80) return "bg-blue-500";
		return "bg-green-500";
	};

	// Get password strength text
	const getStrengthText = () => {
		if (passwordStrength < 20) return "Very Weak";
		if (passwordStrength < 40) return "Weak";
		if (passwordStrength < 60) return "Fair";
		if (passwordStrength < 80) return "Good";
		return "Strong";
	};

	// Validate form
	const validateForm = () => {
		if (!password.trim()) {
			toast.error("Please enter a password");
			return false;
		}

		if (password.length < 8) {
			toast.error("Password must be at least 8 characters long");
			return false;
		}

		if (passwordStrength < 40) {
			toast.error("Please choose a stronger password");
			return false;
		}

		if (password !== confirmPassword) {
			toast.error("Passwords do not match");
			return false;
		}

		if (!email && !resetToken) {
			toast.error("Invalid reset session");
			return false;
		}

		return true;
	};

	// Handle form submission
	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();

		if (!validateForm()) return;

		setLoading(true);

		try {
			const payload = {
				email,
				password,
				password_confirmation: confirmPassword,
			};

			// Remove token from payload if not available

			const res = await fetch(
				`${process.env.NEXT_PUBLIC_API_URL}/common/reset-password`,
				{
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify(payload),
				},
			);

			const data = await res.json();

			if (!res.ok) {
				toast.error(data.error || "Failed to reset password");
				return;
			}

			toast.success("Password reset successfully!");

			// Clear stored reset data
			// localStorage.removeItem('resetEmail');
			// localStorage.removeItem('resetToken');

			// Show success message and redirect
			setTimeout(() => {
				router.push("/user/login");
			}, 2000);
		} catch (err: any) {
			toast.error(err.message || "Failed to reset password");
		} finally {
			setLoading(false);
		}
	};

	// Password criteria items
	const criteriaItems = [
		{
			key: "length",
			text: "At least 8 characters",
			met: passwordCriteria.length,
		},
		{
			key: "uppercase",
			text: "At least one uppercase letter",
			met: passwordCriteria.uppercase,
		},
		{
			key: "lowercase",
			text: "At least one lowercase letter",
			met: passwordCriteria.lowercase,
		},
		{
			key: "number",
			text: "At least one number",
			met: passwordCriteria.number,
		},
		{
			key: "special",
			text: "At least one special character",
			met: passwordCriteria.special,
		},
	];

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
						className={`w-full max-w-md md:max-w-lg p-6 md:p-8 lg:p-10 rounded-3xl border ${containerBorder} ${containerBg} backdrop-blur-sm transition-all duration-500`}>
						{/* Header */}
						<div className='text-center mb-8 md:mb-10'>
							<div className='inline-flex items-center justify-center w-20 h-20 mb-6 rounded-2xl bg-primary/10 border border-primary/20'>
								<Key className='w-10 h-10 text-primary' />
							</div>

							<div className='flex items-center justify-center gap-3 mb-2'>
								<div className='w-1 h-6 rounded-full bg-primary'></div>
								<h1
									className={`text-3xl md:text-4xl font-bold ${darkMode ? "text-primary-100" : "text-gray-900"}`}>
									Reset Password
								</h1>
							</div>

							<div className='flex items-center justify-center gap-3 my-4'>
								<Shield className='w-5 h-5 text-primary' />
								<p
									className={`text-base ${secondaryText} font-medium truncate max-w-xs`}>
									{email || "Secure Password Reset"}
								</p>
							</div>

							<p className={`text-sm ${textMuted} max-w-md mx-auto`}>
								Create a new password for your account. Make sure it&apos;s
								strong and unique.
							</p>
						</div>

						{/* Form */}
						<form onSubmit={handleSubmit} className='space-y-6'>
							{/* Password Input */}
							<div className='space-y-3'>
								<label
									className={`flex items-center gap-2 font-medium text-sm ${accentText}`}>
									<Lock className='w-4 h-4' />
									New Password
								</label>
								<div className='relative'>
									<input
										type={showPassword ? "text" : "password"}
										value={password}
										onChange={handlePasswordChange}
										className={`w-full ${inputBg} ${inputFocus} p-3 md:p-4 pr-12 rounded-xl transition-all duration-300 focus:outline-none focus:ring-2`}
										placeholder='Enter your new password'
										disabled={loading}
									/>
									<button
										type='button'
										onClick={togglePasswordVisibility}
										className={`absolute right-3 top-1/2 transform -translate-y-1/2 ${textMuted} hover:text-primary transition-colors`}>
										{showPassword ? (
											<EyeOff className='w-5 h-5' />
										) : (
											<Eye className='w-5 h-5' />
										)}
									</button>
								</div>

								{/* Password Strength Indicator */}
								{password && (
									<div className='space-y-3 mt-4 p-4 rounded-xl bg-gradient-to-r from-gray-800/20 to-gray-900/20 dark:from-gray-800/10 dark:to-gray-900/10'>
										<div className='flex justify-between items-center'>
											<span
												className={`text-sm ${darkMode ? "text-gray-300" : "text-gray-600"}`}>
												Password Strength
											</span>
											<span
												className={`text-sm font-medium ${getStrengthColor().replace("bg-", "text-")}`}>
												{getStrengthText()}
											</span>
										</div>
										<div className='h-2 bg-gray-700/30 dark:bg-gray-600/30 rounded-full overflow-hidden'>
											<div
												className={`h-full ${getStrengthColor()} transition-all duration-500`}
												style={{ width: `${passwordStrength}%` }}></div>
										</div>
									</div>
								)}
							</div>

							{/* Confirm Password Input */}
							<div className='space-y-3'>
								<label
									className={`flex items-center gap-2 font-medium text-sm ${accentText}`}>
									<Lock className='w-4 h-4' />
									Confirm Password
								</label>
								<div className='relative'>
									<input
										type={showConfirmPassword ? "text" : "password"}
										value={confirmPassword}
										onChange={handleConfirmPasswordChange}
										className={`w-full ${inputBg} ${inputFocus} p-3 md:p-4 pr-12 rounded-xl transition-all duration-300 focus:outline-none focus:ring-2`}
										placeholder='Confirm your new password'
										disabled={loading}
									/>
									<button
										type='button'
										onClick={toggleConfirmPasswordVisibility}
										className={`absolute right-3 top-1/2 transform -translate-y-1/2 ${textMuted} hover:text-primary transition-colors`}>
										{showConfirmPassword ? (
											<EyeOff className='w-5 h-5' />
										) : (
											<Eye className='w-5 h-5' />
										)}
									</button>
								</div>

								{/* Password Match Indicator */}
								{password && confirmPassword && (
									<div
										className={`flex items-center gap-2 mt-2 text-sm ${
											password === confirmPassword
												? "text-green-500"
												: "text-red-500"
										}`}>
										{password === confirmPassword ? (
											<CheckCircle className='w-4 h-4' />
										) : (
											<AlertCircle className='w-4 h-4' />
										)}
										<span>
											{password === confirmPassword
												? "Passwords match"
												: "Passwords do not match"}
										</span>
									</div>
								)}
							</div>

							{/* Password Requirements */}
							<div className='space-y-3'>
								<h4 className={`font-medium text-sm ${accentText}`}>
									Password Requirements:
								</h4>
								<div className='space-y-2'>
									{criteriaItems.map((item) => (
										<div key={item.key} className='flex items-center gap-3'>
											<div
												className={`w-5 h-5 rounded-full flex items-center justify-center ${
													item.met
														? "bg-green-500 text-white"
														: darkMode
															? "bg-theme-dark border border-primary/20 text-white/30"
															: "bg-gray-200 text-gray-400"
												}`}>
												{item.met ? (
													<CheckCircle className='w-3 h-3' />
												) : (
													<div className='w-1.5 h-1.5 rounded-full bg-current'></div>
												)}
											</div>
											<span
												className={`text-sm ${item.met ? "text-green-500" : textMuted}`}>
												{item.text}
											</span>
										</div>
									))}
								</div>
							</div>

							{/* Submit Button */}
							<button
								type='submit'
								disabled={loading}
								className={`w-full ${buttonBg} text-white p-3 md:p-4 rounded-xl font-bold text-lg transition-all duration-300 transform hover:scale-[1.02] active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-3`}>
								{loading ? (
									<>
										<div className='animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent'></div>
										Resetting Password...
									</>
								) : (
									<>
										<Key className='w-5 h-5' />
										Reset Password
									</>
								)}
							</button>

							{/* Back to Login */}
							<Link
								href='/user/login'
								className={`w-full ${backButton} p-3 rounded-xl font-medium transition-all duration-300 flex items-center justify-center gap-2`}>
								<ChevronLeft className='w-5 h-5' />
								Back to Login
							</Link>
						</form>
					</div>
				</div>
			</div>
			<Footer darkMode={darkMode} />
		</div>
	);
}
