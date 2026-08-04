"use client";

import { useState } from "react";
import { Mail, Phone, MapPin, Clock, ArrowRight, Send } from "lucide-react";
import "./../../tailwind.css";
import Header from "../components/layout/Header";
import { useTheme } from "../hooks/useTheme";
import Footer from "../components/layout/Footer";

export default function Home() {
	const [formData, setFormData] = useState({
		firstName: "",
		lastName: "",
		email: "",
		phone: "",
		message: "",
	});

	const handleChange = (
		e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
	) => {
		setFormData({ ...formData, [e.target.name]: e.target.value });
	};

	const handleSubmit = () => {
		console.log("Form submitted:", formData);
		alert("Message sent successfully!");
	};

	const { darkMode, toggleDarkMode, isLoaded } = useTheme();

	const themeClasses = darkMode
		? "bg-theme-dark text-primary-100"
		: "bg-gray-50 text-gray-900";
	const textColor = darkMode ? "text-primary-100" : "text-gray-900";
	const textMuted = darkMode ? "text-white/50" : "text-gray-500";
	const cardClasses = darkMode
		? "bg-theme-card border-primary/15"
		: "bg-white border-gray-100 shadow-sm";
	const inputClasses = darkMode
		? "bg-theme-dark border-primary/20 text-primary-100 placeholder-white/25 focus:border-primary/50 focus:ring-primary/20"
		: "bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-400 focus:border-primary/40 focus:ring-primary/10";

	const contactInfo = [
		{
			icon: Mail,
			title: "Email",
			details: ["info@metaxmart.com", "support@metaxmart.com"],
			color: "text-blue-400",
			iconBg: darkMode ? "bg-blue-500/15" : "bg-blue-50",
		},
		{
			icon: Phone,
			title: "Phone",
			details: ["+1 (555) 123-4567", "+1 (555) 987-6543"],
			color: "text-green-400",
			iconBg: darkMode ? "bg-green-500/15" : "bg-green-50",
		},
		{
			icon: MapPin,
			title: "Address",
			details: ["123 Commerce Street", "London E1 6AN, UK"],
			color: "text-red-400",
			iconBg: darkMode ? "bg-red-500/15" : "bg-red-50",
		},
		{
			icon: Clock,
			title: "Business Hours",
			details: ["Mon–Fri: 9:00 AM – 6:00 PM", "Sat: 10:00 AM – 4:00 PM"],
			color: "text-yellow-400",
			iconBg: darkMode ? "bg-yellow-500/15" : "bg-yellow-50",
		},
	];

	if (!isLoaded) {
		return (
			<div
				className={`min-h-screen flex items-center justify-center ${darkMode ? "bg-theme-dark" : "bg-gray-50"}`}>
				<div className='animate-spin rounded-full h-12 w-12 border-b-2 border-primary'></div>
			</div>
		);
	}

	return (
		<div
			className={`min-h-screen transition-colors duration-300 ${themeClasses}`}>
			<Header darkMode={darkMode} toggleDarkMode={toggleDarkMode} />

			<div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-16 space-y-12 md:space-y-16'>
				{/* ── Page Header ── */}
				<div className='space-y-1'>
					<div className='flex items-center gap-2.5 mb-3'>
						<span className='w-1 h-7 rounded-full bg-primary inline-block' />
						<span
							className={`text-sm font-semibold uppercase tracking-widest ${darkMode ? "text-primary-300" : "text-primary"}`}>
							Get in Touch
						</span>
					</div>
					<h1 className={`text-3xl md:text-4xl font-bold ${textColor}`}>
						Contact Us
					</h1>
					<p className={`text-base md:text-lg ${textMuted} max-w-xl pt-1`}>
						Have a question, complaint, or just need help choosing the right
						product? We&apos;re here for you.
					</p>
				</div>

				{/* ── Contact Info Cards ── */}
				<div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4'>
					{contactInfo.map((info, index) => {
						const IconComponent = info.icon;
						return (
							<div
								key={index}
								className={`group relative rounded-2xl border p-5 overflow-hidden transition-all duration-300 hover:border-primary/50 hover:-translate-y-1 ${cardClasses} ${darkMode ? "hover:shadow-lg hover:shadow-primary/10" : "hover:shadow-lg"}`}>
								{/* Accent line top */}
								<div
									className={`absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-primary/60 via-primary to-primary/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300`}
								/>
								{/* Icon + Title row */}
								<div className='flex items-center gap-3 mb-4'>
									<div
										className={`w-11 h-11 rounded-2xl flex items-center justify-center flex-shrink-0 transition-transform duration-300 group-hover:scale-110 ${info.iconBg}`}>
										<IconComponent className={`w-5 h-5 ${info.color}`} />
									</div>
									<p
										className={`text-sm font-bold ${darkMode ? "text-primary-100" : "text-gray-900"}`}>
										{info.title}
									</p>
								</div>
								{/* Divider */}
								<div
									className={`w-full h-px mb-3 ${darkMode ? "bg-primary/10" : "bg-gray-100"}`}
								/>
								{/* Details */}
								<div className='space-y-1'>
									{info.details.map((detail, idx) => (
										<p
											key={idx}
											className={`text-sm leading-relaxed ${darkMode ? "text-white/60" : "text-gray-500"}`}>
											{detail}
										</p>
									))}
								</div>
							</div>
						);
					})}
				</div>

				{/* ── Form + Image ── */}
				<div className='grid grid-cols-1 lg:grid-cols-5 gap-8 lg:gap-12 items-stretch'>
					{/* Form */}
					<div
						className={`col-span-3 rounded-2xl border p-6 md:p-8 ${cardClasses}`}>
						<h2 className={`text-xl font-bold mb-1 ${textColor}`}>
							Send us a Message
						</h2>
						<p className={`text-sm mb-7 ${textMuted}`}>
							Fill in the form and our team will get back to you within 24
							hours.
						</p>

						<div className='space-y-5'>
							{/* Name */}
							<div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
								{[
									{
										label: "First Name",
										name: "firstName",
										type: "text",
										placeholder: "John",
									},
									{
										label: "Last Name",
										name: "lastName",
										type: "text",
										placeholder: "Doe",
									},
								].map((field) => (
									<div key={field.name}>
										<label
											className={`block text-xs font-semibold uppercase tracking-wide mb-1.5 ${darkMode ? "text-primary-300" : "text-primary"}`}>
											{field.label}
										</label>
										<input
											type={field.type}
											name={field.name}
											value={formData[field.name as keyof typeof formData]}
											onChange={handleChange}
											placeholder={field.placeholder}
											className={`w-full px-4 py-2.5 rounded-xl border text-sm transition-all outline-none focus:ring-2 ${inputClasses}`}
										/>
									</div>
								))}
							</div>

							{/* Email + Phone */}
							<div className='grid grid-cols-1 gap-4'>
								{[
									{
										label: "Email *",
										name: "email",
										type: "email",
										placeholder: "john@example.com",
									},
									{
										label: "Phone *",
										name: "phone",
										type: "tel",
										placeholder: "+1 (555) 123-4567",
									},
								].map((field) => (
									<div key={field.name}>
										<label
											className={`block text-xs font-semibold uppercase tracking-wide mb-1.5 ${darkMode ? "text-primary-300" : "text-primary"}`}>
											{field.label}
										</label>
										<input
											type={field.type}
											name={field.name}
											value={formData[field.name as keyof typeof formData]}
											onChange={handleChange}
											required
											placeholder={field.placeholder}
											className={`w-full px-4 py-2.5 rounded-xl border text-sm transition-all outline-none focus:ring-2 ${inputClasses}`}
										/>
									</div>
								))}
							</div>

							{/* Message */}
							<div>
								<label
									className={`block text-xs font-semibold uppercase tracking-wide mb-1.5 ${darkMode ? "text-primary-300" : "text-primary"}`}>
									Message
								</label>
								<textarea
									name='message'
									value={formData.message}
									onChange={handleChange}
									rows={6}
									placeholder='How can we help you?'
									className={`w-full px-4 py-2.5 rounded-xl border text-sm transition-all outline-none focus:ring-2 resize-none ${inputClasses}`}
								/>
							</div>

							{/* Submit */}
							<div className='flex justify-end'>
								<button
									onClick={handleSubmit}
									className='group inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold hover:opacity-90 transition-all duration-200 shadow-lg shadow-primary/20'>
									Send Message
									<Send className='w-4 h-4 transition-transform group-hover:translate-x-0.5' />
								</button>
							</div>
						</div>
					</div>

					{/* Image */}
					<div
						className='col-span-2 rounded-2xl overflow-hidden border min-h-[400px]'
						style={{ borderColor: darkMode ? "rgba(92,6,50,0.2)" : "#e5e7eb" }}>
						<img
							src='/images/contactus.png'
							alt='Customer service representative'
							className='w-full h-full object-cover'
						/>
					</div>
				</div>
			</div>

			{/* ── Map ── */}
			<div className='w-full h-72 md:h-96 lg:h-[480px] relative overflow-hidden'>
				<iframe
					src='https://maps.google.com/maps?q=123+Commerce+Street,+London+E1+6AN,+UK&t=&z=15&ie=UTF8&iwloc=&output=embed'
					width='100%'
					height='100%'
					style={{
						border: 0,
						filter: darkMode
							? "invert(90%) hue-rotate(180deg) brightness(0.85) contrast(0.9)"
							: "none",
					}}
					allowFullScreen
					loading='lazy'
					referrerPolicy='no-referrer-when-downgrade'
					title='Meta X Mart Location'
				/>
			</div>

			<Footer darkMode={darkMode} />
		</div>
	);
}
