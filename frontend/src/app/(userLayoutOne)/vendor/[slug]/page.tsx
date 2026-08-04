"use client";
import React, { useEffect, useState } from "react";
import { BadgeCheck, Star } from "lucide-react";
import Header from "../../components/layout/Header";
import Footer from "../../components/layout/Footer";
import "./../../../tailwind.css";
import ProductCard from "../../components/ui/ProductCard";
import { getCookie } from "cookies-next";
import { useParams } from "next/navigation";
import { useIsDark } from "../../hooks/useIsDark";
const VendorPage = () => {
	const [currentPage, setCurrentPage] = useState(1);
	const rowsPerPage = 20;
	const params = useParams();
	const { slug } = params;
	const [items, setItems] = useState<any>({});
	const [products, setProducts] = useState([]);
	const [totalProducts, setTotalProducts] = useState(0);

	const [loading, setLoading] = useState(true);
	const darkMode = useIsDark();

	// Theme variables
	const themeClasses = darkMode
		? "bg-theme-dark text-text-on-primary"
		: "bg-background text-text-primary";

	const primaryButton = darkMode
		? "bg-primary text-text-on-primary hover:bg-primary-hover"
		: "bg-primary text-text-on-primary hover:bg-primary-hover";
	const heroBg = darkMode ? "bg-theme-card/80" : "bg-surface/80";
	const heroBorder = darkMode ? "border-border/30" : "border-border/60";
	const heroOverlay = darkMode
		? "from-theme-dark/80 via-theme-dark/55 to-theme-dark/20"
		: "from-background/90 via-background/70 to-background/30";

	useEffect(() => {
		if (!slug) return;

		const controller = new AbortController();
		setLoading(true);

		const fetchData = async () => {
			try {
				const res = await fetch(
					`${process.env.NEXT_PUBLIC_API_URL}/common/vendor/${slug}?page=${currentPage}&per_page=${rowsPerPage}`,
					{
						method: "POST",
						headers: {
							"Content-Type": "application/json",
							Authorization: `Bearer ${getCookie("token")}`,
						},
						signal: controller.signal,
					},
				);

				const data = await res.json();
				if (!res.ok) throw new Error(data?.message || data?.error);
				setItems(data?.user);
				if (totalProducts === 0) {
					setTotalProducts(data?.totalProducts || 0);
				}
				setProducts((prev) =>
					data?.totalProducts > prev.length
						? [...prev, ...data.products]
						: prev,
				);
			} catch (err: any) {
				if (err.name !== "AbortError") {
					console.error("Failed to fetch items:", err);
					// toast.error(err.message);
				}
			} finally {
				setLoading(false);
			}
		};

		fetchData();

		return () => controller.abort();
	}, [slug, currentPage, rowsPerPage]);

	if (loading) {
		return (
			<div className='min-h-screen bg-background flex items-center justify-center'>
				<div className='animate-spin rounded-full h-12 w-12 border-b-2 border-primary'></div>
			</div>
		);
	}
	return (
		<div
			className={`min-h-screen transition-colors duration-300 ${themeClasses}`}>
			<Header darkModes={darkMode} toggleDarkModes={() => {}} />

			<main>
				<section
					className='relative overflow-hidden'
					style={{
						backgroundImage: `url(${items?.shop?.banner || "/images/v1.png"})`,
					}}>
					<div className={`absolute inset-0 bg-gradient-to-b ${heroOverlay}`} />
					<div className='relative max-w-7xl mx-auto px-4 md:px-6 py-12 md:py-16'>
						<div
							className={`border ${heroBorder} ${heroBg} backdrop-blur-xl rounded-2xl p-6 md:p-10 shadow-2xl`}>
							<div className='flex flex-col lg:flex-row items-start lg:items-center gap-6'>
								<div className='w-24 h-24 md:w-28 md:h-28 rounded-2xl bg-surface flex items-center justify-center border border-primary/40 shadow-md overflow-hidden'>
									<img
										src={items?.shop?.logo || "/images/v_logo.png"}
										alt={items?.shop?.name || "Vendor logo"}
										className='w-full h-full object-contain'
									/>
								</div>

								<div className='flex-1'>
									<div className='flex flex-col md:flex-row md:items-center md:justify-between gap-4'>
										<div>
											<p className='text-xs uppercase tracking-[0.2em] text-primary'>
												Vendor
											</p>
											<h1
												className={`text-3xl md:text-4xl lg:text-5xl font-bold ${darkMode ? "text-text-on-primary" : "text-text-primary"}`}>
												{items?.shop?.name || "Store"}
											</h1>
											{items?.shop?.description && (
												<p
													className={`mt-2 max-w-2xl text-sm md:text-base ${darkMode ? "text-theme-gray" : "text-text-secondary"}`}>
													{items.shop.description}
												</p>
											)}
										</div>
									</div>

									<div className='flex flex-wrap items-center gap-3 mt-6 text-sm'>
										<span className='inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary font-semibold'>
											<BadgeCheck className='w-4 h-4' />
											Verified Store
										</span>
										<span
											className={`inline-flex items-center gap-2 ${darkMode ? "text-theme-gray" : "text-text-secondary"}`}>
											<Star className='w-4 h-4 text-primary' />
											{items?.shop?.rating || 0} rating
										</span>
										<span
											className={
												darkMode ? "text-theme-gray" : "text-text-secondary"
											}>
											{totalProducts || 0} products
										</span>
									</div>
								</div>
							</div>
						</div>
					</div>
				</section>

				<section className='max-w-7xl mx-auto px-4 md:px-6 py-10 md:py-14'>
					<div className='flex flex-col md:flex-row md:items-end md:justify-between gap-4'>
						<div>
							<p className='text-xs uppercase tracking-[0.2em] text-primary'>
								Collection
							</p>
							<h2
								className={`text-2xl md:text-3xl font-semibold ${darkMode ? "text-text-on-primary" : "text-text-primary"}`}>
								Latest products from this store
							</h2>
						</div>
						<div
							className={`text-sm ${darkMode ? "text-theme-gray" : "text-text-secondary"}`}>
							Showing {products.length} of {totalProducts || 0}
						</div>
					</div>

					{products.length === 0 ? (
						<div
							className={`mt-10 rounded-2xl border p-8 text-center ${darkMode ? "border-border/30 bg-theme-card/60" : "border-border/60 bg-surface-alt"}`}>
							<p
								className={`text-base ${darkMode ? "text-theme-gray" : "text-text-secondary"}`}>
								No products found for this vendor yet.
							</p>
						</div>
					) : (
						<div className='mt-8 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6'>
							{products.map((p, i) => (
								<div key={p?.product?.id || i}>
									<ProductCard idx={i} product={p} darkMode={darkMode} />
								</div>
							))}
						</div>
					)}

					<div className='flex justify-center mt-10'>
						{!(currentPage * rowsPerPage >= totalProducts) && (
							<button
								type='button'
								disabled={loading}
								onClick={() => setCurrentPage((pre) => pre + 1)}
								className={`px-6 py-3 rounded-xl font-semibold transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed ${primaryButton}`}>
								{loading ? "Loading..." : "Load More"}
							</button>
						)}
					</div>
				</section>
			</main>

			<Footer darkMode={darkMode} />
		</div>
	);
};

export default VendorPage;
