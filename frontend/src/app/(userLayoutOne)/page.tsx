// pages/index.js
"use client";
import {
	ArrowLeft,
	ArrowRight,
	Zap,
	ChevronLeft,
	ChevronRight,
	ShoppingBag,
	Tag,
} from "lucide-react";
import "./../tailwind.css";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/navigation";
import { Navigation, Autoplay, Pagination } from "swiper/modules";
import { useState, useEffect, useRef } from "react";
import Header from "./components/layout/Header";
import Footer from "./components/layout/Footer";
import ProductCard from "./components/ui/ProductCard";
import Category from "./components/ui/Category";
import Brand from "./components/ui/Brand";
// import { useTheme } from "./hooks/useTheme";
import { getCookie } from "cookies-next";
import AvatarImage from "../../components/AvatarImage";
import Link from "next/link";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { useIsDark } from "./hooks/useIsDark";

export default function Home() {
	// const { darkMode, toggleDarkMode, isLoaded } = useTheme();
	const [pageData, setPageData] = useState<any>();
	const [loading, setLoading] = useState(true);
	const [currentProductPage, setCurrentProductPage] = useState(1);
	const [productLoading, setProductLoading] = useState(false);

	// Separate refs for each carousel
	const swiper1Ref = useRef(null);
	const swiper2Ref = useRef(null);
	const prevRef1 = useRef(null);
	const nextRef1 = useRef(null);
	const prevRef2 = useRef(null);
	const nextRef2 = useRef(null);

	const darkMode = useIsDark();
	const demoBanners = [
		// "/assets/img/bg.jpg",
		// "/assets/img/app.png",
		// "/assets/img/refund-sticker.jpg",
		// "/assets/img/custom-alert-large.png",
	];
	
	const bannerImages = pageData?.settings?.home_banners?.length
		? pageData.settings.home_banners.map(
				(banner) => `${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${banner}`,
			)
		: demoBanners;

	
	const brandHighlightImage = pageData?.settings?.home_section_3_image?.[0];

	useEffect(() => {
		const controller = new AbortController();

		const cacheKey = "home_data_cache_v1";
		const expiryKey = "home_data_cache_expiry_v1";

		const cached = localStorage.getItem(cacheKey);
		const expiry = localStorage.getItem(expiryKey);

		const now = Date.now();

		// ✔ Load from cache if available and not expired (1 hour)
		if (cached && expiry && now < Number(expiry)) {
			const parsed = JSON.parse(cached);
			setPageData(parsed);
			// setFlashDeal(parsed?.data?.flashDeal?.[0]?.flashDeals || []);
			setLoading(false);
			return;
		}

		const fetchData = async () => {
			setLoading(true);

			try {
				const res = await fetch(
					`${process.env.NEXT_PUBLIC_API_URL}/common/fetch-home-data`,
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

				// Update UI
				setPageData(json);

				// ✔ Cache data for 1 hour
				const expiresIn = 3600 * 1000; // 1 hour
				localStorage.setItem(cacheKey, JSON.stringify(json));
				localStorage.setItem(expiryKey, String(now + expiresIn));
			} catch (err) {
				if (err.name !== "AbortError") {
					// eslint-disable-next-line no-console
				console.error("Failed to fetch home data:", err);
				}
			} finally {
				setLoading(false);
			}
		};

		fetchData();

		return () => controller.abort();
	}, []);

	useEffect(() => {
		if (currentProductPage === 1) return;
		const controller = new AbortController();
		const fetchProducts = async () => {
			setProductLoading(true);
			try {
				const res = await fetch(
					`${process.env.NEXT_PUBLIC_API_URL}/common/fetch-home-data?page=${currentProductPage}`,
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
				setPageData((prev: any) => ({
					...prev,
					common_products: json.common_products,
					common_products_total: json.common_products_total,
					page: json.page,
					per_page: json.per_page,
				}));
			} catch (err) {
				if (err.name !== "AbortError") {
					// eslint-disable-next-line no-console
					console.error("Failed to fetch products page:", err);
				}
			} finally {
				setProductLoading(false);
			}
		};
		fetchProducts();
		return () => controller.abort();
	}, [currentProductPage]);

	// Theme classes
	const themeClasses = darkMode
		? "bg-theme-dark text-text-on-primary"
		: "bg-background text-text-primary";

	const skeletonBaseColor = darkMode ? "#1e2d32" : "#f3f4f6";
	const skeletonHighlightColor = darkMode ? "#2a3d45" : "#e5e7eb";

	// Skeleton Components
	const BannerSkeleton = () => (
		<div className='px-4 md:px-6 mt-6 md:mt-12'>
			<div className='mx-auto max-w-7xl'>
				<Skeleton
					height={280}
					baseColor={skeletonBaseColor}
					highlightColor={skeletonHighlightColor}
					className='rounded-xl'
				/>
			</div>
		</div>
	);

	const FeaturesSkeleton = () => (
		<div className='px-4 md:px-6 mt-8 md:mt-12'>
			<div className='mx-auto max-w-7xl'>
				<div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-12 text-center border-b pb-6 md:pb-8 border-gray-200'>
					{[1, 2, 3, 4].map((item) => (
						<div key={item} className='flex items-center gap-3 md:gap-4'>
							<Skeleton
								circle
								width={40}
								height={40}
								baseColor={skeletonBaseColor}
								highlightColor={skeletonHighlightColor}
							/>
							<div className='text-left'>
								<Skeleton
									width={100}
									height={20}
									baseColor={skeletonBaseColor}
									highlightColor={skeletonHighlightColor}
									className='mb-2'
								/>
								<Skeleton
									width={80}
									height={16}
									baseColor={skeletonBaseColor}
									highlightColor={skeletonHighlightColor}
								/>
							</div>
						</div>
					))}
				</div>
			</div>
		</div>
	);

	const ProductSliderSkeleton = ({ title: _title = "Section Title" }) => (
		<div className='px-4 md:px-6 mt-8 md:mt-14'>
			<div
				className={`mx-auto max-w-7xl border rounded-md ${darkMode ? "border-primary/30 bg-theme-dark" : "border-border bg-surface"}`}>
				<div className='p-4 md:p-10'>
					<div className='max-w-7xl mx-auto'>
						<div className='flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4'>
							<Skeleton
								width={200}
								height={28}
								baseColor={skeletonBaseColor}
								highlightColor={skeletonHighlightColor}
							/>
							<Skeleton
								width={80}
								height={20}
								baseColor={skeletonBaseColor}
								highlightColor={skeletonHighlightColor}
							/>
						</div>

						<div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6'>
							{[1, 2, 3, 4].map((item) => (
								<div
									key={item}
								className={`p-4 rounded-lg ${darkMode ? "bg-theme-card" : "bg-surface-alt"}`}>
									<Skeleton
										height={180}
										baseColor={skeletonBaseColor}
										highlightColor={skeletonHighlightColor}
										className='rounded-lg mb-4'
									/>
									<Skeleton
										width='60%'
										height={20}
										baseColor={skeletonBaseColor}
										highlightColor={skeletonHighlightColor}
										className='mb-2'
									/>
									<Skeleton
										width='40%'
										height={18}
										baseColor={skeletonBaseColor}
										highlightColor={skeletonHighlightColor}
									/>
								</div>
							))}
						</div>

						<div className='flex items-center justify-end mt-6 relative z-10 p-2 rounded-md'>
							<div className='flex gap-2 items-center'>
								<Skeleton
									circle
									width={40}
									height={40}
									baseColor={skeletonBaseColor}
									highlightColor={skeletonHighlightColor}
								/>
								<Skeleton
									circle
									width={40}
									height={40}
									baseColor={skeletonBaseColor}
									highlightColor={skeletonHighlightColor}
								/>
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
	);

	const BrandHighlightSkeleton = () => (
		<>
			<div className='px-4 md:px-6 mt-8 md:mt-14'>
				<div className='mx-auto max-w-7xl p-4 md:p-10 md:pb-4'>
					<Skeleton
						width={300}
						height={28}
						baseColor={skeletonBaseColor}
						highlightColor={skeletonHighlightColor}
					/>
				</div>
			</div>
			<Skeleton
				height={400}
				baseColor={skeletonBaseColor}
				highlightColor={skeletonHighlightColor}
				className='w-full max-w-7xl mx-auto px-4'
			/>
		</>
	);

	const BrandsSkeleton = () => (
		<div className='px-4 md:px-6 mt-8 md:mt-14'>
			<div className='mx-auto max-w-7xl'>
				<div className='flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4'>
					<Skeleton
						width={120}
						height={28}
						baseColor={skeletonBaseColor}
						highlightColor={skeletonHighlightColor}
					/>
					<Skeleton
						width={80}
						height={20}
						baseColor={skeletonBaseColor}
						highlightColor={skeletonHighlightColor}
					/>
				</div>

				<div className='grid grid-cols-1 md:grid-cols-3 gap-6'>
					{[1, 2, 3].map((item) => (
						<div key={item} className='overflow-hidden'>
							<Skeleton
								height={322}
								baseColor={skeletonBaseColor}
								highlightColor={skeletonHighlightColor}
							/>
							<div className='px-4 pb-4 pt-2 text-center'>
								<Skeleton
									width='60%'
									height={24}
									baseColor={skeletonBaseColor}
									highlightColor={skeletonHighlightColor}
									className='mx-auto mb-2'
								/>
								<Skeleton
									width='80%'
									height={16}
									baseColor={skeletonBaseColor}
									highlightColor={skeletonHighlightColor}
									className='mx-auto'
								/>
							</div>
						</div>
					))}
				</div>
			</div>
		</div>
	);

	const CategoriesSkeleton = () => (
		<div className='px-4 md:px-6 mt-8 md:mt-14'>
			<div className='mx-auto max-w-7xl'>
				<div className='flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4'>
					<Skeleton
						width={120}
						height={28}
						baseColor={skeletonBaseColor}
						highlightColor={skeletonHighlightColor}
					/>
					<Skeleton
						width={80}
						height={20}
						baseColor={skeletonBaseColor}
						highlightColor={skeletonHighlightColor}
					/>
				</div>

				<div className='grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-4'>
					{[1, 2, 3, 4, 5, 6, 7, 8].map((item) => (
						<div key={item} className='text-center'>
							<Skeleton
								circle
								width={60}
								height={60}
								baseColor={skeletonBaseColor}
								highlightColor={skeletonHighlightColor}
								className='mx-auto mb-2'
							/>
							<Skeleton
								width={60}
								height={16}
								baseColor={skeletonBaseColor}
								highlightColor={skeletonHighlightColor}
								className='mx-auto'
							/>
						</div>
					))}
				</div>
			</div>
		</div>
	);

	const ProductsGridSkeleton = () => (
		<div className='px-4 md:px-6 mt-8 md:mt-14'>
			<div className='mx-auto max-w-7xl'>
				<div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-4 gap-6'>
					{[1, 2, 3, 4].map((item) => (
						<div
							key={item}
							className={`p-4 rounded-lg ${darkMode ? "bg-theme-card" : "bg-surface-alt"}`}>
							<Skeleton
								height={200}
								baseColor={skeletonBaseColor}
								highlightColor={skeletonHighlightColor}
								className='rounded-lg mb-4'
							/>
							<Skeleton
								width='70%'
								height={22}
								baseColor={skeletonBaseColor}
								highlightColor={skeletonHighlightColor}
								className='mb-2'
							/>
							<Skeleton
								width='50%'
								height={18}
								baseColor={skeletonBaseColor}
								highlightColor={skeletonHighlightColor}
								className='mb-4'
							/>
							<Skeleton
								width='100%'
								height={40}
								baseColor={skeletonBaseColor}
								highlightColor={skeletonHighlightColor}
							/>
						</div>
					))}
				</div>

				<div className='flex mt-8'>
					<Skeleton
						width={120}
						height={40}
						baseColor={skeletonBaseColor}
						highlightColor={skeletonHighlightColor}
						className='mx-auto rounded'
					/>
				</div>
			</div>
		</div>
	);

	const totalProductPages = Math.ceil(
		(pageData?.common_products_total || 0) / (pageData?.per_page || 10),
	);

	const getProductPageNumbers = (): (number | string)[] => {
		if (totalProductPages <= 7)
			return Array.from({ length: totalProductPages }, (_, i) => i + 1);
		const pages: (number | string)[] = [1];
		if (currentProductPage > 3) pages.push("...");
		for (
			let i = Math.max(2, currentProductPage - 1);
			i <= Math.min(totalProductPages - 1, currentProductPage + 1);
			i++
		)
			pages.push(i);
		if (currentProductPage < totalProductPages - 2) pages.push("...");
		pages.push(totalProductPages);
		return pages;
	};

	const handleProductPageChange = (page: number) => {
		setCurrentProductPage(page);
		const el = document.getElementById("products-section");
		if (el) el.scrollIntoView({ behavior: "smooth" });
	};

	// Loading State
	if (loading) {
		return (
			<div
				className={`min-h-screen transition-colors duration-300 ${themeClasses}`}>
				<Header darkModes={darkMode} toggleDarkModes={() => {}} />

				{/* Banner Skeleton */}
				<BannerSkeleton />

				{/* Features Skeleton */}
				<FeaturesSkeleton />

				{/* Flash Sale Skeleton */}
				<ProductSliderSkeleton title='Flash Sale' />

				{/* Brand Highlight Skeleton */}
				<BrandHighlightSkeleton />

				{/* Another Product Slider Skeleton */}
				<ProductSliderSkeleton title='Featured Products' />

				{/* Brands Skeleton */}
				<BrandsSkeleton />

				{/* Categories Skeleton */}
				<CategoriesSkeleton />

				{/* Products Grid Skeleton */}
				<ProductsGridSkeleton />

				<Footer darkMode={darkMode} />
			</div>
		);
	}

	// Main Content when loaded
	return (
		<div
			className={`min-h-screen transition-colors duration-300 ${themeClasses}`}>
			<Header darkModes={darkMode} toggleDarkModes={() => {}} />

			{/* Banner */}
			{bannerImages.length > 0 && (
				<section className='px-4 md:px-6 mt-6 md:mt-12'>
					<div className='mx-auto max-w-7xl'>
						<Swiper
							modules={[Autoplay, Pagination]}
							spaceBetween={16}
							loop={true}
							autoplay={{
								delay: 4500,
								disableOnInteraction: false,
							}}
							pagination={{ clickable: true }}
							className='rounded-2xl overflow-hidden border border-primary/10 shadow-lg shadow-primary/10'
							style={
								{
									"--swiper-pagination-color": darkMode ? "#FAD9E8" : "#5C0632",
									"--swiper-pagination-bullet-inactive-color": darkMode
										? "#5A6470"
										: "#D0D4D8",
									"--swiper-pagination-bullet-inactive-opacity": "1",
								} as any
							}>
							{bannerImages.map((banner, index) => (
								<SwiperSlide key={index}>
									<div className='relative h-[220px] sm:h-[280px] md:h-[360px]'>
										<AvatarImage
											src={banner}
											fallbackSrc='/assets/img/placeholder.jpg'
											alt={`home_banner_${index + 1}`}
											className='w-full h-full object-cover'
										/>
										<div className='absolute inset-0 bg-gradient-to-r from-primary/10 via-transparent to-primary/10' />
									</div>
								</SwiperSlide>
							))}
						</Swiper>
					</div>
				</section>
			)}

			{/* Features */}
			{pageData?.settings?.home_section_1_title?.length > 0 && (
				<section className='px-4 md:px-6 mt-8 md:mt-12'>
					<div className='mx-auto max-w-7xl'>
						<div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch'>
							{pageData.settings.home_section_1_title.map((feature, index) => (
								<Brand
									key={index}
									img={pageData.settings.home_section_1_image[index]}
									title={feature}
									content={pageData.settings.home_section_1_content[index]}
									darkMode={darkMode}
								/>
							))}
						</div>
					</div>
				</section>
			)}

			{/* Flash Sale */}
			{pageData?.section_2_products?.length > 0 && (
				<section className='px-4 md:px-6 mt-10 md:mt-16'>
					<div className='mx-auto max-w-7xl'>
						{/* Section Header */}
						<div className='flex items-center justify-between mb-6 gap-4'>
							<div className='flex items-center gap-3'>
								<span
									className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold tracking-wide uppercase
									${darkMode ? "bg-primary/30 text-primary-100" : "bg-primary-50 text-primary"}`}>
									<Zap size={11} className='fill-current' />
									Hot Deals
								</span>
								<h2
									className={`text-xl md:text-2xl font-extrabold leading-tight
								${darkMode ? "text-text-on-primary" : "text-text-primary"}`}>
									{pageData.settings.home_section_2_title}
								</h2>
							</div>
							{pageData.section_2_products.length > 4 && (
								<Link
									href='/meta-flash'
									className={`flex items-center gap-1 text-sm font-semibold transition-colors hover:underline
										${darkMode ? "text-primary-100" : "text-primary"}`}>
									See All <ChevronRight size={15} />
								</Link>
							)}
						</div>

						{/* Slider */}
						<div
							className={`relative rounded-2xl p-4 md:p-6
					${darkMode ? "bg-theme-dark border border-primary/20" : "bg-primary-50/50 border border-primary-100"}`}>
							<Swiper
								ref={swiper1Ref}
								modules={[Navigation, Autoplay]}
								spaceBetween={16}
								loop={true}
								autoplay={{ delay: 3500, disableOnInteraction: false }}
								navigation={{
									prevEl: prevRef1.current,
									nextEl: nextRef1.current,
								}}
								onInit={(swiper) => {
									(swiper.params.navigation as any).prevEl = prevRef1.current;
									(swiper.params.navigation as any).nextEl = nextRef1.current;
									swiper.navigation.init();
									swiper.navigation.update();
								}}
								breakpoints={{
									320: { slidesPerView: 1 },
									640: { slidesPerView: 2 },
									768: { slidesPerView: 3 },
									1024: { slidesPerView: 4 },
								}}
								className='py-2 [&_.swiper-wrapper]:items-stretch [&_.swiper-slide]:h-auto'>
								{pageData.section_2_products.map((p, index) => (
									<SwiperSlide key={p.id} className='h-auto'>
										<div className='h-full'>
											<ProductCard
												product={p}
												darkMode={darkMode}
												idx={index}
											/>
										</div>
									</SwiperSlide>
								))}
							</Swiper>

							{/* Nav Buttons */}
							<div className='flex justify-end gap-2 mt-4'>
								<button
									ref={prevRef1}
									onClick={() => swiper1Ref.current?.swiper?.slidePrev()}
									className={`w-9 h-9 rounded-full flex items-center justify-center border transition-all duration-150 hover:scale-105 active:scale-95
										${darkMode ? "bg-primary/20 border-primary/40 text-primary-100 hover:bg-primary/30" : "bg-white border-primary-200 text-primary hover:bg-primary-50 shadow-sm"}`}>
									<ArrowLeft size={15} />
								</button>
								<button
									ref={nextRef1}
									onClick={() => swiper1Ref.current?.swiper?.slideNext()}
									className={`w-9 h-9 rounded-full flex items-center justify-center border transition-all duration-150 hover:scale-105 active:scale-95
										${darkMode ? "bg-primary text-white border-primary hover:bg-primary/80" : "bg-primary text-white border-primary hover:bg-primary/90 shadow-sm shadow-primary/25"}`}>
									<ArrowRight size={15} />
								</button>
							</div>
						</div>
					</div>
				</section>
			)}

			{/* Brand Highlights */}
			{pageData?.settings?.home_section_3_title && brandHighlightImage && (
				<section className='mt-10 md:mt-16'>
					<div className='mx-auto max-w-7xl px-4 md:px-6'>
						<div className='relative rounded-2xl overflow-hidden group'>
							<AvatarImage
								src={`${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${brandHighlightImage}`}
								fallbackSrc='/assets/img/placeholder.jpg'
								alt='Highlights Brand'
								className='w-full h-[240px] sm:h-[340px] md:h-[420px] object-cover transition-transform duration-700 group-hover:scale-105'
							/>
							{/* Overlay */}
							<div className='absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent' />
							<div className='absolute bottom-0 left-0 right-0 p-6 md:p-10'>
								<p className='text-white/70 text-xs font-semibold uppercase tracking-widest mb-2'>
									Featured Collection
								</p>
								<h2 className='text-white text-2xl md:text-4xl font-extrabold leading-tight mb-4'>
									{pageData.settings.home_section_3_title}
								</h2>
								<Link
									href='/featured-collection'
									className='inline-flex items-center gap-2 px-5 py-2.5 bg-white text-primary rounded-xl text-sm font-bold hover:bg-primary-50 transition-all duration-150 hover:shadow-lg hover:shadow-black/20'>
									Shop Now <ChevronRight size={15} />
								</Link>
							</div>
						</div>
					</div>
				</section>
			)}

			{/* Featured Products (Section 4) */}
			{pageData?.section_4_products?.length > 0 && (
				<section className='px-4 md:px-6 mt-10 md:mt-16'>
					<div className='mx-auto max-w-7xl'>
						{/* Section Header */}
						<div className='flex items-center justify-between mb-6 gap-4'>
							<div className='flex items-center gap-3'>
								<span
									className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold tracking-wide uppercase
									${darkMode ? "bg-primary/30 text-primary-100" : "bg-primary-50 text-primary"}`}>
									<Tag size={11} />
									Curated
								</span>
								<h2
									className={`text-xl md:text-2xl font-extrabold leading-tight
								${darkMode ? "text-text-on-primary" : "text-text-primary"}`}>
									{pageData.settings.home_section_4_title}
								</h2>
							</div>
							{pageData.settings.home_section_4_title?.length > 4 && (
								<Link
									href='/meta-luxurious'
									className={`flex items-center gap-1 text-sm font-semibold transition-colors hover:underline
										${darkMode ? "text-primary-100" : "text-primary"}`}>
									See All <ChevronRight size={15} />
								</Link>
							)}
						</div>

						{/* Slider */}
						<div
							className={`relative rounded-2xl p-4 md:p-6
					${darkMode ? "bg-theme-dark border border-primary/20" : "bg-surface border border-border/60"}`}>
							<Swiper
								ref={swiper2Ref}
								modules={[Navigation, Autoplay]}
								spaceBetween={16}
								loop={true}
								autoplay={{ delay: 4000, disableOnInteraction: false }}
								navigation={{
									prevEl: prevRef2.current,
									nextEl: nextRef2.current,
								}}
								onInit={(swiper) => {
									(swiper.params.navigation as any).prevEl = prevRef2.current;
									(swiper.params.navigation as any).nextEl = nextRef2.current;
									swiper.navigation.init();
									swiper.navigation.update();
								}}
								breakpoints={{
									320: { slidesPerView: 1 },
									640: { slidesPerView: 2 },
									768: { slidesPerView: 3 },
									1024: { slidesPerView: 4 },
								}}
								className='py-2 [&_.swiper-wrapper]:items-stretch [&_.swiper-slide]:h-auto'>
								{pageData.section_4_products.map((p, i) => (
									<SwiperSlide key={p.id} className='h-auto'>
										<div className='h-full'>
											<ProductCard product={p} darkMode={darkMode} idx={i} />
										</div>
									</SwiperSlide>
								))}
							</Swiper>

							{/* Nav Buttons */}
							<div className='flex justify-end gap-2 mt-4'>
								<button
									ref={prevRef2}
									onClick={() => swiper2Ref.current?.swiper?.slidePrev()}
									className={`w-9 h-9 rounded-full flex items-center justify-center border transition-all duration-150 hover:scale-105 active:scale-95
								${darkMode ? "bg-primary/20 border-primary/40 text-primary-100 hover:bg-primary/30" : "bg-surface border-border text-text-secondary hover:bg-surface-alt shadow-sm"}`}>
									<ArrowLeft size={15} />
								</button>
								<button
									ref={nextRef2}
									onClick={() => swiper2Ref.current?.swiper?.slideNext()}
									className={`w-9 h-9 rounded-full flex items-center justify-center border transition-all duration-150 hover:scale-105 active:scale-95
										${darkMode ? "bg-primary text-white border-primary hover:bg-primary/80" : "bg-primary text-white border-primary hover:bg-primary/90 shadow-sm shadow-primary/25"}`}>
									<ArrowRight size={15} />
								</button>
							</div>
						</div>
					</div>
				</section>
			)}

			{/* Brands */}
			{pageData?.brands?.length > 0 && (
				<section className='px-4 md:px-6 mt-10 md:mt-16'>
					<div className='mx-auto max-w-7xl'>
						<div className='flex items-center justify-between mb-6 gap-4'>
							<h2
								className={`text-xl md:text-2xl font-extrabold ${darkMode ? "text-text-on-primary" : "text-text-primary"}`}>
								Top Brands
							</h2>
							{pageData.brands.length > 2 && (
								<Link
									href='/brands'
									className={`flex items-center gap-1 text-sm font-semibold hover:underline transition-colors
										${darkMode ? "text-primary-100" : "text-primary"}`}>
									View All <ChevronRight size={15} />
								</Link>
							)}
						</div>

						<div className='grid grid-cols-1 md:grid-cols-3 gap-5'>
							{pageData.brands.slice(0, 3).map((brand, index) => (
								<Link
									key={index}
									href={`/product-brand/${brand.slug}`}
									className='group block rounded-2xl overflow-hidden relative'>
									{/* Image */}
									<div className='w-full h-[300px] overflow-hidden'>
										<AvatarImage
											src={
												brand.logo
													? `${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${brand.logo}`
													: "/assets/img/placeholder.jpg"
											}
											fallbackSrc='/assets/img/placeholder.jpg'
											alt={brand.name}
											className='w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105'
										/>
									</div>
									{/* Overlay footer */}
									<div
										className={`absolute bottom-0 inset-x-0 px-5 py-4 transition-all duration-300
										${
											darkMode
												? "bg-gradient-to-t from-theme-dark/90 to-transparent"
												: "bg-gradient-to-t from-primary/80 to-transparent"
										}`}>
										<p className='text-white font-bold text-lg leading-tight'>
											{brand.name}
										</p>
										{brand.content && (
											<p className='text-white/75 text-xs mt-0.5 line-clamp-1'>
												{brand.content}
											</p>
										)}
										<span
											className={`inline-flex items-center gap-1 mt-2 text-xs font-semibold px-3 py-1 rounded-full
											${darkMode ? "bg-primary-100/20 text-primary-100" : "bg-white/20 text-white"}`}>
											Explore <ChevronRight size={11} />
										</span>
									</div>
								</Link>
							))}
						</div>
					</div>
				</section>
			)}

			{/* Categories */}
			{pageData?.categories?.length > 0 && (
				<Category allCategories={pageData.categories} darkMode={darkMode} />
			)}

			{/* Products Grid */}
			{pageData?.common_products?.length > 0 && (
				<section id="products-section" className='px-4 md:px-6 mt-10 md:mt-16 pb-12'>
					<div className='mx-auto max-w-7xl'>
						{/* Header */}
						<div className='flex items-center justify-between mb-6'>
							<div className='flex items-center gap-3'>
								<span
									className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold tracking-wide uppercase
									${darkMode ? "bg-primary/30 text-primary-100" : "bg-primary-50 text-primary"}`}>
									<ShoppingBag size={11} />
									All Products
								</span>
								<h2
									className={`text-xl md:text-2xl font-extrabold ${darkMode ? "text-text-on-primary" : "text-text-primary"}`}>
									Discover More
								</h2>
							</div>
						</div>

						<div className='grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 items-stretch'>
							{pageData.common_products.map((p, index) => (
								<div
									key={p.id}
									className='h-full animate-fadeIn'
									style={{ animationDelay: `${(index % 4) * 60}ms` }}>
									<ProductCard product={p} darkMode={darkMode} idx={index} />
								</div>
							))}
						</div>

					{/* Pagination */}
					{productLoading ? (
						<div className='flex justify-center mt-10'>
							<div className='animate-spin rounded-full h-8 w-8 border-b-2 border-primary' />
						</div>
					) : totalProductPages > 1 ? (
						<div className='flex justify-center items-center gap-1.5 mt-10 flex-wrap'>
							<button
								onClick={() => handleProductPageChange(Math.max(1, currentProductPage - 1))}
								disabled={currentProductPage === 1}
								className={`flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed ${
									darkMode
										? "bg-theme-card border border-primary/15 text-primary-100 hover:border-primary/40"
										: "bg-white border border-gray-200 text-gray-700 hover:border-gray-300 shadow-sm"
								}`}>
								<ChevronLeft size={15} /> Prev
							</button>
							{getProductPageNumbers().map((page, i) =>
								page === "..." ? (
									<span
										key={`e-${i}`}
										className={`px-1.5 py-2 text-sm select-none ${
											darkMode ? "text-white/40" : "text-gray-400"
										}`}>
										...
									</span>
								) : (
									<button
										key={page}
										onClick={() => handleProductPageChange(page as number)}
										className={`w-9 h-9 rounded-lg text-sm font-medium transition-all duration-200 ${
											currentProductPage === page
												? "bg-primary text-white shadow-md shadow-primary/25"
												: darkMode
												? "bg-theme-card border border-primary/15 text-primary-100 hover:border-primary/40"
												: "bg-white border border-gray-200 text-gray-700 hover:border-gray-300 shadow-sm"
										}`}>
										{page}
									</button>
								)
							)}
							<button
								onClick={() => handleProductPageChange(Math.min(totalProductPages, currentProductPage + 1))}
								disabled={currentProductPage === totalProductPages}
								className={`flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed ${
									darkMode
										? "bg-theme-card border border-primary/15 text-primary-100 hover:border-primary/40"
										: "bg-white border border-gray-200 text-gray-700 hover:border-gray-300 shadow-sm"
								}`}>
								Next <ChevronRight size={15} />
							</button>
						</div>
					) : null}
					{totalProductPages > 1 && (
						<p className={`text-center text-xs mt-3 ${
							darkMode ? "text-white/30" : "text-gray-400"
						}`}>
							Page {currentProductPage} of {totalProductPages} &middot; {pageData?.common_products_total || 0} products total
						</p>
						)}
					</div>
				</section>
			)}

			{/* Footer */}
			<Footer darkMode={darkMode} />
		</div>
	);
}
