"use client";
import "./../../tailwind.css";
import { useState, useEffect, useRef, Suspense, useCallback } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Header from "../components/layout/Header";
import Footer from "../components/layout/Footer";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { getCookie } from "cookies-next";
import Image from "next/image";
import ProductCard from "../components/ui/ProductCard";
import {
	PackageSearch,
	ChevronLeft,
	ChevronRight,
	Camera,
	ImageUp,
	Sparkles,
	Search,
	RefreshCcw,
	X,
} from "lucide-react";
import { useIsDark } from "../hooks/useIsDark";
import { toast } from "react-hot-toast";

const PER_PAGE = 10;

function ImageSearchContent() {
	const darkMode = useIsDark();
	const router = useRouter();
	const searchParams = useSearchParams();
	const searchId = searchParams.get("searchId");

	const [isLoaded, setIsLoaded] = useState(true);
	useEffect(() => {
		const timer = setTimeout(() => setIsLoaded(false), 300);
		return () => clearTimeout(timer);
	}, []);

	const skeletonBaseColor = darkMode ? "#2C1020" : "#e5e7eb";
	const skeletonHighlightColor = darkMode ? "#3d1628" : "#f3f4f6";

	const [loading, setLoading] = useState(false);
	const [uploading, setUploading] = useState(false);
	const [products, setProducts] = useState<any[]>([]);
	const [total, setTotal] = useState(0);
	const [currentPage, setCurrentPage] = useState(1);
	const [previewSrc, setPreviewSrc] = useState<string | null>(null);
	const [isDragging, setIsDragging] = useState(false);
	const imgInputRef = useRef<HTMLInputElement>(null);
	const heroInputRef = useRef<HTMLInputElement>(null);

	const totalPages = Math.ceil(total / PER_PAGE);

	useEffect(() => {
		const preview = sessionStorage.getItem("image_search_preview");
		if (preview) setPreviewSrc(preview);
	}, []);

	useEffect(() => {
		setCurrentPage(1);
	}, [searchId]);

	useEffect(() => {
		if (!searchId) return;
		const controller = new AbortController();
		const fetchResults = async () => {
			setLoading(true);
			try {
				const res = await fetch(
					`${process.env.NEXT_PUBLIC_API_URL}/common/search-by-image?searchId=${searchId}&page=${currentPage}&per_page=${PER_PAGE}`,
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
				const fetchedProducts = json.data ?? json.products ?? [];
				const fetchedTotal = json.total ?? 0;

				if (fetchedTotal === 0 || fetchedProducts.length === 0) {
					// Reset everything and return to the upload view
					sessionStorage.removeItem("image_search_preview");
					setPreviewSrc(null);
					setProducts([]);
					setTotal(0);
					toast.error("No matching products found. Try a different image.");
					router.push("/image-search");
					return;
				}

				setProducts(fetchedProducts);
				setTotal(fetchedTotal);
			} catch (err: any) {
				if (err.name !== "AbortError") toast.error("Failed to load results.");
			} finally {
				setLoading(false);
			}
		};
		fetchResults();
		return () => controller.abort();
	}, [searchId, currentPage]);

	const fileToBase64 = (file: File): Promise<string> =>
		new Promise((resolve) => {
			const r = new FileReader();
			r.onload = () => resolve(r.result as string);
			r.readAsDataURL(file);
		});

	const processFile = useCallback(
		async (file: File) => {
			if (!file.type.startsWith("image/")) {
				toast.error("Please upload an image file.");
				return;
			}
			setUploading(true);
			const reader = new FileReader();
			reader.onload = () => setPreviewSrc(reader.result as string);
			reader.readAsDataURL(file);

			try {
				const formData = new FormData();
				formData.append("file", file);

				const res = await fetch(
					`${process.env.NEXT_PUBLIC_API_URL}/common/get-search-product-image`,
					{
						method: "POST",
						headers: { Authorization: `Bearer ${getCookie("token")}` },
						body: formData,
					},
				);
				if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
				const json = await res.json();

				if (!json.total || json.total === 0) {
					toast.error("No matching products found for this image.");
					return;
				}

				const b64 = await fileToBase64(file);
				sessionStorage.setItem("image_search_preview", b64);
				setPreviewSrc(b64);
				router.push(`/image-search?searchId=${json.searchId}`);
			} catch {
				toast.error("Image search failed. Please try again.");
			} finally {
				setUploading(false);
				if (imgInputRef.current) imgInputRef.current.value = "";
				if (heroInputRef.current) heroInputRef.current.value = "";
			}
		},
		[router],
	);

	const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0];
		if (file) processFile(file);
	};

	const handleDragOver = (e: React.DragEvent) => {
		e.preventDefault();
		setIsDragging(true);
	};
	const handleDragLeave = () => setIsDragging(false);
	const handleDrop = (e: React.DragEvent) => {
		e.preventDefault();
		setIsDragging(false);
		const file = e.dataTransfer.files?.[0];
		if (file) processFile(file);
	};

	const handlePageChange = (page: number) => {
		setCurrentPage(page);
		window.scrollTo({ top: 0, behavior: "smooth" });
	};

	const getPageNumbers = (): (number | string)[] => {
		if (totalPages <= 7)
			return Array.from({ length: totalPages }, (_, i) => i + 1);
		const pages: (number | string)[] = [1];
		if (currentPage > 3) pages.push("...");
		for (
			let i = Math.max(2, currentPage - 1);
			i <= Math.min(totalPages - 1, currentPage + 1);
			i++
		)
			pages.push(i);
		if (currentPage < totalPages - 2) pages.push("...");
		pages.push(totalPages);
		return pages;
	};

	const clearSearch = () => {
		sessionStorage.removeItem("image_search_preview");
		setPreviewSrc(null);
		router.push("/image-search");
	};

	if (isLoaded) {
		return (
			<div
				className={`min-h-screen flex items-center justify-center ${darkMode ? "bg-theme-dark" : "bg-gray-50"}`}>
				<div className='animate-spin rounded-full h-10 w-10 border-2 border-primary border-t-transparent' />
			</div>
		);
	}

	return (
		<div
			className={`min-h-screen transition-colors duration-300 ${darkMode ? "bg-theme-dark text-primary-100" : "bg-gray-50 text-gray-900"}`}>
			<Header darkModes={darkMode} toggleDarkModes={() => {}} />

			{/* ── HERO / UPLOAD SECTION ── */}
			{!searchId ? (
				<section className='relative overflow-hidden'>
					{/* Gradient background blobs */}
					<div className='absolute inset-0 pointer-events-none'>
						<div
							className={`absolute -top-32 -left-32 w-96 h-96 rounded-full blur-3xl opacity-20 ${darkMode ? "bg-primary" : "bg-primary"}`}
						/>
						<div
							className={`absolute -bottom-24 -right-24 w-80 h-80 rounded-full blur-3xl opacity-15 ${darkMode ? "bg-primary-300" : "bg-primary-300"}`}
						/>
					</div>

					<div className='relative max-w-3xl mx-auto px-4 sm:px-6 pt-16 pb-20 text-center'>
						{/* Heading */}
						<h1
							className={`text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight mb-4 ${darkMode ? "text-white" : "text-gray-900"}`}>
							Find products by
							<span className='text-primary'> image</span>
						</h1>
						<p
							className={`text-base mb-10 max-w-md mx-auto ${darkMode ? "text-white/50" : "text-gray-500"}`}>
							Upload any photo and we'll find visually similar products
							instantly.
						</p>

						{/* Drop Zone */}
						<div
							onDragOver={handleDragOver}
							onDragLeave={handleDragLeave}
							onDrop={handleDrop}
							onClick={() => !uploading && heroInputRef.current?.click()}
							className={`relative group cursor-pointer rounded-3xl border-2 border-dashed transition-all duration-300 p-10 md:p-14 ${
								isDragging
									? "border-primary bg-primary/8 scale-[1.01]"
									: darkMode
										? "border-primary/25 bg-theme-card hover:border-primary/50 hover:bg-primary/5"
										: "border-gray-200 bg-white hover:border-primary/50 hover:bg-primary/3 shadow-lg shadow-gray-100"
							}`}>
							{uploading ? (
								<div className='flex flex-col items-center gap-4'>
									<div className='relative w-16 h-16'>
										<div className='absolute inset-0 rounded-full border-4 border-primary/20' />
										<div className='absolute inset-0 rounded-full border-4 border-primary border-t-transparent animate-spin' />
									</div>
									<p
										className={`text-sm font-medium ${darkMode ? "text-white/60" : "text-gray-500"}`}>
										Analyzing image…
									</p>
								</div>
							) : (
								<>
									<div
										className={`mx-auto w-16 h-16 rounded-2xl flex items-center justify-center mb-5 transition-transform duration-300 group-hover:scale-110 ${
											isDragging
												? "bg-primary text-white"
												: darkMode
													? "bg-primary/15 text-primary-300"
													: "bg-primary/10 text-primary"
										}`}>
										<ImageUp size={28} />
									</div>
									<p
										className={`text-lg font-semibold mb-1.5 ${darkMode ? "text-primary-100" : "text-gray-800"}`}>
										{isDragging
											? "Drop your image here"
											: "Drag & drop your image"}
									</p>
									<p
										className={`text-sm mb-6 ${darkMode ? "text-white/40" : "text-gray-400"}`}>
										or click to browse — JPG, PNG, WEBP supported
									</p>
									<div
										className={`inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${
											darkMode
												? "bg-primary text-white hover:bg-primary/90"
												: "bg-primary text-white hover:bg-primary/90 shadow-md shadow-primary/25"
										}`}>
										<Search size={14} />
										Choose Image
									</div>
								</>
							)}
							<input
								ref={heroInputRef}
								type='file'
								accept='image/*'
								className='hidden'
								disabled={uploading}
								onChange={handleFileInput}
							/>
						</div>

						{/* Tips row */}
						<div className='flex items-center justify-center gap-6 mt-8 flex-wrap'>
							{["Furniture", "Clothing", "Electronics", "Accessories"].map(
								(tip) => (
									<span
										key={tip}
										className={`text-xs px-3 py-1 rounded-full ${darkMode ? "bg-white/5 text-white/40 border border-white/8" : "bg-gray-100 text-gray-400 border border-gray-200"}`}>
										{tip}
									</span>
								),
							)}
						</div>
					</div>
				</section>
			) : (
				/* ── COMPACT HEADER BAR WHEN RESULTS VISIBLE ── */
				<div
					className={`sticky top-0 z-30 border-b backdrop-blur-md ${darkMode ? "bg-theme-dark/80 border-primary/10" : "bg-white/80 border-gray-100"}`}>
					<div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center gap-3'>
						{/* Preview thumbnail */}
						{previewSrc ? (
							<div className='relative shrink-0'>
								<Image
									src={previewSrc}
									alt='Query image'
									width={44}
									height={44}
									unoptimized
									className='w-11 h-11 rounded-xl object-cover border-2 border-primary/30'
								/>
								<span className='absolute -top-1 -right-1 w-4 h-4 rounded-full bg-primary flex items-center justify-center'>
									<Sparkles size={8} className='text-white' />
								</span>
							</div>
						) : (
							<div
								className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${darkMode ? "bg-primary/15" : "bg-primary/10"}`}>
								<Camera size={18} className='text-primary' />
							</div>
						)}

						<div className='flex-1 min-w-0'>
							<p
								className={`text-sm font-semibold leading-none truncate ${darkMode ? "text-white" : "text-gray-800"}`}>
								Showing visually similar products
							</p>
							{total > 0 && (
								<p className='text-xs mt-0.5 text-primary font-medium'>
									{total} results found
								</p>
							)}
						</div>

						{/* New search button */}
						<label
							className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer transition-all duration-200 ${
								uploading ? "opacity-60 cursor-not-allowed" : ""
							} ${
								darkMode
									? "bg-primary/20 border border-primary/30 text-primary-200 hover:bg-primary/30"
									: "bg-primary/8 border border-primary/20 text-primary hover:bg-primary/15"
							}`}>
							{uploading ? (
								<span className='animate-spin rounded-full h-3 w-3 border-2 border-current border-t-transparent inline-block' />
							) : (
								<RefreshCcw size={12} />
							)}
							New Search
							<input
								ref={imgInputRef}
								type='file'
								accept='image/*'
								className='hidden'
								disabled={uploading}
								onChange={handleFileInput}
							/>
						</label>

						<button
							onClick={clearSearch}
							className={`shrink-0 p-2 rounded-xl transition-colors ${darkMode ? "hover:bg-white/8 text-white/40 hover:text-white/70" : "hover:bg-gray-100 text-gray-400 hover:text-gray-600"}`}
							title='Clear search'>
							<X size={16} />
						</button>
					</div>
				</div>
			)}

			{/* ── RESULTS SECTION ── */}
			<div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-10'>
				{searchId && !loading && products.length > 0 && (
					<div className='flex items-center justify-between mb-6'>
						<div>
							<h2
								className={`text-xl font-bold ${darkMode ? "text-white" : "text-gray-900"}`}>
								Similar Products
							</h2>
							<p
								className={`text-sm mt-0.5 ${darkMode ? "text-white/40" : "text-gray-400"}`}>
								{total} products found
							</p>
						</div>
						<span
							className={`text-xs px-3 py-1 rounded-full font-medium ${darkMode ? "bg-primary/15 text-primary-300 border border-primary/20" : "bg-primary/8 text-primary border border-primary/15"}`}>
							Page {currentPage} of {totalPages}
						</span>
					</div>
				)}

				{loading ? (
					<div className='grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-5'>
						{Array.from({ length: 10 }).map((_, i) => (
							<div
								key={i}
								className={`rounded-2xl overflow-hidden ${darkMode ? "bg-theme-card border border-primary/10" : "bg-white shadow-sm border border-gray-100"}`}>
								<Skeleton
									height={190}
									baseColor={skeletonBaseColor}
									highlightColor={skeletonHighlightColor}
								/>
								<div className='p-3 space-y-2'>
									<Skeleton
										height={14}
										width='75%'
										baseColor={skeletonBaseColor}
										highlightColor={skeletonHighlightColor}
									/>
									<Skeleton
										height={12}
										width='50%'
										baseColor={skeletonBaseColor}
										highlightColor={skeletonHighlightColor}
									/>
									<div className='flex justify-between pt-1'>
										<Skeleton
											height={18}
											width={60}
											baseColor={skeletonBaseColor}
											highlightColor={skeletonHighlightColor}
										/>
										<Skeleton
											height={30}
											width={80}
											borderRadius={8}
											baseColor={skeletonBaseColor}
											highlightColor={skeletonHighlightColor}
										/>
									</div>
								</div>
							</div>
						))}
					</div>
				) : !searchId ? null : products.length === 0 ? (
					<div className='flex flex-col items-center justify-center py-28 text-center'>
						<div
							className={`w-24 h-24 rounded-3xl flex items-center justify-center mb-6 ${darkMode ? "bg-theme-card border border-primary/15" : "bg-white border border-gray-100 shadow-md"}`}>
							<PackageSearch
								className={`w-11 h-11 ${darkMode ? "text-white/20" : "text-gray-200"}`}
							/>
						</div>
						<h2
							className={`text-xl font-bold mb-2 ${darkMode ? "text-white" : "text-gray-800"}`}>
							No Matches Found
						</h2>
						<p
							className={`text-sm max-w-xs mb-7 ${darkMode ? "text-white/40" : "text-gray-400"}`}>
							We couldn't find similar products. Try uploading a clearer or
							different image.
						</p>
						<label
							className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold cursor-pointer transition-all duration-200 ${
								darkMode
									? "bg-primary text-white hover:bg-primary/90"
									: "bg-primary text-white hover:bg-primary/90 shadow-md shadow-primary/25"
							}`}>
							<ImageUp size={15} />
							Try Another Image
							<input
								type='file'
								accept='image/*'
								className='hidden'
								onChange={handleFileInput}
							/>
						</label>
					</div>
				) : (
					<>
						<div className='grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-5'>
							{products.map((product: any, idx: number) => (
								<ProductCard
									key={product.id}
									product={product}
									darkMode={darkMode}
									idx={idx}
								/>
							))}
						</div>

						{/* Pagination */}
						{totalPages > 1 && (
							<div className='mt-12 flex flex-col items-center gap-3'>
								<div className='flex items-center gap-1.5 flex-wrap justify-center'>
									<button
										onClick={() =>
											handlePageChange(Math.max(1, currentPage - 1))
										}
										disabled={currentPage === 1}
										className={`flex items-center gap-1 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 disabled:opacity-30 disabled:cursor-not-allowed ${
											darkMode
												? "bg-theme-card border border-primary/15 text-primary-200 hover:border-primary/40 hover:bg-primary/5"
												: "bg-white border border-gray-200 text-gray-600 hover:border-primary/40 hover:text-primary shadow-sm"
										}`}>
										<ChevronLeft size={15} />
										Prev
									</button>

									{getPageNumbers().map((page, i) =>
										page === "..." ? (
											<span
												key={`e-${i}`}
												className={`w-9 h-9 flex items-center justify-center text-sm select-none ${darkMode ? "text-white/30" : "text-gray-400"}`}>
												···
											</span>
										) : (
											<button
												key={page}
												onClick={() => handlePageChange(page as number)}
												className={`w-9 h-9 rounded-xl text-sm font-semibold transition-all duration-200 ${
													currentPage === page
														? "bg-primary text-white shadow-lg shadow-primary/30 scale-105"
														: darkMode
															? "bg-theme-card border border-primary/12 text-primary-200 hover:border-primary/40 hover:bg-primary/8"
															: "bg-white border border-gray-200 text-gray-600 hover:border-primary/40 hover:text-primary shadow-sm"
												}`}>
												{page}
											</button>
										),
									)}

									<button
										onClick={() =>
											handlePageChange(Math.min(totalPages, currentPage + 1))
										}
										disabled={currentPage === totalPages}
										className={`flex items-center gap-1 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 disabled:opacity-30 disabled:cursor-not-allowed ${
											darkMode
												? "bg-theme-card border border-primary/15 text-primary-200 hover:border-primary/40 hover:bg-primary/5"
												: "bg-white border border-gray-200 text-gray-600 hover:border-primary/40 hover:text-primary shadow-sm"
										}`}>
										Next
										<ChevronRight size={15} />
									</button>
								</div>
								<p
									className={`text-xs ${darkMode ? "text-white/25" : "text-gray-400"}`}>
									{total} products &middot; Page {currentPage} of {totalPages}
								</p>
							</div>
						)}
					</>
				)}
			</div>

			<Footer darkMode={darkMode} />
		</div>
	);
}

export default function ImageSearch() {
	return (
		<Suspense
			fallback={
				<div className='min-h-screen flex items-center justify-center bg-gray-50'>
					<div className='w-10 h-10 rounded-full border-2 border-primary border-t-transparent animate-spin' />
				</div>
			}>
			<ImageSearchContent />
		</Suspense>
	);
}
