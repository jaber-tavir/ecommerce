"use client";
import "./../../tailwind.css";
import { useState, useEffect } from "react";
import Header from "../components/layout/Header";
import Footer from "../components/layout/Footer";
import { useTheme } from "../hooks/useTheme";
import AvatarImage from "../../../components/AvatarImage";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { getCookie } from "cookies-next";
import Link from "next/link";
import { useIsDark } from "../hooks/useIsDark";

export default function Brands() {
	// const { darkMode, toggleDarkMode, isLoaded } = useTheme();
	const darkMode = useIsDark();
	const [isLoaded, setIsLoaded] = useState(true);
	useEffect(() => {
		const timer = setTimeout(() => {
			setIsLoaded(false);
		}, 500);

		return () => clearTimeout(timer);
	}, []);

	const themeClasses = darkMode
		? "bg-theme-dark text-primary-100"
		: "bg-gray-50 text-gray-900";

	const [loading, setLoading] = useState(true);
	const [branData, setBranData] = useState([]);

	useEffect(() => {
		const controller = new AbortController();

		const fetchData = async () => {
			setLoading(true);
			try {
				const res = await fetch(
					`${process.env.NEXT_PUBLIC_API_URL}/common/fetch-all-brand`,
					{
						method: "GET",
						headers: {
							"Content-Type": "application/json",
							Authorization: `Bearer ${getCookie("token")}`,
						},
						signal: controller.signal,
					},
				);

				if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);

				const json = await res.json();
				setBranData(json?.data?.brands ?? []);
			} catch (err) {
				if (err.name !== "AbortError")
					console.error("Failed to fetch brands:", err);
			} finally {
				setLoading(false);
			}
		};

		fetchData();
		return () => controller.abort();
	}, []);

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
			className={`min-h-screen transition-colors duration-300 ${themeClasses}`}>
			<Header darkMode={darkMode} toggleDarkMode={""} />

			<section className='px-4 md:px-6 mt-8 md:mt-12 max-w-7xl mx-auto'>
				{/* Header row */}
				<div className='flex items-center gap-3 mb-6'>
					<span className='w-1 h-7 bg-primary rounded-full inline-block' />
					<h2
						className={`text-2xl font-bold tracking-tight ${darkMode ? "text-primary-100" : "text-gray-900"}`}>
						All Brands
					</h2>
				</div>

				<div className='grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4'>
					{loading
						? Array(12)
								.fill(0)
								.map((_, idx) => (
									<div
										key={idx}
										className={`rounded-2xl overflow-hidden border ${darkMode ? "border-primary/15 bg-theme-card" : "border-gray-100 bg-white shadow-sm"}`}>
										<Skeleton height={160} />
										<div className='p-3'>
											<Skeleton width='70%' height={14} className='mb-1' />
											<Skeleton width='50%' height={11} />
										</div>
									</div>
								))
						: branData.map((brand, index) => (
								<Link key={index} href={`/product-brand/${brand.slug}`}>
									<div
										className={`group rounded-2xl overflow-hidden border transition-all duration-200 hover:border-primary/50 hover:-translate-y-1 hover:shadow-xl ${
											darkMode
												? "border-primary/15 bg-theme-card hover:shadow-primary/15"
												: "border-gray-100 bg-white shadow-sm hover:shadow-gray-300/60"
										}`}>
										{/* Full-fill image */}
										<div className='relative w-full aspect-square overflow-hidden'>
											<AvatarImage
												src={
													brand.logo
														? `${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${brand.logo}`
														: "/assets/img/placeholder.jpg"
												}
												fallbackSrc='/assets/img/placeholder.jpg'
												alt={brand.name}
												className='w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-105'
											/>
											{/* Gradient overlay at bottom */}
											<div className='absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/60 to-transparent' />
											{/* Brand name on image */}
											<div className='absolute inset-x-0 bottom-0 px-3 py-2.5'>
												<p
													className='text-[13px] font-semibold text-white truncate leading-tight drop-shadow-sm'
													style={{ fontFamily: "Instrument Serif" }}>
													{brand.name}
												</p>
												{brand.content && (
													<p className='text-[10px] text-white/65 truncate mt-0.5 leading-tight'>
														{brand.content}
													</p>
												)}
											</div>
											{/* Primary accent top-left dot */}
											<div
												className={`absolute top-2 left-2 w-2 h-2 rounded-full bg-primary opacity-0 group-hover:opacity-100 transition-opacity duration-200`}
											/>
										</div>
									</div>
								</Link>
							))}
				</div>
			</section>

			<Footer darkMode={darkMode} />
		</div>
	);
}
