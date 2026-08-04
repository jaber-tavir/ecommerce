import {
	ShoppingCart,
	Search,
	UserRound,
	Heart,
	ChevronDown,
	ChevronRight,
	Sun,
	Moon,
	Camera,
	X,
	Menu,
	LogOut,
	Package,
	Globe,
	LayoutGrid,
	Zap,
	Bell,
	Settings,
} from "lucide-react";
import { useCartStore } from "../../../../store/cartStore";
import { useWishlistStore } from "../../../../store/wishlistStore";
import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { deleteCookie, getCookie } from "cookies-next";
import AvatarImage from "../../../../components/AvatarImage";
import { toast } from "react-hot-toast";
import ShoppingCartModal from "../ui/ShoppingCartModal";
import { useTheme } from "next-themes";
import { useRouter } from "next/navigation";

export default function Header({ darkModes, toggleDarkModes }) {
	const [isModalOpen, setIsModalOpen] = useState(false);
	const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
	const [expandedMobileCat, setExpandedMobileCat] = useState(null);
	const [expandedMobileSub, setExpandedMobileSub] = useState(null);
	const totalUnique = useCartStore((state) => state.totalUniqueProducts());
	const wishlistCount = useWishlistStore((s) => s.ids.size);
	const [categoryData, setCategoryData] = useState();
	const [loading, setLoading] = useState(true);
	const [token, setToken] = useState(null);
	const [logoImage, setLogoImage] = useState();
	const [searchProduct, setSearchProduct] = useState();
	const [userData, setUserData] = useState(null);
	const [showSearchSuggestions, setShowSearchSuggestions] = useState(false);
	const [searchQuery, setSearchQuery] = useState("");
	const [imgSearchPreview, setImgSearchPreview] = useState(null);
	const [imgSearchLoading, setImgSearchLoading] = useState(false);
	const [scrolled, setScrolled] = useState(false);
	const searchRef = useRef(null);
	const imgInputRef = useRef(null);

	const { theme, systemTheme, setTheme } = useTheme();
	const darkMode = 
		theme === "system" ? systemTheme === "dark" : theme === "dark";
	const toggleTheme = () => setTheme(darkMode ? "light" : "dark");

	// Sticky header on scroll
	useEffect(() => {
		const onScroll = () => setScrolled(window.scrollY > 10);
		window.addEventListener("scroll", onScroll, { passive: true });
		return () => window.removeEventListener("scroll", onScroll);
	}, []);

	// Close search on outside click
	useEffect(() => {
		const handleClickOutside = (e) => {
			if (searchRef.current && !searchRef.current.contains(e.target)) {
				setShowSearchSuggestions(false);
			}
		};
		document.addEventListener("mousedown", handleClickOutside);
		return () => document.removeEventListener("mousedown", handleClickOutside);
	}, []);

	// Fetch Logo
	useEffect(() => {
		const cached = localStorage.getItem("logo_cache");
		if (cached) {
			setLogoImage(JSON.parse(cached));
			setLoading(false);
			return;
		}
		fetch(`${process.env.NEXT_PUBLIC_API_URL}/common/fetch-logo`)
			.then((res) => res.json())
			.then((json) => {
				setLogoImage(json.image);
				localStorage.setItem("logo_cache", JSON.stringify(json.image));
			})
			.finally(() => setLoading(false));
	}, []);

	const logout = () => {
		["token", "loginUser"].forEach((name) => deleteCookie(name));
		useWishlistStore.getState().reset();
		toast.success("Logged out successfully");
		window.location.reload();
	};

	// Search products
	useEffect(() => {
		if (!searchQuery.trim()) {
			setSearchProduct(undefined);
			setShowSearchSuggestions(false);
			return;
		}
		const controller = new AbortController();
		const fetchProducts = async () => {
			try {
				const queryParam = new URLSearchParams({ searchQuery }).toString();
				const res = await fetch(
					`${process.env.NEXT_PUBLIC_API_URL}/common/get-search-product?${queryParam}`,
					{ method: "GET", signal: controller.signal },
				);
				if (!res.ok) throw new Error(res.statusText);
				const json = await res.json();
				setSearchProduct(json?.data || []);
			} catch (err) {
				if (err.name !== "AbortError") console.error(err);
			}
		};
		fetchProducts();
		return () => controller.abort();
	}, [searchQuery]);

	// Fetch categories
	useEffect(() => {
		const cacheKey = "category_cache_v1",
			expiryKey = "category_cache_expiry_v1";
		const cached = localStorage.getItem(cacheKey);
		const expiry = localStorage.getItem(expiryKey);
		const now = Date.now();
		if (cached && expiry && now < Number(expiry)) {
			setCategoryData(JSON.parse(cached));
			setLoading(false);
			return;
		}
		const fetchCategories = async () => {
			try {
				const res = await fetch(
					`${process.env.NEXT_PUBLIC_API_URL}/common/get-category`,
				);
				const json = await res.json();
				setCategoryData(json ?? []);
				localStorage.setItem(cacheKey, JSON.stringify(json));
				localStorage.setItem(expiryKey, String(now + 3600 * 1000));
			} catch (err) {
				console.error(err);
			}
			setLoading(false);
		};
		fetchCategories();
	}, []);

	// Token & user
	useEffect(() => {
		const savedToken = getCookie("token");
		setToken(savedToken ? savedToken.toString() : null);
		const loginUser = getCookie("loginUser");
		setUserData(loginUser ? JSON.parse(loginUser) : null);
	}, []);

	// Wishlist — fetch once via shared store
	useEffect(() => {
		if (token) useWishlistStore.getState().fetchWishlist();
	}, [token]);

	const handleSearchChange = (e) => {
		const value = e.target.value;
		setSearchQuery(value);
		setShowSearchSuggestions(value.trim() !== "");
	};

	const router = useRouter();

	// Image search handler
	const handleImageSearch = async (e) => {
		const file = e.target.files?.[0];
		if (!file) return;
		setImgSearchLoading(true);

		// Show local preview immediately
		const reader = new FileReader();
		reader.onload = () => setImgSearchPreview(reader.result);
		reader.readAsDataURL(file);

		try {
			const formData = new FormData();
			formData.append("file", file);

			const res = await fetch(
				`${process.env.NEXT_PUBLIC_API_URL}/common/get-search-product-image`,
				{
					method: "POST",
					headers: {
						Authorization: `Bearer ${getCookie("token")}`,
					},
					body: formData,
				},
			);
			if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
			const json = await res.json();

			if (!json.total || json.total === 0) {
				toast.error("No matching products found for this image.");
				// Clear stale preview and reset the image-search page
				sessionStorage.removeItem("image_search_preview");
				setImgSearchPreview(null);
				router.push("/image-search");
				setImgSearchLoading(false);
				return;
			}

			sessionStorage.setItem("image_search_preview", await fileToBase64(file));
			router.push(`/image-search?searchId=${json.searchId}`);
		} catch (err) {
			toast.error("Image search failed. Please try again.");
		} finally {
			setImgSearchLoading(false);
		}
	};

	const fileToBase64 = (file) =>
		new Promise((resolve) => {
			const r = new FileReader();
			r.onload = () => resolve(r.result);
			r.readAsDataURL(file);
		});

	const clearImageSearch = () => {
		setImgSearchPreview(null);
		if (imgInputRef.current) imgInputRef.current.value = "";
	};

	const isDark = darkMode;

	return (
		<header
			className={`sticky top-0 z-50 relative transition-all duration-300 ${scrolled ? "shadow-xl shadow-black/15" : ""}`}>
			<ShoppingCartModal
				isOpen={isModalOpen}
				onClose={() => setIsModalOpen(false)}
			/>

			{/* ══════════════════════════════════════════════════
			    ROW 1 — Announcement / Utility Bar
			══════════════════════════════════════════════════ */}
			<div className={`${isDark ? "bg-primary-900" : "bg-primary-600"}`}>
				<div className='max-w-[1400px] mx-auto flex items-center justify-between px-4 h-9 text-[11px]'>
					{/* Left — trust signals */}
					<div className='hidden md:flex items-center gap-4 text-white/80'>
						<span className='flex items-center gap-1.5'>
							<Zap size={11} className='text-yellow-300' />
							New arrivals added daily
						</span>
						<span className='w-px h-3 bg-white/30' />
						<Link
							href='/page/about-us'
							className='hover:text-white/90 transition-colors'>
							About Us
						</Link>
						<span className='w-px h-3 bg-white/30' />
						<Link
							href='/page/help-center'
							className='hover:text-white/90 transition-colors'>
							Help Center
						</Link>
						<span className='w-px h-3 bg-white/30' />
						<Link
							href='/page/sell-on-mercialy'
							className='hover:text-white/90 transition-colors'>
							Sell on Mercialy
						</Link>
					</div>
					{/* Centre — announcement (mobile visible) */}
					<p className='md:hidden text-white/90 text-[11px] font-medium tracking-wide'>
						⚡ New arrivals added daily
					</p>
					{/* Right — controls */}
					<div className='flex items-center'>
						{/* Language */}
						<div className='relative group'>
							<button className='flex items-center gap-1 px-2.5 py-1.5 text-white/80 hover:text-white hover:bg-white/15 rounded transition-all duration-150'>
								<Globe size={11} />
								<span className='ml-0.5'>EN</span>
								<ChevronDown
									size={9}
									className='ml-0.5 transition-transform duration-200 group-hover:rotate-180'
								/>
							</button>
							<div
								className={`absolute top-[calc(100%+8px)] right-0 w-40 rounded-2xl shadow-2xl border backdrop-blur-md overflow-hidden opacity-0 invisible translate-y-1 scale-[0.98] group-hover:opacity-100 group-hover:visible group-hover:translate-y-0 group-hover:scale-100 transition-all duration-200 z-50
								${isDark ? "bg-theme-dark/95 border-primary/30 shadow-black/35" : "bg-white/95 border-gray-200 shadow-gray-200/60"}`}>
								<button
									className={`w-full text-left px-3.5 py-2.5 text-xs flex items-center gap-2.5 transition-colors ${isDark ? "text-primary-100 hover:bg-theme-card" : "text-gray-700 hover:bg-primary-50 hover:text-primary"}`}>
									🇺🇸 <span>English</span>
								</button>
							</div>
						</div>
						<span className='w-px h-3.5 bg-white/25 mx-0.5' />
						{/* Currency */}
						<div className='relative group'>
							<button className='flex items-center gap-1 px-2.5 py-1.5 text-white/80 hover:text-white hover:bg-white/15 rounded transition-all duration-150'>
								<span>USD</span>
								<ChevronDown
									size={9}
									className='ml-0.5 transition-transform duration-200 group-hover:rotate-180'
								/>
							</button>
							<div
								className={`absolute top-[calc(100%+8px)] right-0 w-40 rounded-2xl shadow-2xl border backdrop-blur-md overflow-hidden opacity-0 invisible translate-y-1 scale-[0.98] group-hover:opacity-100 group-hover:visible group-hover:translate-y-0 group-hover:scale-100 transition-all duration-200 z-50
								${isDark ? "bg-theme-dark/95 border-primary/30 shadow-black/35" : "bg-white/95 border-gray-200 shadow-gray-200/60"}`}>
								<button
									className={`w-full text-left px-3.5 py-2.5 text-xs transition-colors ${isDark ? "text-primary-100 hover:bg-theme-card" : "text-gray-700 hover:bg-primary-50 hover:text-primary"}`}>
									$ USD
								</button>
							</div>
						</div>
						<span className='w-px h-3.5 bg-white/25 mx-0.5' />
						{/* Theme */}
						<button
							onClick={toggleTheme}
							className='flex items-center gap-1.5 px-2.5 py-1.5 text-white/80 hover:text-white hover:bg-white/15 rounded transition-all duration-150'>
							{isDark ? <Sun size={11} /> : <Moon size={11} />}
							<span>{isDark ? "Light" : "Dark"}</span>
						</button>
						{token && (
							<>
								<span className='w-px h-3.5 bg-white/25 mx-0.5' />
								<button
									onClick={logout}
									className='flex items-center gap-1.5 px-2.5 py-1.5 text-white/80 hover:text-white hover:bg-white/15 rounded transition-all duration-150'>
									<LogOut size={11} />
									<span>Logout</span>
								</button>
							</>
						)}
					</div>
				</div>
			</div>

			{/* ══════════════════════════════════════════════════
			    ROW 2 — Logo + Search + Actions
			══════════════════════════════════════════════════ */}
			<div
				className={`${isDark ? "bg-theme-dark border-b border-primary/10" : "bg-white border-b border-gray-100"} transition-colors`}>
				<div className='max-w-[1400px] mx-auto flex flex-wrap items-center gap-x-5 gap-y-2.5 px-4 py-3'>
					{/* ─── Logo ─── */}
					<Link href='/' className='flex-shrink-0'>
						{loading ? (
							<Skeleton width={120} height={36} borderRadius={8} />
						) : (
							<img
								loading='lazy'
								src={`${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${isDark ? logoImage?.system_logo_black : logoImage?.system_logo_white}`}
								className='h-9 lg:h-10 w-auto object-contain'
								alt=''
							/>
						)}
					</Link>

					{/* ─── Search ─── */}
					<div
						ref={searchRef}
						className='order-last w-full pb-1 sm:pb-0 sm:order-none sm:flex-1 sm:min-w-0 relative'>
						{loading ? (
							<Skeleton height={44} borderRadius={12} />
						) : (
							<>
								<div
									className={`flex items-stretch h-11 rounded-xl border-2 overflow-visible transition-all duration-200
									${
										isDark
											? "bg-theme-dark border-primary/40 focus-within:border-primary/80 focus-within:shadow-lg focus-within:shadow-primary/20"
											: "bg-gray-50 border-gray-200 focus-within:border-primary focus-within:bg-white focus-within:shadow-lg focus-within:shadow-primary/10"
									}`}>
									{/* Category selector */}
									<div className='relative group/cat flex-shrink-0 hidden md:flex items-center'>
										<button
											className={`flex items-center gap-1.5 pl-4 pr-3 h-full text-xs font-semibold border-r transition-colors whitespace-nowrap rounded-l-[10px]
											${isDark ? "border-primary/30 text-primary-100 hover:bg-theme-card" : "border-gray-200 text-primary hover:bg-gray-100"}`}>
											<LayoutGrid size={12} className='opacity-70' />
											All Categories
											<ChevronDown
												size={10}
												className='opacity-50 transition-transform duration-200 group-hover/cat:rotate-180'
											/>
										</button>
										<div
											className={`absolute top-[calc(100%+10px)] left-0 w-60 rounded-2xl shadow-2xl border backdrop-blur-md overflow-hidden opacity-0 invisible translate-y-1 scale-[0.98] group-hover/cat:opacity-100 group-hover/cat:visible group-hover/cat:translate-y-0 group-hover/cat:scale-100 transition-all duration-200 z-50
											${isDark ? "bg-theme-dark/95 border-primary/30 shadow-black/35" : "bg-white/95 border-gray-200 shadow-gray-200/60"}`}>
											<div className='max-h-72 overflow-y-auto'>
												{categoryData?.map((cat, i) => (
													<Link
														key={i}
														href={`/product-category/${cat.slug}`}
														className={`flex items-center gap-2.5 px-4 py-2.5 text-sm border-b last:border-0 transition-colors
															${isDark ? "text-primary-100 border-primary/15 hover:bg-theme-card hover:text-white" : "text-gray-700 border-gray-50 hover:bg-primary-50 hover:text-primary"}`}>
														<span className='w-1.5 h-1.5 rounded-full bg-primary/50 flex-shrink-0' />
														{cat.name}
													</Link>
												))}
											</div>
										</div>
									</div>

									{/* Input */}
									<div className='relative flex-1 flex items-center min-w-0'>
										{imgSearchPreview ? (
											<div
												className={`absolute left-3 flex items-center gap-1.5 px-2 py-0.5 rounded-lg z-10 ${isDark ? "bg-primary-900" : "bg-primary-100"}`}>
												<img
													src={imgSearchPreview}
													alt=''
													className='w-5 h-5 rounded-md object-cover'
												/>
												<button
													onClick={clearImageSearch}
													className={`${isDark ? "text-primary-100" : "text-primary"}`}>
													<X size={10} />
												</button>
											</div>
										) : null}
										<input
											className={`w-full h-full bg-transparent text-sm outline-none transition-colors
												${imgSearchPreview ? "pl-20 pr-3" : "pl-4 pr-3"}
												${isDark ? "text-primary-100 placeholder:text-white/25" : "text-gray-800 placeholder:text-gray-400"}`}
											placeholder='Search products, brands and categories...'
											value={searchQuery}
											onChange={handleSearchChange}
											onFocus={() =>
												searchQuery.trim() && setShowSearchSuggestions(true)
											}
										/>
									</div>

									{/* Image search */}
									<button
										onClick={() => imgInputRef.current?.click()}
										title='Search by image'
										className={`flex-shrink-0 px-3 flex items-center border-l transition-colors
											${isDark ? "border-primary/30 text-white/30 hover:text-primary-100" : "border-gray-200 text-gray-300 hover:text-primary"}
											${imgSearchLoading ? "animate-pulse" : ""}`}>
										<Camera size={17} />
									</button>

									{/* Search button */}
									<button
										onClick={() =>
											searchQuery && setShowSearchSuggestions(true)
										}
										className='flex-shrink-0 flex items-center gap-2 px-5 h-full rounded-r-[10px] bg-primary hover:bg-primary-900 active:bg-primary-900 text-white text-sm font-semibold transition-colors'>
										<Search size={16} />
										<span className='hidden lg:inline'>Search</span>
									</button>
								</div>

								<input
									ref={imgInputRef}
									type='file'
									accept='image/*'
									className='hidden'
									onChange={handleImageSearch}
								/>

								{/* Search suggestions */}
								{showSearchSuggestions && (
									<div
										className={`absolute top-[calc(100%+8px)] left-0 right-0 rounded-2xl shadow-2xl border z-50 overflow-hidden
										${isDark ? "bg-theme-dark border-primary/35 shadow-black/40" : "bg-white border-gray-200 shadow-gray-200/80"}`}>
										<div className='max-h-[440px] overflow-y-auto'>
											{imgSearchPreview && (
												<div
													className={`flex items-center gap-3 px-4 py-3 border-b ${isDark ? "border-primary/20 bg-theme-card" : "border-primary-100 bg-primary-50"}`}>
													<img
														src={imgSearchPreview}
														alt=''
														className='w-10 h-10 rounded-xl object-cover border-2 border-primary-200'
													/>
													<div className='flex-1'>
														<p
															className={`text-xs font-bold ${isDark ? "text-primary-100" : "text-primary"}`}>
															Searching by image
														</p>
													</div>
													<button onClick={clearImageSearch}>
														<X size={14} className='text-gray-400' />
													</button>
												</div>
											)}

											{searchProduct?.mainProduct?.length > 0 && (
												<div
													className={`border-b ${isDark ? "border-primary/15" : "border-gray-100"}`}>
													<div
														className={`flex items-center justify-between px-4 py-2 ${isDark ? "bg-theme-dark" : "bg-gray-50"}`}>
														<span
															className={`text-[10px] font-bold uppercase tracking-wider ${isDark ? "text-white/35" : "text-gray-400"}`}>
															Products
														</span>
														<span
															className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${isDark ? "bg-primary-900 text-primary-100" : "bg-primary-100 text-primary"}`}>
															{searchProduct.mainProduct.length}
														</span>
													</div>
													{searchProduct.mainProduct.map((product, ind) => {
														const lowestPrice = product?.items?.length
															? Math.min(...product.items.map((i) => i.price))
															: 0;
														return (
															<Link
																href={`/product-details/${product?.product?.slug}`}
																key={ind}
																className={`flex items-center gap-3 px-4 py-3 border-b last:border-0 transition-colors group ${isDark ? "border-primary/10 hover:bg-theme-card" : "border-gray-50 hover:bg-primary-50"}`}
																onClick={() => setShowSearchSuggestions(false)}>
																<div
																	className={`w-11 h-11 rounded-xl overflow-hidden flex-shrink-0 border ${isDark ? "border-primary/20 bg-theme-card" : "border-gray-100 bg-gray-50"}`}>
																	<AvatarImage
																		src={
																			product?.product?.thumbnail_img
																				? `${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${product?.product?.thumbnail_img}`
																				: "/assets/img/placeholder.jpg"
																		}
																		fallbackSrc='/assets/img/placeholder.jpg'
																		alt={product.name}
																		className='w-full h-full object-cover'
																	/>
																</div>
																<div className='flex-1 min-w-0'>
																	<p
																		className={`text-sm font-medium truncate group-hover:text-primary transition-colors ${isDark ? "text-primary-100" : "text-gray-800"}`}>
																		{product.name}
																	</p>
																	<p className='text-xs font-bold text-primary mt-0.5'>
																		From ${lowestPrice.toFixed(2)}
																	</p>
																</div>
																<ChevronRight
																	size={14}
																	className='text-gray-300 flex-shrink-0'
																/>
															</Link>
														);
													})}
												</div>
											)}

											{searchProduct?.categoryRecords?.length > 0 && (
												<div
													className={`border-b ${isDark ? "border-primary/15" : "border-gray-100"}`}>
													<div
														className={`flex items-center justify-between px-4 py-2 ${isDark ? "bg-theme-dark" : "bg-gray-50"}`}>
														<span
															className={`text-[10px] font-bold uppercase tracking-wider ${isDark ? "text-white/35" : "text-gray-400"}`}>
															Categories
														</span>
														<span
															className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${isDark ? "bg-primary-900 text-primary-100" : "bg-primary-100 text-primary"}`}>
															{searchProduct.categoryRecords.length}
														</span>
													</div>
													<div className='flex flex-wrap gap-2 px-4 py-3'>
														{searchProduct.categoryRecords.map((cat, ind) => (
															<Link
																href={`/product-category/${cat?.slug}`}
																key={ind}
																className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-medium transition-all hover:scale-105
																	${isDark ? "border-primary/40 text-primary-100 hover:bg-theme-card" : "border-primary-200 text-primary hover:bg-primary-50"}`}
																onClick={() => setShowSearchSuggestions(false)}>
																<div className='w-4 h-4 rounded-full overflow-hidden flex-shrink-0'>
																	<AvatarImage
																		src={
																			cat?.banner
																				? `${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${cat?.banner}`
																				: "/assets/img/placeholder.jpg"
																		}
																		fallbackSrc='/assets/img/placeholder.jpg'
																		alt={cat.name}
																		className='w-full h-full object-cover'
																	/>
																</div>
																{cat.name}
															</Link>
														))}
													</div>
												</div>
											)}

											{searchProduct?.brandRecords?.length > 0 && (
												<div>
													<div
														className={`flex items-center justify-between px-4 py-2 ${isDark ? "bg-theme-dark" : "bg-gray-50"}`}>
														<span
															className={`text-[10px] font-bold uppercase tracking-wider ${isDark ? "text-white/35" : "text-gray-400"}`}>
															Brands
														</span>
														<span
															className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${isDark ? "bg-primary-900 text-primary-100" : "bg-primary-100 text-primary"}`}>
															{searchProduct.brandRecords.length}
														</span>
													</div>
													<div className='flex flex-wrap gap-2 px-4 py-3'>
														{searchProduct.brandRecords.map((brand, ind) => (
															<Link
																href={`/product-brand/${brand?.slug}`}
																key={ind}
																className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-medium transition-all hover:scale-105
																	${isDark ? "border-primary/40 text-primary-100 hover:bg-theme-card" : "border-primary-200 text-primary hover:bg-primary-50"}`}
																onClick={() => setShowSearchSuggestions(false)}>
																<div className='w-4 h-4 rounded-full overflow-hidden bg-white border border-gray-100 flex-shrink-0'>
																	<AvatarImage
																		src={
																			brand?.logo
																				? `${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${brand?.logo}`
																				: "/assets/img/placeholder.jpg"
																		}
																		fallbackSrc='/assets/img/placeholder.jpg'
																		alt={brand.name}
																		className='w-full h-full object-contain'
																	/>
																</div>
																{brand.name}
															</Link>
														))}
													</div>
												</div>
											)}

											{!imgSearchPreview &&
												searchProduct?.mainProduct?.length === 0 &&
												searchProduct?.categoryRecords?.length === 0 &&
												searchProduct?.brandRecords?.length === 0 && (
													<div className='py-10 flex flex-col items-center gap-3'>
														<div
															className={`w-14 h-14 rounded-2xl flex items-center justify-center ${isDark ? "bg-theme-card" : "bg-gray-100"}`}>
															<Search
																size={24}
																className={
																	isDark ? "text-primary/60" : "text-gray-300"
																}
															/>
														</div>
														<p
															className={`text-sm font-semibold ${isDark ? "text-primary-100" : "text-gray-600"}`}>
															No results for "{searchQuery}"
														</p>
														<p
															className={`text-xs ${isDark ? "text-white/30" : "text-gray-400"}`}>
															Try different keywords or browse categories
														</p>
													</div>
												)}
										</div>

										{(searchProduct?.mainProduct?.length > 0 ||
											searchProduct?.categoryRecords?.length > 0 ||
											searchProduct?.brandRecords?.length > 0) && (
											<div
												className={`flex items-center gap-3 px-4 py-2.5 text-[11px] border-t ${isDark ? "border-primary/15 bg-theme-dark text-white/30" : "border-gray-100 bg-gray-50 text-gray-400"}`}>
												<span>
													{searchProduct?.mainProduct?.length || 0} products
												</span>
												<span className='opacity-30'>·</span>
												<span>
													{searchProduct?.categoryRecords?.length || 0}{" "}
													categories
												</span>
												<span className='opacity-30'>·</span>
												<span>
													{searchProduct?.brandRecords?.length || 0} brands
												</span>
											</div>
										)}
									</div>
								)}
							</>
						)}
					</div>

					{/* ─── Action icons ─── */}
					<div className='flex-shrink-0 flex items-center gap-0.5 ml-auto sm:ml-0'>
						{/* Account */}
						<div className='relative group'>
							{loading ? (
								<Skeleton width={76} height={48} borderRadius={12} />
							) : (
								<button
									className={`flex items-center gap-2.5 px-3 py-2 rounded-xl transition-colors ${isDark ? "hover:bg-theme-card" : "hover:bg-gray-50"}`}>
									<div
										className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ring-2
										${token && userData ? "bg-primary ring-primary/30" : isDark ? "bg-theme-card ring-primary/20" : "bg-primary-50 ring-primary/10"}`}>
										<UserRound
											size={15}
											className={
												token && userData
													? "text-white"
													: isDark
														? "text-primary-100"
														: "text-primary"
											}
										/>
									</div>
									<div className='hidden lg:block text-left'>
										{token && userData ? (
											<>
												<p
													className={`text-[9px] leading-none mb-0.5 font-medium ${isDark ? "text-white/35" : "text-gray-400"}`}>
													Welcome back
												</p>
												<p
													className={`text-xs font-bold leading-none ${isDark ? "text-primary-100" : "text-gray-900"}`}>
													{userData.name?.split(" ")[0] || "User"}
												</p>
											</>
										) : (
											<>
												<p
													className={`text-[9px] leading-none mb-0.5 font-medium ${isDark ? "text-white/35" : "text-gray-400"}`}>
													Hello, sign in
												</p>
												<p
													className={`text-xs font-bold leading-none ${isDark ? "text-primary-100" : "text-gray-900"}`}>
													Account
												</p>
											</>
										)}
									</div>
								</button>
							)}
							{/* Account dropdown */}
							<div
								className={`absolute top-[calc(100%+10px)] right-0 w-56 rounded-2xl shadow-2xl border backdrop-blur-md overflow-hidden opacity-0 invisible translate-y-1 scale-[0.98] group-hover:opacity-100 group-hover:visible group-hover:translate-y-0 group-hover:scale-100 transition-all duration-200 z-50
								${isDark ? "bg-theme-dark/95 border-primary/30 shadow-black/35" : "bg-white/95 border-gray-200 shadow-gray-200/60"}`}>
								{!token ? (
									<div className='p-4 space-y-2.5'>
										<Link
											href='/user/login'
											className='block text-center py-2.5 rounded-xl bg-primary hover:bg-primary-900 text-white text-sm font-bold transition-colors shadow-lg shadow-primary/25'>
											Sign In
										</Link>
										<p
											className={`text-center text-xs ${isDark ? "text-white/35" : "text-gray-400"}`}>
											New here?{" "}
											<Link
												href='/user/register'
												className='text-primary font-semibold hover:underline'>
												Create account
											</Link>
										</p>
									</div>
								) : (
									<div className='py-1.5'>
										<div
											className={`px-4 py-3 border-b mb-1 ${isDark ? "border-primary/20" : "border-gray-100"}`}>
											<div className='flex items-center gap-2.5'>
												<div className='w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white text-xs font-bold flex-shrink-0'>
													{userData?.name?.charAt(0)?.toUpperCase() || "U"}
												</div>
												<div className='min-w-0'>
													<p
														className={`text-xs font-bold truncate ${isDark ? "text-primary-100" : "text-gray-900"}`}>
														{userData?.name || "User"}
													</p>
													<p
														className={`text-[10px] truncate mt-0.5 ${isDark ? "text-white/35" : "text-gray-400"}`}>
														{userData?.email || ""}
													</p>
												</div>
											</div>
										</div>
										{userData?.user_type === "admin" || userData?.user_type === "employee" ? (
										<Link
											href="/admin"
											className={`flex items-center gap-3 px-4 py-2.5 text-sm transition-colors ${isDark ? "text-primary-100 hover:bg-theme-card" : "text-gray-700 hover:bg-primary-50 hover:text-primary"}`}>
											<span className={`flex-shrink-0 ${isDark ? "text-primary" : "text-primary/60"}`}>
												<Settings size={14} />
											</span>
											Manage
										</Link>
										) : userData?.user_type === "seller" ? (
										<Link
											href="/seller"
											className={`flex items-center gap-3 px-4 py-2.5 text-sm transition-colors ${isDark ? "text-primary-100 hover:bg-theme-card" : "text-gray-700 hover:bg-primary-50 hover:text-primary"}`}>
											<span className={`flex-shrink-0 ${isDark ? "text-primary" : "text-primary/60"}`}>
												<Settings size={14} />
											</span>
											Manage
										</Link>
										) : (
											[
												{
													href: "/user-account/dashboard",
													icon: <UserRound size={14} />,
													label: "My Account",
												},
												{
													href: "/user-account/orders",
													icon: <Package size={14} />,
													label: "My Orders",
												},
												{
													href: "/user-account/wishlist",
													icon: <Heart size={14} />,
													label: "Wishlist",
												},
											].map(({ href, icon, label }) => (
												<Link
													key={href}
													href={href}
													className={`flex items-center gap-3 px-4 py-2.5 text-sm transition-colors ${isDark ? "text-primary-100 hover:bg-theme-card" : "text-gray-700 hover:bg-primary-50 hover:text-primary"}`}>
													<span
														className={`flex-shrink-0 ${isDark ? "text-primary" : "text-primary/60"}`}>
														{icon}
													</span>
													{label}
												</Link>
											))
										)}
										<div
											className={`border-t mt-1 pt-1 ${isDark ? "border-primary/15" : "border-gray-100"}`}>
											<button
												onClick={logout}
												className={`flex items-center gap-3 w-full px-4 py-2.5 text-sm transition-colors ${isDark ? "text-red-400/80 hover:bg-theme-card" : "text-red-500 hover:bg-red-50"}`}>
												<LogOut size={14} /> Logout
											</button>
										</div>
									</div>
								)}
							</div>
						</div>

						{/* Wishlist */}
						{token &&
							userData?.user_type === "customer" &&
							(loading ? (
								<Skeleton width={46} height={48} borderRadius={12} />
							) : (
								<Link
									href='/user-account/wishlist'
									className={`relative flex items-center gap-2 px-3 py-2 rounded-xl transition-colors ${isDark ? "hover:bg-theme-card" : "hover:bg-gray-50"}`}>
									<div className='relative'>
										<Heart
											size={21}
											className={isDark ? "text-primary-100" : "text-primary"}
										/>
										{wishlistCount > 0 && (
											<span className='absolute -top-1.5 -right-1.5 bg-accent text-white text-[9px] font-bold min-w-[16px] h-[16px] flex items-center justify-center rounded-full px-0.5 ring-2 ring-white dark:ring-theme-dark'>
												{wishlistCount}
											</span>
										)}
									</div>
									<span
										className={`hidden lg:block text-xs font-semibold ${isDark ? "text-primary-100/70" : "text-gray-600"}`}>
										Wishlist
									</span>
								</Link>
							))}

						{/* Cart */}
						<button
							onClick={() => setIsModalOpen(true)}
							className={`relative flex items-center gap-2 px-3 py-2 rounded-xl transition-colors ${isDark ? "hover:bg-theme-card" : "hover:bg-gray-50"}`}>
							<div className='relative'>
								<ShoppingCart
									size={21}
									className={isDark ? "text-primary-100" : "text-primary"}
								/>
								{totalUnique > 0 && (
									<span className='absolute -top-1.5 -right-1.5 bg-primary text-white text-[9px] font-bold min-w-[16px] h-[16px] flex items-center justify-center rounded-full px-0.5 ring-2 ring-white dark:ring-theme-dark'>
										{totalUnique}
									</span>
								)}
							</div>
							<div className='hidden lg:block text-left'>
								<p
									className={`text-[9px] leading-none mb-1 font-medium ${isDark ? "text-white/35" : "text-gray-400"}`}>
									My
								</p>
								<p
									className={`text-xs font-bold leading-none ${isDark ? "text-primary-100" : "text-gray-900"}`}>
									Cart
								</p>
							</div>
						</button>

						{/* Mobile hamburger */}
						<button
							onClick={() => setMobileMenuOpen((v) => !v)}
							className={`lg:hidden relative flex items-center justify-center w-10 h-10 rounded-xl transition-all ml-1
								${
									mobileMenuOpen
										? isDark
											? "bg-primary text-white"
											: "bg-primary text-white"
										: isDark
											? "hover:bg-theme-card text-primary-100"
											: "hover:bg-gray-100 text-primary"
								}`}>
							{mobileMenuOpen ? <X size={19} /> : <Menu size={19} />}
						</button>
					</div>
				</div>
			</div>
			{/* ══════════════════════════════════════════════════
			    ROW 3 — Category Nav
			══════════════════════════════════════════════════ */}
			<div
				className={`hidden lg:block overflow-x-clip ${isDark ? "bg-gradient-to-r from-primary-900 via-primary-800 to-primary-900 border-b border-primary/22 shadow-lg shadow-black/15" : "bg-gradient-to-r from-primary via-primary-hover to-primary shadow-md shadow-primary/25"}`}>
				<div className='max-w-[1400px] mx-auto flex items-stretch px-4 h-[46px] gap-0'>
					{/* ── Centered: All Categories + Nav ── */}
					<div className='flex-1 flex items-stretch justify-center'>
						{/* ── All Categories mega-dropdown ── */}
						<div className='relative group/allcat flex-shrink-0 self-stretch flex items-center'>
							<button
								className={`flex items-center gap-2 h-full px-4 text-sm font-bold text-white transition-colors border-r border-white/15 whitespace-nowrap
								${isDark ? "hover:bg-white/8 bg-primary/50" : "hover:bg-black/15 bg-black/20"}`}>
								<LayoutGrid size={14} className='opacity-90' />
								<span>All Categories</span>
								<ChevronDown
									size={11}
									className='transition-transform duration-200 group-hover/allcat:rotate-180 ml-0.5 opacity-75'
								/>
							</button>

							{/* Wide two-panel mega dropdown */}
							<div
								className={`absolute top-[calc(100%+10px)] left-0 flex shadow-2xl rounded-2xl border opacity-0 invisible translate-y-2 scale-[0.98] group-hover/allcat:opacity-100 group-hover/allcat:visible group-hover/allcat:translate-y-0 group-hover/allcat:scale-100 transition-all duration-200 z-50
								${isDark ? "bg-theme-card/95 border-primary/25 shadow-black/25" : "bg-white/95 border-gray-200"}`}>
								{/* Left: category list */}
								<div
									className={`w-52 py-2 border-r ${isDark ? "border-primary/18" : "border-gray-100"}`}>
									{loading
										? [...Array(8)].map((_, i) => (
												<div key={i} className='px-4 py-2.5'>
													<Skeleton height={13} />
												</div>
											))
										: categoryData?.slice(0, 12).map((cat) => (
												<div key={cat.id} className='group/catrow relative'>
													<Link
														href={`/product-category/${cat.slug}`}
														className={`flex items-center justify-between px-4 py-2.5 text-sm transition-all rounded-lg
														${isDark ? "text-primary-100 hover:bg-theme-card hover:text-white" : "text-gray-700 hover:bg-primary-50 hover:text-primary"}`}>
														<span className='font-medium'>{cat.name}</span>
														{cat.sub_categories?.length > 0 && (
															<ChevronDown
																size={11}
																className='opacity-40 -rotate-90 flex-shrink-0'
															/>
														)}
													</Link>

													{/* Right panel: subcategory grid */}
													{cat.sub_categories?.length > 0 && (
														<div
															className={`absolute top-0 left-full w-[460px] min-h-full p-5 shadow-2xl border-l rounded-r-2xl opacity-0 invisible translate-x-1 group-hover/catrow:opacity-100 group-hover/catrow:visible group-hover/catrow:translate-x-0 transition-all duration-150 z-10
																${isDark ? "bg-theme-card/95 border-primary/22 shadow-black/25" : "bg-white/95 border-gray-100"}`}>
															<div
																className={`flex items-center justify-between mb-3 pb-2 border-b ${isDark ? "border-primary/25" : "border-gray-100"}`}>
																<p
																	className={`text-xs font-extrabold uppercase tracking-wider ${isDark ? "text-primary-100" : "text-primary"}`}>
																	{cat.name}
																</p>
																<Link
																	href={`/product-category/${cat.slug}`}
																	className='text-xs text-primary hover:underline font-medium'>
																	View All →
																</Link>
															</div>
															<div className='grid grid-cols-2 gap-x-6 gap-y-4'>
																{cat.sub_categories.slice(0, 8).map((sub) => (
																	<div key={sub.id} className='min-w-0'>
																		<Link
																			href={`/product-category/${sub.slug}`}
																			className={`block text-sm font-semibold mb-1.5 truncate hover:underline ${isDark ? "text-primary-100 hover:text-white" : "text-gray-800 hover:text-primary"}`}>
																			{sub.name}
																		</Link>
																		<div className='space-y-0.5'>
																			{sub.child_categories
																				?.slice(0, 4)
																				.map((child) => (
																					<Link
																						key={child.id}
																						href={`/product-category/${child.slug}`}
																						className={`block text-xs py-0.5 pl-2 rounded border-l-2 border-transparent transition-all
																						${isDark ? "text-secondary-300 hover:text-white hover:border-primary hover:bg-theme-card" : "text-gray-500 hover:text-primary hover:border-primary hover:bg-primary-50"}`}>
																						{child.name}
																					</Link>
																				))}
																		</div>
																	</div>
																))}
															</div>
														</div>
													)}
												</div>
											))}
								</div>
							</div>
						</div>

						{/* ── Nav links ── */}
						<nav className='flex items-stretch min-w-0 overflow-x-clip'>
							<Link
								href='/'
								className='relative flex-shrink-0 text-white/85 hover:text-white text-[13px] font-semibold px-4 flex items-center transition-all hover:bg-white/10 whitespace-nowrap
								after:absolute after:bottom-0 after:left-4 after:right-4 after:h-[2px] after:rounded-full after:bg-white/0 hover:after:bg-white/70 after:transition-all after:duration-200'>
								Home
							</Link>
							{loading
								? [...Array(5)].map((_, i) => (
										<div key={i} className='px-4 flex items-center'>
											<Skeleton
												width={72}
												height={12}
												baseColor='#5a1a35'
												highlightColor='#7a2a50'
												borderRadius={6}
											/>
										</div>
									))
								: categoryData?.slice(0, 5).map((cat, catIdx) => (
										<div
											key={cat.id}
											className='relative group/nav flex-shrink-0 self-stretch flex items-center'>
											<Link
												href={`/product-category/${cat.slug}`}
												className='relative flex items-center gap-1 text-white/85 hover:text-white text-[13px] font-semibold px-4 h-full transition-all hover:bg-white/10 whitespace-nowrap
												after:absolute after:bottom-0 after:left-4 after:right-4 after:h-[2px] after:rounded-full after:bg-white/0 group-hover/nav:after:bg-white/70 after:transition-all after:duration-200'>
												{cat.name}
												{cat.sub_categories?.length > 0 && (
													<ChevronDown
														size={11}
														className='transition-transform duration-200 group-hover/nav:rotate-180 opacity-60'
													/>
												)}
											</Link>

											{/* Mega panel for subcategories */}
											{cat.sub_categories?.length > 0 && (
												<div
													className={`absolute top-[calc(100%+10px)] w-[520px] shadow-2xl rounded-2xl border p-5 opacity-0 invisible translate-y-2 scale-[0.98] group-hover/nav:opacity-100 group-hover/nav:visible group-hover/nav:translate-y-0 group-hover/nav:scale-100 transition-all duration-200 z-50
														${catIdx >= 3 ? "right-0" : "left-0"}
														${isDark ? "bg-theme-dark/95 border-primary/35 shadow-primary/10" : "bg-white/95 border-gray-200"}`}>
													<div
														className={`flex items-center justify-between mb-4 pb-2.5 border-b ${isDark ? "border-primary/25" : "border-gray-100"}`}>
														<p
															className={`text-xs font-extrabold uppercase tracking-wider ${isDark ? "text-primary-100" : "text-primary"}`}>
															{cat.name}
														</p>
														<Link
															href={`/product-category/${cat.slug}`}
															className='text-xs font-semibold text-primary hover:text-primary-900 hover:underline transition-colors'>
															View all in {cat.name} →
														</Link>
													</div>

													{/* Subcategory grid — 2 or 3 cols based on count */}
													<div
														className={`grid gap-x-6 gap-y-5 ${cat.sub_categories.length > 6 ? "grid-cols-3" : "grid-cols-2"}`}>
														{cat.sub_categories.slice(0, 9).map((sub) => (
															<div key={sub.id} className='min-w-0'>
																<Link
																	href={`/product-category/${sub.slug}`}
																	className={`flex items-center gap-1.5 text-sm font-bold mb-2 truncate transition-colors ${isDark ? "text-primary-100 hover:text-white" : "text-gray-800 hover:text-primary"}`}>
																	<span className='w-1.5 h-1.5 rounded-full bg-primary flex-shrink-0 opacity-80' />
																	{sub.name}
																</Link>
																{sub.child_categories?.length > 0 && (
																	<ul className='space-y-1'>
																		{sub.child_categories
																			.slice(0, 5)
																			.map((child) => (
																				<li key={child.id}>
																					<Link
																						href={`/product-category/${child.slug}`}
																						className={`block text-xs py-0.5 pl-3 rounded border-l-2 border-transparent transition-all
																					${
																						isDark
																							? "text-secondary-400 hover:text-white hover:border-primary hover:bg-theme-card hover:pl-4"
																							: "text-gray-500 hover:text-primary hover:border-primary hover:bg-primary-50 hover:pl-4"
																					}`}>
																						{child.name}
																					</Link>
																				</li>
																			))}
																		{sub.child_categories.length > 5 && (
																			<li>
																				<Link
																					href={`/product-category/${sub.slug}`}
																					className='block text-xs pl-3 text-primary hover:underline font-medium opacity-80'>
																					+{sub.child_categories.length - 5}{" "}
																					more
																				</Link>
																			</li>
																		)}
																	</ul>
																)}
															</div>
														))}
													</div>
												</div>
											)}
										</div>
									))}
						</nav>
					</div>
					{/* end centered group */}

					{/* ── Flash Sale pill ── */}
					<div className='flex-shrink-0 flex items-center ml-auto pl-3 gap-2'>
						<Link
							href='/flash-sale'
							className='flex items-center gap-1.5 text-[11px] font-extrabold text-primary bg-white hover:bg-yellow-50 px-3.5 py-1.5 rounded-full transition-all whitespace-nowrap shadow-md hover:shadow-xl hover:scale-105 active:scale-100 tracking-wide'>
							⚡ Flash Sale
						</Link>
					</div>
				</div>
			</div>

			{/* ══════════════════════════════════════════════════
			    MOBILE MENU DRAWER
			══════════════════════════════════════════════════ */}
			<div
				className={`lg:hidden absolute top-full left-0 right-0 z-40 overflow-hidden transition-all duration-300 ease-in-out
				${mobileMenuOpen ? "max-h-[92vh] shadow-2xl shadow-black/30" : "max-h-0"}
				${isDark ? "bg-theme-dark" : "bg-secondary-50"}`}>
				{/* Drawer top bar */}
				<div
					className={`flex items-center justify-between px-4 py-3 border-b ${isDark ? "border-primary/30 bg-theme-dark" : "border-primary-200 bg-white"}`}>
					{token && userData ? (
						<div className='flex items-center gap-2.5'>
							<div className='w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white text-xs font-bold flex-shrink-0 shadow-md shadow-primary/30'>
								{userData.name?.charAt(0)?.toUpperCase() || "U"}
							</div>
							<div>
								<p
									className={`text-xs font-bold leading-none ${isDark ? "text-primary-100" : "text-gray-800"}`}>
									{userData.name?.split(" ")[0]}
								</p>
								<p
									className={`text-[10px] mt-0.5 ${isDark ? "text-secondary" : "text-gray-400"}`}>
									My Account
								</p>
							</div>
						</div>
					) : (
						<p
							className={`text-xs font-bold uppercase tracking-[0.15em] ${isDark ? "text-primary-100/60" : "text-primary/70"}`}>
							Menu
						</p>
					)}
					<button
						onClick={() => setMobileMenuOpen(false)}
						className={`w-8 h-8 rounded-xl flex items-center justify-center transition-colors ${isDark ? "bg-theme-card hover:bg-primary-900 text-primary-100" : "bg-gray-100 hover:bg-gray-200 text-gray-600"}`}>
						<X size={16} />
					</button>
				</div>

				<div className='max-h-[80vh] overflow-y-auto overscroll-contain'>
					{/* Quick nav pills */}
					<div
						className={`flex items-center gap-2 px-4 py-3 border-b overflow-x-auto [&::-webkit-scrollbar]:hidden ${isDark ? "border-primary/20" : "border-gray-100"}`}>
						<Link
							href='/'
							onClick={() => setMobileMenuOpen(false)}
							className={`flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${isDark ? "bg-theme-card text-primary-100 hover:bg-primary-900" : "bg-primary-50 text-primary hover:bg-primary-100"}`}>
							🏠 Home
						</Link>
						<Link
							href='/flash-sale'
							onClick={() => setMobileMenuOpen(false)}
							className='flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-primary text-white hover:bg-primary-900 transition-colors shadow-md shadow-primary/30'>
							🔥 Flash Sale
						</Link>
						{token && userData?.user_type === "customer" && (
							<>
								<Link
									href='/user-account/orders'
									onClick={() => setMobileMenuOpen(false)}
									className={`flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${isDark ? "bg-theme-card text-primary-100 hover:bg-primary-900" : "bg-primary-50 text-primary hover:bg-primary-100"}`}>
									📦 Orders
								</Link>
								<Link
									href='/user-account/wishlist'
									onClick={() => setMobileMenuOpen(false)}
									className={`flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${isDark ? "bg-theme-card text-primary-100 hover:bg-primary-900" : "bg-primary-50 text-primary hover:bg-primary-100"}`}>
									❤️ Wishlist
								</Link>
							</>
						)}
					</div>

					{/* Categories label */}
					<div className='px-4 pt-3 pb-1'>
						<p
							className={`text-[10px] font-bold uppercase tracking-[0.12em] ${isDark ? "text-primary/70" : "text-gray-400"}`}>
							Categories
						</p>
					</div>

					{/* Category accordion */}
					<div className='px-3 pb-3 space-y-1'>
						{categoryData?.map((cat) => {
							const hasSubs = cat.sub_categories?.length > 0;
							const catOpen = expandedMobileCat === cat.id;
							return (
								<div
									key={cat.id}
									className={`rounded-2xl overflow-hidden transition-all duration-200
									${
										catOpen
											? isDark
												? "bg-theme-card ring-1 ring-primary/45 shadow-lg shadow-black/15"
												: "bg-white ring-1 ring-primary-200 shadow-sm"
											: isDark
												? "bg-theme-dark"
												: "bg-white"
									}`}>
									{/* Level 1 row */}
									<div
										className={`flex items-center transition-colors ${!catOpen && (isDark ? "hover:bg-theme-card" : "hover:bg-primary-50")}`}>
										{/* Accent bar */}
										<div
											className={`self-stretch w-[3px] flex-shrink-0 rounded-l-2xl transition-colors ${catOpen ? "bg-primary" : "bg-transparent"}`}
										/>
										<Link
											href={`/product-category/${cat.slug}`}
											onClick={() => setMobileMenuOpen(false)}
											className={`flex-1 pl-3 pr-2 py-3 text-sm font-semibold transition-colors
												${
													catOpen
														? isDark
															? "text-white"
															: "text-primary"
														: isDark
															? "text-primary-100"
															: "text-gray-700"
												}`}>
											{cat.name}
										</Link>
										{hasSubs && (
											<button
												onClick={() => {
													setExpandedMobileCat(catOpen ? null : cat.id);
													setExpandedMobileSub(null);
												}}
												className={`flex-shrink-0 w-10 h-10 flex items-center justify-center mr-1 rounded-xl transition-all
												${
													catOpen
														? isDark
															? "text-primary-100 bg-primary-900"
															: "text-primary bg-primary-100"
														: isDark
															? "text-secondary"
															: "text-gray-400"
												}`}>
												<ChevronDown
													size={14}
													className={`transition-transform duration-200 ${catOpen ? "rotate-180" : ""}`}
												/>
											</button>
										)}
									</div>

									{/* Level 2 panel */}
									{hasSubs && (
										<div
											className={`overflow-hidden transition-all duration-200 ${catOpen ? "max-h-[2000px]" : "max-h-0"}`}>
											<div
												className={`mx-3 mb-2.5 rounded-xl overflow-hidden border ${isDark ? "border-primary/18 bg-theme-dark" : "border-primary-200 bg-primary-50"}`}>
												{cat.sub_categories.map((sub, subIdx) => {
													const hasChildren = sub.child_categories?.length > 0;
													const subOpen = expandedMobileSub === sub.id;
													return (
														<div
															key={sub.id}
															className={
																subIdx > 0
																	? `border-t ${isDark ? "border-primary/15" : "border-primary-200"}`
																	: ""
															}>
															<div
																className={`flex items-center transition-colors ${isDark ? "hover:bg-theme-card" : "hover:bg-primary-100/40"}`}>
																<Link
																	href={`/product-category/${sub.slug}`}
																	onClick={() => setMobileMenuOpen(false)}
																	className={`flex-1 px-4 py-2.5 text-sm font-medium transition-colors
																		${isDark ? "text-primary-100" : "text-gray-700"}`}>
																	{sub.name}
																</Link>
																{hasChildren && (
																	<button
																		onClick={() =>
																			setExpandedMobileSub(
																				subOpen ? null : sub.id,
																			)
																		}
																		className={`flex-shrink-0 w-9 h-9 flex items-center justify-center mr-0.5 rounded-lg transition-all
																		${
																			subOpen
																				? isDark
																					? "text-primary-100 bg-primary-900/60"
																					: "text-primary bg-primary-200/50"
																				: isDark
																					? "text-secondary"
																					: "text-gray-400"
																		}`}>
																		<ChevronDown
																			size={12}
																			className={`transition-transform duration-200 ${subOpen ? "rotate-180" : ""}`}
																		/>
																	</button>
																)}
															</div>

															{/* Level 3 — chips */}
															{hasChildren && (
																<div
																	className={`overflow-hidden transition-all duration-200 ${subOpen ? "max-h-[800px]" : "max-h-0"}`}>
																	<div
																		className={`px-3 pt-2.5 pb-3 flex flex-wrap gap-[7px] border-t ${isDark ? "border-primary/15 bg-theme-card" : "border-primary-200 bg-white"}`}>
																		{sub.child_categories.map((child) => (
																			<Link
																				key={child.id}
																				href={`/product-category/${child.slug}`}
																				onClick={() => setMobileMenuOpen(false)}
																				className={`inline-flex items-center px-3 py-[5px] rounded-full text-[11px] font-semibold border transition-colors shadow-sm
																					${
																						isDark
																							? "border-primary-900 text-primary-200 bg-theme-dark hover:bg-primary-900 hover:text-white"
																							: "border-primary-200 text-primary bg-primary-50 hover:bg-primary-100 hover:text-primary-900"
																					}`}>
																				{child.name}
																			</Link>
																		))}
																	</div>
																</div>
															)}
														</div>
													);
												})}
											</div>
										</div>
									)}
								</div>
							);
						})}
					</div>

					{/* Auth section */}
					<div
						className={`mx-3 mb-4 pt-3 border-t ${isDark ? "border-primary/20" : "border-gray-100"}`}>
						{!token ? (
							<div className='flex gap-2'>
								<Link
									href='/user/login'
									onClick={() => setMobileMenuOpen(false)}
									className='flex-1 text-center py-3 rounded-2xl bg-primary hover:bg-primary-900 text-white text-sm font-bold transition-colors shadow-lg shadow-primary/25'>
									Sign In
								</Link>
								<Link
									href='/user/register'
									onClick={() => setMobileMenuOpen(false)}
									className={`flex-1 text-center py-3 rounded-2xl border-2 text-sm font-bold transition-colors
									${isDark ? "border-primary text-primary-100 hover:bg-theme-card" : "border-primary text-primary hover:bg-primary-50"}`}>
									Register
								</Link>
							</div>
						) : (
							<button
								onClick={logout}
								className={`flex items-center justify-center gap-2 w-full py-3 rounded-2xl text-sm font-semibold transition-colors border
								${isDark ? "border-red-900/40 text-red-400 hover:bg-red-950/30" : "border-red-100 text-red-600 hover:bg-red-50"}`}>
								<LogOut size={15} /> Sign Out
							</button>
						)}
					</div>
				</div>
			</div>
		</header>
	);
}
