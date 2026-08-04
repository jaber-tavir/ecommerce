"use client";
import "./../../tailwind.css";
import { useState, useEffect } from "react";
import Header from "../components/layout/Header";
import Footer from "../components/layout/Footer";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { getCookie } from "cookies-next";
import ProductCard from "../components/ui/ProductCard";
import { ChevronDown, PackageSearch } from "lucide-react";
import { useIsDark } from "../hooks/useIsDark";

export default function FeaturedCollection() {
	const darkMode = useIsDark();
	const [isLoaded, setIsLoaded] = useState(true);
	useEffect(() => {
		const timer = setTimeout(() => setIsLoaded(false), 500);
		return () => clearTimeout(timer);
	}, []);

	const themeClasses = darkMode
		? "bg-theme-dark text-primary-100"
		: "bg-gray-50 text-gray-900";

	const [loading, setLoading] = useState(true);
	const [metaData, setMetaData] = useState<any>({});
	const [visibleCount, setVisibleCount] = useState(8);
	const productsPerPage = 8;

	useEffect(() => {
		const controller = new AbortController();
		const fetchData = async () => {
			setLoading(true);
			try {
				const res = await fetch(
					`${process.env.NEXT_PUBLIC_API_URL}/common/fetch-featured-collection`,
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
				setMetaData(json ?? []);
			} catch {
				// console.error("Failed to fetch FeaturedCollection:", err);
			} finally {
				setLoading(false);
			}
		};
		fetchData();
		return () => controller.abort();
	}, []);

	const handleLoadMore = () =>
		setVisibleCount((prev) => prev + productsPerPage);
	const visibleProducts = metaData?.data?.slice(0, visibleCount) || [];
	const hasMoreProducts = metaData?.data?.length > visibleCount;

	const skeletonBaseColor = darkMode ? "#2C1020" : "#e5e7eb";
	const skeletonHighlightColor = darkMode ? "#3d1628" : "#f3f4f6";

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
			<Header darkModes={darkMode} toggleDarkModes={() => {}} />

			<div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-14'>
				{/* Page Header */}
				<div className='mb-8'>
					<div className='flex items-center gap-2.5 mb-2'>
						<span className='w-1 h-7 rounded-full bg-primary inline-block' />
						<span
							className={`text-sm font-semibold uppercase tracking-widest ${darkMode ? "text-primary-300" : "text-primary"}`}>
							Featured Collection
						</span>
					</div>
					<h1
						className={`text-2xl md:text-3xl font-bold ${darkMode ? "text-primary-100" : "text-gray-900"}`}>
						{loading ? (
							<Skeleton
								width={220}
								baseColor={skeletonBaseColor}
								highlightColor={skeletonHighlightColor}
							/>
						) : (
							metaData?.title || "Featured Collection"
						)}
					</h1>
				</div>

				{/* Products Grid */}
				{loading ? (
					<div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6'>
						{Array.from({ length: 8 }).map((_, index) => (
							<div
								key={index}
								className={`rounded-2xl border overflow-hidden ${darkMode ? "border-primary/15 bg-theme-card" : "border-gray-100 bg-white shadow-sm"}`}>
								<Skeleton
									height={200}
									baseColor={skeletonBaseColor}
									highlightColor={skeletonHighlightColor}
								/>
								<div className='p-3 space-y-2'>
									<Skeleton
										height={16}
										width='80%'
										baseColor={skeletonBaseColor}
										highlightColor={skeletonHighlightColor}
									/>
									<Skeleton
										height={14}
										width='55%'
										baseColor={skeletonBaseColor}
										highlightColor={skeletonHighlightColor}
									/>
									<div className='flex justify-between items-center pt-1'>
										<Skeleton
											height={12}
											width='30%'
											baseColor={skeletonBaseColor}
											highlightColor={skeletonHighlightColor}
										/>
										<Skeleton
											height={28}
											width={28}
											circle
											baseColor={skeletonBaseColor}
											highlightColor={skeletonHighlightColor}
										/>
									</div>
								</div>
							</div>
						))}
					</div>
				) : visibleProducts.length > 0 ? (
					<>
						<div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6'>
							{visibleProducts.map((product: any, idx: number) => (
								<ProductCard
									key={product.id}
									product={product}
									darkMode={darkMode}
									idx={idx}
								/>
							))}
						</div>
						{hasMoreProducts && (
							<div className='text-center mt-10'>
								<button
									onClick={handleLoadMore}
									className='bg-primary text-white font-semibold px-6 py-2.5 rounded-full hover:bg-primary-dark transition-colors duration-300 flex items-center gap-2 mx-auto'>
									<ChevronDown size={20} />
									Load More
								</button>
							</div>
						)}
					</>
				) : (
					<div className='text-center py-20'>
						<PackageSearch size={60} className='mx-auto text-gray-400' />
						<h2 className='mt-4 text-xl font-semibold text-gray-600'>
							No Products Found
						</h2>
						<p className='mt-2 text-gray-500'>Please check back later.</p>
					</div>
				)}
			</div>
			<Footer darkMode={darkMode} />
		</div>
	);
}
