"use client";
import { useState, useEffect, useRef } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Autoplay } from "swiper/modules";
import { useParams } from "next/navigation";
import { getCookie } from "cookies-next";
import Skeleton, { SkeletonTheme } from "react-loading-skeleton";
import { useCartStore } from "../../../../store/cartStore";
import { useWishlistStore } from "../../../../store/wishlistStore";
import { toast } from "react-hot-toast";
import Header from "../../components/layout/Header";
import Footer from "../../components/layout/Footer";
import ProductCard from "../../components/ui/ProductCard";
import Link from "next/link";
import { ArrowLeft, ShoppingCart, Heart } from "lucide-react";
import Swal from "sweetalert2";
import "swiper/css";
import "react-loading-skeleton/dist/skeleton.css";
import { checkQty } from "../../../../utils/checkQty";
import { useIsDark } from "../../hooks/useIsDark";

export default function ProductDetails() {
	const params = useParams();
	const slug = params.slug;

	const [product, setProduct] = useState<any>(null);
	const [productVariants, setProductVariants] = useState<any>([]);
	const [categoryProduct, setCategoryProduct] = useState<any>(null);
	const [loading, setLoading] = useState(true);
	const [sellerId, setSellerId] = useState<any>();
	const [stockQty, setStockQty] = useState<any>();
	const [mainProduct, setMainProduct] = useState<any>(null);
	const [oldPrice, setOldPrice] = useState(0);
	const [finalPrice, setFinalPrice] = useState(0);
	const [activeVariant, setActiveVariant] = useState<any>(null);
	const [showPopup, setShowPopup] = useState(false);

	const [selectedColor, setSelectedColor] = useState<string>("");
	const [selectedSize, setSelectedSize] = useState<string>("");
	const [availableColors, setAvailableColors] = useState<string[]>([]);
	const [availableSizes, setAvailableSizes] = useState<string[]>([]);
	const [activeImage, setActiveImage] = useState("/images/18.jpg");
	const [qty, setQuantity] = useState(1);
	const [hasValidColors, setHasValidColors] = useState<boolean>(false);
	const [isFlashDealActive, setIsFlashDealActive] = useState(false);
	const [isDiscountActive, setIsDiscountActive] = useState(false);
	const [discountAmount, setDiscountAmount] = useState<number>(0);
	const [colorList, setColorList] = useState([]);
	const [showMagnifiedView, setShowMagnifiedView] = useState(false);
	const [showVideoModal, setShowVideoModal] = useState(false);
	const [videoThumbnail, setVideoThumbnail] = useState<string | null>(null);
	const [isVideoSelected, setIsVideoSelected] = useState(false);
	const [activeTab, setActiveTab] = useState<"description" | "reviews">(
		"description",
	);
	// ── Wishlist (shared store) ──
	const fetchWishlist = useWishlistStore((s) => s.fetchWishlist);
	const wishlistAdd = useWishlistStore((s) => s.addToWishlist);
	const wishlistRemove = useWishlistStore((s) => s.removeFromWishlist);
	const wishlistIds = useWishlistStore((s) => s.ids);
	const isFavorite = wishlistIds.has(product?.id ?? -1);

	const prevRef = useRef<HTMLButtonElement>(null);
	const nextRef = useRef<HTMLButtonElement>(null);
	// const { darkMode, toggleDarkMode } = useTheme();
	const darkMode = useIsDark();
	const [isLoaded, setIsLoaded] = useState(true);
	useEffect(() => {
		const timer = setTimeout(() => {
			setIsLoaded(false);
		}, 500);

		return () => clearTimeout(timer);
	}, []);

	const themeClasses = darkMode
		? "bg-theme-dark text-white"
		: "bg-background text-text-primary";
	const textColor = darkMode ? "text-white" : "text-text-primary";
	const textMuted = darkMode ? "text-theme-gray" : "text-text-secondary";

	const decrement = () => {
		const minQty = mainProduct?.min_qty ?? 1;
		setQuantity((prev) => (prev > minQty ? prev - 1 : minQty));
	};

	// Wishlist: trigger shared fetch once
	useEffect(() => { fetchWishlist(); }, []);

	const toggleFavorite = async () => {
		const token = getCookie("token");
		const login_user = getCookie("loginUser");
		if (!token || !login_user) return toast.error("Please login first");
		let parsedUser: any;
		try { parsedUser = JSON.parse(login_user as string); } catch { return toast.error("Please login first"); }
		if (parsedUser?.user_type !== "customer") return toast.error("Please login as a customer");
		if (!product?.id) return;

		if (isFavorite) {
			const confirmed = await Swal.fire({
				title: "Remove from wishlist?",
				icon: "warning",
				showCancelButton: true,
				confirmButtonText: "Remove",
				cancelButtonText: "Cancel",
			});
			if (!confirmed.isConfirmed) return;
			const msg = await wishlistRemove(product.id);
			toast.success(msg);
		} else {
			const msg = await wishlistAdd(product.id);
			toast.success(msg);
		}
	};

	// Extract unique colors and sizes from variants
	useEffect(() => {
		if (productVariants.length > 0) {
			const colors = new Set<string>();
			const sizes = new Set<string>();

			productVariants.forEach((variant: any) => {
				if (variant.color && variant.color.trim() !== "") {
					colors.add(variant.color);
				}
				if (variant.size && variant.size.trim() !== "") {
					sizes.add(variant.size);
				}
			});

			setAvailableColors(Array.from(colors));
			setAvailableSizes(Array.from(sizes));

			// Set initial selections
			if (colors.size > 0) {
				const firstColor = Array.from(colors)[0];
				setSelectedColor(firstColor);
			}
			if (sizes.size > 0) {
				const firstSize = Array.from(sizes)[0];
				setSelectedSize(firstSize);
			}
		}
	}, [productVariants]);

	// Find active variant when color or size changes
	useEffect(() => {
		if (productVariants.length > 0 && (selectedColor || selectedSize)) {
			let matchedVariant = null;

			// Try to find exact match
			if (selectedColor && selectedSize) {
				matchedVariant = productVariants.find(
					(v: any) => v.color === selectedColor && v.size === selectedSize,
				);
			}

			// If no exact match, try with just color
			if (!matchedVariant && selectedColor) {
				matchedVariant = productVariants.find(
					(v: any) => v.color === selectedColor,
				);
			}

			// If still no match, try with just size
			if (!matchedVariant && selectedSize) {
				matchedVariant = productVariants.find(
					(v: any) => v.size === selectedSize,
				);
			}

			// If still no match, take first variant
			if (!matchedVariant) {
				matchedVariant = productVariants[0];
			}

			if (matchedVariant) {
				console.log("one", matchedVariant, mainProduct); // eslint-disable-line no-console
				setActiveVariant(matchedVariant);
				isDiscountOrFlasDeal(
					mainProduct?.discount_start_date,
					mainProduct?.discount_end_date,
					mainProduct?.flashDeal?.flash.start_date,
					mainProduct?.flashDeal?.flash.end_date,
					matchedVariant?.price,
					mainProduct.flashDeal?.discount,
					mainProduct.flashDeal?.discount_type,
					mainProduct.discount,
					mainProduct.discount_type,
				);
				// setOldPrice(matchedVariant.price);
				// setFinalPrice(matchedVariant.price);
				setStockQty(matchedVariant.stock);
				if (matchedVariant.images && matchedVariant.images[0]) {
					setActiveImage(matchedVariant.images[0]);
				}
			}
		}
	}, [selectedColor, selectedSize, productVariants]);

	useEffect(() => {
		const controller = new AbortController();
		const fetchData = async () => {
			setLoading(true);
			try {
				const res = await fetch(
					`${process.env.NEXT_PUBLIC_API_URL}/common/get-product-by-slug/${slug}`,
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
				const data = json.data;

				if (!data || !data.product) {
					setLoading(false);
					return;
				}

				const baseProduct = data.product;
				setSellerId(baseProduct.user_id);
				setMainProduct(baseProduct);
				if (baseProduct?.min_qty > 1) {
					setQuantity((prev) => Math.max(prev, baseProduct.min_qty));
				}
				setColorList(json?.Colors);
				// Fetch video thumbnail
				if (baseProduct?.video_link) {
					setIsVideoSelected(true);
					if (baseProduct.video_provider === "youtube") {
						const ytMatch = baseProduct.video_link.match(
							/(?:v=|\/embed\/|youtu\.be\/)([a-zA-Z0-9_-]{11})/,
						);
						if (ytMatch)
							setVideoThumbnail(
								`https://img.youtube.com/vi/${ytMatch[1]}/hqdefault.jpg`,
							);
					} else if (baseProduct.video_provider === "vimeo") {
						const vmMatch = baseProduct.video_link.match(/vimeo\.com\/(\d+)/);
						if (vmMatch) {
							fetch(`https://vimeo.com/api/v2/video/${vmMatch[1]}.json`)
								.then((r) => r.json())
								.then((d) => {
									if (d?.[0]?.thumbnail_large)
										setVideoThumbnail(d[0].thumbnail_large);
								})
								.catch(() => {});
						}
					} else if (baseProduct.video_provider === "dailymotion") {
						const dmMatch = baseProduct.video_link.match(
							/(?:dailymotion\.com\/video\/|dai\.ly\/)([a-zA-Z0-9]+)/,
						);
						if (dmMatch) {
							fetch(
								`https://api.dailymotion.com/video/${dmMatch[1]}?fields=thumbnail_large_url`,
							)
								.then((r) => r.json())
								.then((d) => {
									if (d?.thumbnail_large_url)
										setVideoThumbnail(d.thumbnail_large_url);
								})
								.catch(() => {});
						}
					}
				}

				// console.log(data.items?.[0].stock.stock)

				let parsedColor;
				try {
					parsedColor = JSON.parse(data?.product?.colors);
				} catch {
					parsedColor = {};
				}
				const validColors = parsedColor.length == 0 || parsedColor?.[0] === "0";
				setHasValidColors(validColors);
				let variants: any[] = [];
				if (baseProduct.variant_product === 1 && Array.isArray(data.items)) {
					variants = data.items.map((item: any) => {
						const skuParts = item.skuCode?.split("-") || [];
						const color = skuParts[0] || "";
						const size = skuParts[1] || "";

						return {
							id: item.id,
							label: `${color}-${size}`,
							color,
							size,
							price: item.price || 0,
							stock: item.stock?.stock || 0,
							images: [
								item.product_image
									? `${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${item.product_image}`
									: "/placeholder.png",
							],
						};
					});
					setProductVariants(variants);
				} else {
					setStockQty(data.items?.[0].stock.stock);
				}

				const productData = {
					id: baseProduct?.id,
					brand_id: baseProduct?.brand?.id,
					category_id: baseProduct.category_id,
					first_item_id: data?.items?.[0]?.id,
					name: baseProduct?.name,
					thumbnail_img: baseProduct?.thumbnail_img,
					description: baseProduct?.description || "",
					price: baseProduct?.unit_price || 0,
					brand: baseProduct?.brand?.name || "Unknown",
					photos: baseProduct?.photos
						? Object.values(JSON.parse(baseProduct.photos)).map(
								(img: any) =>
									`${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${img}`,
							)
						: [],
				};

				setProduct(productData);
				setCategoryProduct(json.category_product);

				// if (variants.length === 0 && productData.photos[0]) {
				if (variants.length === 0) {
					setActiveImage(
						productData?.photos?.[0] ||
							`${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${baseProduct?.thumbnail_img}`,
					);

					//  console.log('two',mainProduct,baseProduct,productData?.photos?.[0])
					isDiscountOrFlasDeal(
						baseProduct?.discount_start_date,
						baseProduct?.discount_end_date,
						baseProduct?.flashDeal?.flash.start_date,
						baseProduct?.flashDeal?.flash.end_date,
						baseProduct.unit_price,
						baseProduct.flashDeal?.discount,
						baseProduct.flashDeal?.discount_type,
						baseProduct.discount,
						baseProduct.discount_type,
					);
					// setOldPrice(productData.price);
					// setFinalPrice(productData.price);
				}
			} catch (err: any) {
				if (err.name !== "AbortError") {
					// eslint-disable-next-line no-console
					console.error("Failed to fetch product:", err);
				}
			} finally {
				setLoading(false);
			}
		};

		fetchData();
		return () => controller.abort();
	}, [slug]);

	const handleColorSelect = (color: string) => {
		setSelectedColor(color);
	};

	const handleSizeSelect = (size: string) => {
		setSelectedSize(size);
	};

	const isDiscountOrFlasDeal = (
		mainStart, // main discount start
		mainEnd, // main discount end
		flashStart, // flash deal start
		flashEnd, // flash deal end
		price,
		deal_discount,
		deal_discount_type,
		main_discount,
		main_discount_type,
	) => {
		const now = Math.floor(Date.now() / 1000);

		let finalPrice = price;
		let discountAmount = 0;

		setIsFlashDealActive(false);
		setIsDiscountActive(false);

		if (flashStart && flashEnd) {
			const flashStartTs = Math.floor(new Date(flashStart).getTime() / 1000);
			const flashEndTs = Math.floor(new Date(flashEnd).getTime() / 1000);

			if (now >= flashStartTs && now <= flashEndTs) {
				setIsFlashDealActive(true);
				if (deal_discount && deal_discount > 0) {
					if (deal_discount_type === "percent") {
						discountAmount = (price * deal_discount) / 100;
					} else {
						discountAmount = deal_discount; // flat
					}
				}
			}
		}

		if (!isFlashDealActive && mainStart && mainEnd) {
			const mainStartTs = Math.floor(new Date(mainStart).getTime());
			const mainEndTs = Math.floor(new Date(mainEnd).getTime());

			if (now >= mainStartTs && now <= mainEndTs) {
				setIsDiscountActive(true);
				if (main_discount && main_discount > 0) {
					if (main_discount_type === "percent") {
						discountAmount = (price * main_discount) / 100;
					} else {
						discountAmount = main_discount;
					}
				}
			}
		}

		finalPrice = price - discountAmount;
		if (finalPrice < 0) finalPrice = 0;

		setOldPrice(price);
		setFinalPrice(parseFloat(finalPrice.toFixed(2)));
		setDiscountAmount(parseFloat(discountAmount.toFixed(2)));
	};

	const getColorCode = (name) => {
		const item = colorList?.find((c) => c.name === name);
		return item ? item.code : null;
	};

	const getVideoEmbedUrl = (provider: string, link: string): string | null => {
		if (!link) return null;
		if (provider === "vimeo") {
			const match = link.match(/vimeo\.com\/(\d+)/);
			return match
				? `https://player.vimeo.com/video/${match[1]}?badge=0&autopause=0&player_id=0`
				: null;
		}
		if (provider === "youtube") {
			const match = link.match(
				/(?:v=|\/embed\/|youtu\.be\/)([a-zA-Z0-9_-]{11})/,
			);
			return match ? `https://www.youtube.com/embed/${match[1]}` : null;
		}
		if (provider === "dailymotion") {
			const match = link.match(
				/(?:dailymotion\.com\/video\/|dai\.ly\/)([a-zA-Z0-9]+)/,
			);
			return match
				? `https://www.dailymotion.com/embed/video/${match[1]}?autoplay=1`
				: null;
		}
		return null;
	};

	const addToCartHandler = () => {
		if (stockQty === 0) {
			toast.error("This product is out of stock.");
			return;
		}
		if (productVariants.length > 0) {
			// Variant product
			if (availableColors.length > 0 && !selectedColor) {
				toast.error("Please select color!");
				return;
			}
			if (availableSizes.length > 0 && !selectedSize) {
				toast.error("Please select size!");
				return;
			}
		}

		// console.log('product is s',product)
		const { addToCart } = useCartStore.getState();

		addToCart({
			seller_id: sellerId,
			product_id: product.id,
			// eslint-disable-next-line @typescript-eslint/ban-ts-comment
			// @ts-ignore
			brand_id: product?.brand_id,
			category_id: product?.category_id,
			variant_id: activeVariant?.id || product?.first_item_id,
			name: product?.name,
			price: finalPrice,
			quantity: stockQty > qty ? qty : stockQty,
			image: product?.thumbnail_img,
			weight: product?.weight || 0,
			shipping_type: product?.shipping_type || "",
			brand_name: product?.brand || "",
			variant: activeVariant?.label || "",
		});

		toast.success("Product added to cart!");
		setShowPopup(true);
		setTimeout(() => setShowPopup(false), 3000);
	};

	const updateQty = async () => {
		const newQty = qty + 1;
		// console.log('updateQty activeVariant ', newQty, activeVariant, product.first_item_id)
		const stock = await checkQty(
			newQty,
			activeVariant ? activeVariant.id : product?.first_item_id,
		);
		if (stock) {
			setQuantity(newQty);
		}
	};

	// console.log('MainProduct',mainProduct)
	if (isLoaded) {
		return (
			<div
				className={`min-h-screen flex items-center justify-center ${darkMode ? "bg-gray-900" : "bg-gray-50"}`}>
				<div className='flex flex-col items-center gap-4'>
					<div
						className={`animate-spin rounded-full h-12 w-12 border-b-2 ${darkMode ? "border-primary-300" : "border-primary"}`}></div>
					<p className={darkMode ? "text-gray-300" : "text-gray-600"}></p>
				</div>
			</div>
		);
	}

	if (loading || !product) {
		const isDarkMode = darkMode;

		return (
			<div className={`min-h-screen ${isDarkMode ? "bg-black" : "bg-white"}`}>
				<Header darkModes={isDarkMode} toggleDarkModes={() => {}} />
				<SkeletonTheme
					baseColor={isDarkMode ? "#1f2937" : "#f3f4f6"}
					highlightColor={isDarkMode ? "#374151" : "#e5e7eb"}>
					<main className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10'>
						<section
							className={`border ${isDarkMode ? "border-gray-800" : "border-gray-200"} shadow-md p-3 md:p-7 max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-6 items-start ${isDarkMode ? "bg-gray-900" : "bg-gray-50"}`}>
							<div className='col-span-12 md:col-span-4 flex flex-col items-center'>
								<Skeleton height={350} width={350} />
								<div className='flex gap-3 mt-4'>
									{[...Array(3)].map((_, i) => (
										<Skeleton key={i} height={80} width={80} />
									))}
								</div>
							</div>

							<div className='col-span-12 md:col-span-6 space-y-4'>
								<Skeleton height={30} width='70%' />
								<Skeleton height={20} width='50%' />
								<Skeleton height={100} />
								<Skeleton height={40} width='50%' />
								<Skeleton height={60} />
								<Skeleton height={40} count={3} />
								<Skeleton height={50} width='80%' />
								<Skeleton height={50} width='80%' />
							</div>

							<div className='col-span-12 md:col-span-2 space-y-4'>
								<Skeleton height={200} />
								<div className='space-y-3'>
									{[...Array(3)].map((_, i) => (
										<Skeleton key={i} height={120} />
									))}
								</div>
							</div>
						</section>
					</main>
				</SkeletonTheme>
				<Footer darkMode={isDarkMode} />
			</div>
		);
	}

	const effectiveQty =
		typeof stockQty === "number" && typeof qty === "number"
			? Math.max(0, Math.min(qty, stockQty))
			: qty;
	const subtotal = finalPrice > 0 ? finalPrice * (effectiveQty || 0) : 0;
	const totalSavings =
		discountAmount > 0 ? discountAmount * (effectiveQty || 0) : 0;

	return (
		<div
			className={`min-h-screen transition-colors duration-300 ${themeClasses}`}>
			<Header darkModes={darkMode} toggleDarkModes={() => {}} />

			{/* Breadcrumb */}
			<div className='max-w-7xl mx-auto px-4 md:px-6 pt-4'>
				<nav
					className={`flex items-center flex-wrap gap-1 text-xs ${textMuted}`}>
					<Link href='/' className='hover:text-primary transition-colors'>
						Home
					</Link>
					<span className='opacity-40'>/</span>
					{mainProduct?.brand?.name && (
						<>
							<Link
								href={`/brand/${mainProduct.brand.slug || mainProduct.brand.id}`}
								className='hover:text-primary transition-colors'>
								{mainProduct.brand.name}
							</Link>
							<span className='opacity-40'>/</span>
						</>
					)}
					<span className={`font-medium truncate max-w-[220px] ${textColor}`}>
						{product?.name}
					</span>
				</nav>
			</div>

			{/* Main Content */}
			<div className='max-w-7xl mx-auto px-4 md:px-6 py-6 md:py-10'>
				<div className='grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-10'>
					{/* LEFT SIDE – Product Images */}
					<div className='space-y-4'>
						{/* Main Display */}
						{isVideoSelected ? (
							/* ── VIDEO MAIN VIEW ── */
							<div
								className={`w-full rounded-2xl overflow-hidden border relative group cursor-pointer ${
									darkMode
										? "border-[#2D1520] bg-[#0D0508]"
										: "border-gray-200 bg-gray-900"
								}`}
								onClick={() => setShowVideoModal(true)}>
								{videoThumbnail ? (
									<img
										src={videoThumbnail}
										alt='Product video'
										className='w-full h-[400px] md:h-[500px] object-cover'
									/>
								) : (
									/* Thumbnail still loading / unavailable */
									<div className='w-full h-[400px] md:h-[500px] bg-gray-900' />
								)}
								{/* Play Overlay */}
								<div className='absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/40 group-hover:bg-black/55 transition-colors'>
									<div className='w-16 h-16 rounded-full bg-white/90 flex items-center justify-center shadow-xl'>
										<svg
											className='w-7 h-7 text-primary ml-1'
											fill='currentColor'
											viewBox='0 0 24 24'>
											<path d='M8 5v14l11-7z' />
										</svg>
									</div>
									<span className='text-white/80 text-sm font-medium capitalize'>
										{mainProduct?.video_provider ?? "video"}
									</span>
								</div>
							</div>
						) : activeImage ? (
							/* ── IMAGE MAIN VIEW ── */
							<div
								className={`w-full rounded-2xl overflow-hidden border relative group cursor-zoom-in ${
									darkMode
										? "border-[#2D1520] bg-[#0D0508]"
										: "border-gray-200 bg-gray-50"
								}`}
								onClick={() => setShowMagnifiedView(true)}>
								<img
									src={activeImage}
									alt={slug as string}
									className='w-full h-[400px] md:h-[500px] object-contain p-4'
									onError={(e) => {
										(e.target as HTMLImageElement).src =
											"/assets/img/placeholder.jpg";
									}}
								/>
								{/* Zoom Icon Overlay */}
								<div className='absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/10 pointer-events-none'>
									<div className='w-12 h-12 rounded-full flex items-center justify-center bg-primary/90'>
										<svg
											className='w-6 h-6 text-white'
											fill='none'
											viewBox='0 0 24 24'
											stroke='currentColor'>
											<path
												strokeLinecap='round'
												strokeLinejoin='round'
												strokeWidth={2}
												d='M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v6m3-3H7'
											/>
										</svg>
									</div>
								</div>
							</div>
						) : null}

						{/* Thumbnail Swiper */}
						<div className='relative w-full'>
							<Swiper
								modules={[Navigation]}
								spaceBetween={12}
								slidesPerView={4}
								navigation={{
									prevEl: ".prev-btn",
									nextEl: ".next-btn",
								}}
								breakpoints={{
									320: { slidesPerView: 3, spaceBetween: 8 },
									640: { slidesPerView: 4, spaceBetween: 10 },
									768: { slidesPerView: 5, spaceBetween: 12 },
								}}>
								{/* Video thumbnail - first if video exists */}
								{mainProduct?.video_link && (
									<SwiperSlide className='flex justify-center'>
										<button
											onClick={() => setIsVideoSelected(true)}
											className={`h-full w-full rounded-lg overflow-hidden border-2 transition-all relative group/vthumb ${
												isVideoSelected
													? darkMode
														? "border-primary ring-2 ring-primary/30"
														: "border-primary ring-2 ring-primary/20"
													: darkMode
														? "border-[#2D1520] opacity-60 hover:opacity-100 hover:border-primary/50"
														: "border-gray-200 opacity-70 hover:opacity-100 hover:border-primary/30"
											}`}>
											{videoThumbnail ? (
												<img
													src={videoThumbnail}
													alt='Product video'
													className='object-cover w-full h-20 md:h-24'
												/>
											) : (
												<div
													className={`w-full h-20 md:h-24 ${
														darkMode ? "bg-[#1A0A12]" : "bg-gray-100"
													}`}
												/>
											)}
											{/* Play overlay */}
											<div className='absolute inset-0 flex items-center justify-center bg-black/30 group-hover/vthumb:bg-black/50 transition-colors'>
												<div className='w-8 h-8 rounded-full bg-white/90 flex items-center justify-center shadow'>
													<svg
														className='w-4 h-4 text-primary ml-0.5'
														fill='currentColor'
														viewBox='0 0 24 24'>
														<path d='M8 5v14l11-7z' />
													</svg>
												</div>
											</div>
										</button>
									</SwiperSlide>
								)}
								{(product?.photos ?? activeVariant?.images ?? []).map(
									(img: string, idx: number) => (
										<SwiperSlide key={idx} className='flex justify-center'>
											<button
												onClick={() => {
													setActiveImage(img);
													setIsVideoSelected(false);
												}}
												className={`h-full rounded-lg overflow-hidden border-2 transition-all ${
													!isVideoSelected && activeImage === img
														? darkMode
															? "border-primary ring-2 ring-primary/30"
															: "border-primary ring-2 ring-primary/20"
														: darkMode
															? "border-[#2D1520] opacity-60 hover:opacity-100 hover:border-primary/50"
															: "border-gray-200 opacity-70 hover:opacity-100 hover:border-primary/30"
												}`}>
												<img
													src={img}
													alt={`thumb-${idx}`}
													className='object-contain w-full h-20 md:h-24 p-1 bg-white'
													onError={(e) => {
														(e.target as HTMLImageElement).src =
															"/assets/img/placeholder.jpg";
													}}
												/>
											</button>
										</SwiperSlide>
									),
								)}
							</Swiper>

							{/* Navigation Buttons */}
							<button
								className={`prev-btn absolute left-0 top-1/2 transform -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center shadow-sm cursor-pointer z-10 text-base transition-all
                ${
									darkMode
										? "bg-[#2D1520] text-white/70 hover:bg-primary hover:text-white"
										: "bg-white border border-gray-200 text-gray-600 hover:bg-primary hover:text-white hover:border-primary"
								}`}>
								‹
							</button>
							<button
								className={`next-btn absolute right-0 top-1/2 transform -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center shadow-sm cursor-pointer z-10 text-base transition-all
                ${
									darkMode
										? "bg-[#2D1520] text-white/70 hover:bg-primary hover:text-white"
										: "bg-white border border-gray-200 text-gray-600 hover:bg-primary hover:text-white hover:border-primary"
								}`}>
								›
							</button>
						</div>
					</div>

					{/* RIGHT SIDE – Product Info */}
					<div className='space-y-5'>
						{/* Brand + Deal Badges */}
						<div className='flex items-center flex-wrap gap-2'>
							{/* Brand logo + name link */}
							{product?.brand && (
								<Link
									href={
										mainProduct?.brand?.slug
											? `/brand/${mainProduct.brand.slug}`
											: "#"
									}
									className='flex items-center gap-1.5 group'>
									{mainProduct?.brand?.logo && (
										<img
											src={`${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${mainProduct.brand.logo}`}
											alt={product.brand}
											className='w-5 h-5 rounded object-contain'
											onError={(e) => {
												(e.target as HTMLImageElement).style.display = "none";
											}}
										/>
									)}
									<p
										className={`text-xs uppercase tracking-wide font-semibold group-hover:text-primary transition-colors ${darkMode ? "text-gray-500" : "text-gray-500"}`}>
										{product.brand}
									</p>
								</Link>
							)}
							{mainProduct?.todays_deal === 1 && (
								<span className='inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-orange-500 text-white tracking-wide'>
									TODAY'S DEAL
								</span>
							)}
							{mainProduct?.stock_clearance === 1 && (
								<span className='inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-500 text-white tracking-wide'>
									CLEARANCE
								</span>
							)}
							{mainProduct?.digital === 1 && (
								<span
									className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wide ${
										darkMode
											? "bg-blue-500/20 text-blue-400 border border-blue-500/30"
											: "bg-blue-50 text-blue-600 border border-blue-200"
									}`}>
									DIGITAL
								</span>
							)}
							{mainProduct?.wholesale_product === 1 && (
								<span
									className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wide ${
										darkMode
											? "bg-purple-500/20 text-purple-400 border border-purple-500/30"
											: "bg-purple-50 text-purple-600 border border-purple-200"
									}`}>
									WHOLESALE
								</span>
							)}
							{mainProduct?.auction_product === 1 && (
								<span className='inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-yellow-500 text-white tracking-wide'>
									AUCTION
								</span>
							)}
							{mainProduct?.featured === 1 && (
								<span className='inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-cyan-500 text-white tracking-wide'>
									FEATURED
								</span>
							)}
							{mainProduct?.seller_featured === 1 && (
								<span className='inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-violet-500 text-white tracking-wide'>
									SELLER PICK
								</span>
							)}
						</div>
						{/* SKU + Listed meta row */}
						{(mainProduct?.barcode ||
							mainProduct?.code ||
							mainProduct?.created_at) && (
							<div
								className={`flex items-center flex-wrap gap-x-3 gap-y-1 text-[11px] ${textMuted}`}>
								{(mainProduct?.barcode || mainProduct?.code) && (
									<span>
										SKU:{" "}
										<span className={`font-mono font-semibold ${textColor}`}>
											{mainProduct?.barcode || mainProduct?.code}
										</span>
									</span>
								)}
								{(mainProduct?.barcode || mainProduct?.code) &&
									mainProduct?.created_at && (
										<span className='opacity-30'>·</span>
									)}
								{mainProduct?.created_at && (
									<span>
										Listed:{" "}
										<span className='font-medium'>
											{new Date(mainProduct.created_at).toLocaleDateString(
												"en-US",
												{ year: "numeric", month: "short", day: "numeric" },
											)}
										</span>
									</span>
								)}
							</div>
						)}
						{/* Tags */}
						{mainProduct?.tags && (
							<div className='flex flex-wrap gap-1.5'>
								{String(mainProduct.tags)
									.split(",")
									.filter(Boolean)
									.map((tag: string, i: number) => (
										<span
											key={i}
											className={`text-[10px] px-2 py-0.5 rounded-full border cursor-default ${
												darkMode
													? "border-[#2D1520] text-gray-400 hover:border-primary/40"
													: "border-gray-200 text-gray-500 hover:border-primary/30"
											} transition-colors`}>
											#{tag.trim()}
										</span>
									))}
							</div>
						)}
						{/* Product Name */}
						<h1
							className={`text-2xl md:text-3xl font-bold leading-tight tracking-tight ${textColor}`}>
							{product?.name}
						</h1>
						{/* Rating Row */}
						{mainProduct?.rating > 0 && (
							<div className='flex items-center gap-2'>
								<div className='flex items-center gap-0.5'>
									{[1, 2, 3, 4, 5].map((star) => (
										<svg
											key={star}
											className={`w-4 h-4 ${
												star <= Math.round(mainProduct.rating)
													? "text-yellow-400 fill-yellow-400"
													: darkMode
														? "text-gray-700 fill-gray-700"
														: "text-gray-200 fill-gray-200"
											}`}
											viewBox='0 0 20 20'>
											<path d='M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z' />
										</svg>
									))}
								</div>
								<span className={`text-sm font-medium ${textColor}`}>
									{Number(mainProduct.rating).toFixed(1)}
								</span>
								{mainProduct?.reviews?.length > 0 && (
									<span className={`text-xs ${textMuted}`}>
										({mainProduct.reviews.length} reviews)
									</span>
								)}
								{mainProduct?.num_of_sale > 0 && (
									<span
										className={`text-xs ${textMuted} border-l pl-2 ${
											darkMode ? "border-[#2D1520]" : "border-gray-200"
										}`}>
										{mainProduct.num_of_sale.toLocaleString()} sold
									</span>
								)}
							</div>
						)}
						{/* Price Display - HERO ELEMENT */}
						<div
							className={`py-5 px-4 rounded-2xl border ${
								darkMode
									? "border-[#2D1520] bg-gradient-to-br from-[#1A0A12] to-[#0D0508]"
									: "border-primary/10 bg-gradient-to-br from-primary/[0.04] to-transparent"
							}`}>
							{isDiscountActive || isFlashDealActive ? (
								<div className='space-y-2'>
									{/* Final (Discounted) Price */}
									<div className='flex items-baseline gap-2'>
										<p
											className={`text-4xl md:text-5xl font-black leading-none tracking-tight ${
												darkMode ? "text-primary-300" : "text-primary"
											}`}>
											${finalPrice?.toFixed(2)}
										</p>
										{/* Old Price */}
										<p className={`text-base line-through ${textMuted}`}>
											${oldPrice?.toFixed(2)}
										</p>
									</div>
									<p className={`text-xs mt-1 ${textMuted}`}>
										/ {mainProduct?.unit || "Pc"}
									</p>
								</div>
							) : (
								<div className='space-y-2'>
									<div className='flex items-baseline gap-2'>
										<p
											className={`text-4xl md:text-5xl font-black leading-none tracking-tight ${
												darkMode ? "text-primary-300" : "text-primary"
											}`}>
											${oldPrice?.toFixed(2)}
										</p>
										{mainProduct?.seller_price &&
											Number(mainProduct.seller_price) > oldPrice && (
												<span className={`text-sm line-through ${textMuted}`}>
													${Number(mainProduct.seller_price).toFixed(2)}
												</span>
											)}
									</div>
									<p className={`text-xs mt-1 ${textMuted}`}>
										/ {mainProduct?.unit || "Pc"}
									</p>
								</div>
							)}

							{/* Discount / Save badges */}
							{(isDiscountActive || isFlashDealActive) &&
								(discountAmount ?? 0) > 0 && (
									<div className='flex items-center gap-2 mt-1'>
										<span className='inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500 text-white'>
											SAVE ${Number(discountAmount).toFixed(2)}
										</span>
										{mainProduct?.discount > 0 &&
											mainProduct?.discount_type === "percent" && (
												<span className='inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-primary text-white'>
													{mainProduct.discount}% OFF
												</span>
											)}
										{isFlashDealActive && (
											<span className='inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-yellow-500 text-white'>
												⚡ FLASH DEAL
											</span>
										)}
									</div>
								)}

							{/* Stock Status */}
							<div
								className={`inline-flex items-center gap-1.5 mt-3 px-3 py-1 rounded-full text-xs font-semibold ${
									(mainProduct?.current_stock ??
										mainProduct?.stock ??
										stockQty ??
										1) > 0
										? darkMode
											? "bg-emerald-500/20 text-emerald-400"
											: "bg-emerald-50 text-emerald-600"
										: darkMode
											? "bg-red-500/20 text-red-400"
											: "bg-red-50 text-red-600"
								}`}>
								<span className='w-1.5 h-1.5 rounded-full bg-current'></span>
								{(mainProduct?.current_stock ??
									mainProduct?.stock ??
									stockQty ??
									1) > 0
									? "In Stock"
									: "Out of Stock"}
							</div>
							{/* Low Stock Warning */}
							{(() => {
								const stock =
									mainProduct?.current_stock ??
									mainProduct?.stock ??
									stockQty ??
									0;
								const threshold = mainProduct?.low_stock_quantity ?? 5;
								return stock > 0 && stock <= threshold ? (
									<p className='text-xs text-orange-500 mt-1.5 font-medium'>
										⚡ Only {stock} left in stock!
									</p>
								) : null;
							})()}
						</div>
						{/* COLOR SELECTION - Show only if there are colors */}
						{availableColors.length > 0 && (
							<div>
								<div
									className={`text-xs font-semibold uppercase tracking-widest mb-3 ${textMuted}`}>
									{hasValidColors ? "Variant" : "Color"}:
									{selectedColor && (
										<span
											className={`ml-1.5 normal-case tracking-normal font-bold ${textColor}`}>
											{selectedColor}
										</span>
									)}
								</div>
								<div className='flex flex-wrap gap-2'>
									{availableColors.map((color) => {
										const code = getColorCode(color);
										return (
											<button
												key={color}
												onClick={() => handleColorSelect(color)}
												className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium rounded-full border-2 transition-all duration-150 active:scale-95 ${
													selectedColor === color
														? darkMode
															? "border-primary bg-primary/20 text-white shadow-sm shadow-primary/20"
															: "border-primary bg-primary/10 text-primary shadow-sm shadow-primary/15"
														: darkMode
															? "border-theme-card text-theme-gray hover:border-primary/50 hover:text-white"
															: "border-border text-text-secondary hover:border-primary/40 hover:text-text-primary"
												}`}>
												{code && (
													<span
														className='w-3.5 h-3.5 rounded-full border border-black/15 flex-shrink-0'
														style={{ backgroundColor: code }}
													/>
												)}
												{color}
											</button>
										);
									})}
								</div>
							</div>
						)}
						{/* SIZE SELECTION - Show only if there are sizes */}
						{availableSizes.length > 0 && (
							<div>
								<div
									className={`text-xs font-semibold uppercase tracking-widest mb-3 ${textMuted}`}>
									Size:
									{selectedSize && (
										<span
											className={`ml-1.5 normal-case tracking-normal font-bold ${textColor}`}>
											{selectedSize}
										</span>
									)}
								</div>
								<div className='flex flex-wrap gap-2'>
									{availableSizes.map((size) => (
										<button
											key={size}
											onClick={() => handleSizeSelect(size)}
											className={`min-w-[44px] px-3.5 py-1.5 text-[12px] font-semibold rounded-full border-2 transition-all duration-150 active:scale-95 ${
												selectedSize === size
													? darkMode
														? "border-primary bg-primary/20 text-white shadow-sm shadow-primary/20"
														: "border-primary bg-primary/10 text-primary shadow-sm shadow-primary/15"
													: darkMode
														? "border-theme-card text-theme-gray hover:border-primary/50 hover:text-white"
														: "border-border text-text-secondary hover:border-primary/40 hover:text-text-primary"
											}`}>
											{size}
										</button>
									))}
								</div>
							</div>
						)}
						{/* Selected Variant Info - Show only if there are variants */}
						{(availableColors.length > 0 || availableSizes.length > 0) &&
							activeVariant && (
								<div
									className={`p-3 rounded-lg ${
										darkMode
											? "bg-[#1A0A12] border border-[#2D1520]"
											: "bg-gray-50 border border-gray-200"
									}`}>
									<div className='text-xs text-gray-500 mb-1'>
										Selected Variant
									</div>
									<div className='flex justify-between items-center'>
										<div>
											<p className={`text-sm font-medium ${textColor}`}>
												{selectedColor}
												{selectedSize ? ` - ${selectedSize}` : ""}
											</p>
											{mainProduct?.stock_visibility_state !== "hide" && (
												<p className='text-xs text-gray-500 mt-0.5'>
													{mainProduct?.stock_visibility_state === "show_count"
														? `${stockQty} units available`
														: stockQty > 0
															? "In Stock"
															: "Out of Stock"}
												</p>
											)}
										</div>
									</div>
								</div>
							)}
						{/* Single Product Info - Show if no variants */}
						{availableColors.length === 0 && availableSizes.length === 0 && (
							<div
								className={`p-3 rounded-lg ${
									darkMode
										? "bg-[#1A0A12] border border-[#2D1520]"
										: "bg-gray-50 border border-gray-200"
								}`}>
								<p className='text-xs text-gray-500 mb-1'>Availability</p>
								<p className={`text-sm ${textColor}`}>
									{mainProduct?.stock_visibility_state === "hide"
										? stockQty > 0
											? "In Stock"
											: "Out of Stock"
										: mainProduct?.stock_visibility_state === "show_count"
											? `${stockQty || product?.stock || 0} units in stock`
											: stockQty > 0
												? "In Stock"
												: "Out of Stock"}
								</p>
							</div>
						)}
						{/* Sold By – expanded shop card */}
						{mainProduct?.user?.shop?.name && (
							<div
								className={`rounded-2xl border overflow-hidden ${
									darkMode ? "border-[#2D1520]" : "border-gray-200"
								}`}>
								{/* Header bar */}
								<div
									className={`px-4 py-2 border-b ${
										darkMode
											? "border-[#2D1520] bg-[#1A0A12]"
											: "border-gray-100 bg-gray-50"
									}`}>
									<span
										className={`text-[10px] uppercase tracking-widest font-semibold ${textMuted}`}>
										Sold By
									</span>
								</div>
								{/* Body */}
								<div
									className={`p-4 ${darkMode ? "bg-[#0D0508]" : "bg-white"}`}>
									{/* Top row: logo + name + verified + link */}
									<div className='flex items-center gap-3 mb-3'>
										{mainProduct.user.shop.logo ? (
											<img
												src={`${process.env.NEXT_PUBLIC_ASSET_URL}/${mainProduct.user.shop.logo}`}
												alt={mainProduct.user.shop.name}
												className='w-11 h-11 rounded-xl object-cover border-2 border-primary/20 flex-shrink-0'
												onError={(e) => {
													(e.target as HTMLImageElement).style.display = "none";
												}}
											/>
										) : (
											<div
												className={`w-11 h-11 rounded-xl flex items-center justify-center text-base font-bold flex-shrink-0 border-2 ${
													darkMode
														? "bg-primary/20 text-primary border-primary/30"
														: "bg-primary/10 text-primary border-primary/20"
												}`}>
												{mainProduct.user.shop.name[0].toUpperCase()}
											</div>
										)}
										<div className='flex-1 min-w-0'>
											<div className='flex items-center gap-1.5'>
												<Link
													href={
														mainProduct.user.shop.slug
															? `/shop/${mainProduct.user.shop.slug}`
															: "#"
													}
													className={`text-sm font-bold hover:text-primary transition-colors truncate ${textColor}`}>
													{mainProduct.user.shop.name}
												</Link>
												{mainProduct.user.shop.verification_status === 1 && (
													<span
														title='Verified Seller'
														className='inline-flex items-center gap-0.5 text-[10px] font-bold text-emerald-500 flex-shrink-0'>
														<svg
															className='w-3.5 h-3.5'
															fill='currentColor'
															viewBox='0 0 20 20'>
															<path
																fillRule='evenodd'
																d='M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z'
																clipRule='evenodd'
															/>
														</svg>
														Verified
													</span>
												)}
											</div>
											{/* Shop stats */}
											<div className={`flex items-center gap-3 mt-0.5`}>
												{mainProduct.user.shop.rating > 0 && (
													<span
														className={`text-[10px] flex items-center gap-0.5 ${textMuted}`}>
														<svg
															className='w-3 h-3 text-yellow-400 fill-yellow-400'
															viewBox='0 0 20 20'>
															<path d='M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z' />
														</svg>
														{Number(mainProduct.user.shop.rating).toFixed(1)}
													</span>
												)}
												{mainProduct.user.shop.num_of_sale > 0 && (
													<span className={`text-[10px] ${textMuted}`}>
														{mainProduct.user.shop.num_of_sale.toLocaleString()}{" "}
														sales
													</span>
												)}
												{mainProduct.user.shop.num_of_reviews > 0 && (
													<span className={`text-[10px] ${textMuted}`}>
														{mainProduct.user.shop.num_of_reviews} reviews
													</span>
												)}
											</div>
											{/* Shop contact info */}
											{(mainProduct.user.shop.phone ||
												mainProduct.user.shop.address) && (
												<div className={`flex items-center gap-3 mt-1.5`}>
													{mainProduct.user.shop.phone && (
														<a
															href={`tel:${mainProduct.user.shop.phone}`}
															className={`text-[10px] flex items-center gap-0.5 hover:text-primary transition-colors ${textMuted}`}>
															<svg
																className='w-3 h-3 flex-shrink-0'
																fill='none'
																viewBox='0 0 24 24'
																stroke='currentColor'>
																<path
																	strokeLinecap='round'
																	strokeLinejoin='round'
																	strokeWidth={2}
																	d='M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z'
																/>
															</svg>
															{mainProduct.user.shop.phone}
														</a>
													)}
													{mainProduct.user.shop.address && (
														<span
															className={`text-[10px] flex items-center gap-0.5 ${textMuted}`}>
															<svg
																className='w-3 h-3 flex-shrink-0'
																fill='none'
																viewBox='0 0 24 24'
																stroke='currentColor'>
																<path
																	strokeLinecap='round'
																	strokeLinejoin='round'
																	strokeWidth={2}
																	d='M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z'
																/>
																<path
																	strokeLinecap='round'
																	strokeLinejoin='round'
																	strokeWidth={2}
																	d='M15 11a3 3 0 11-6 0 3 3 0 016 0z'
																/>
															</svg>
															{mainProduct.user.shop.address}
														</span>
													)}
												</div>
											)}
										</div>
									</div>
									{/* Visit Store button + social links row */}
									<div
										className={`flex items-center justify-between pt-3 border-t ${
											darkMode ? "border-[#2D1520]" : "border-gray-100"
										}`}>
										<Link
											href={
												mainProduct.user.shop.slug
													? `/vendor/${mainProduct.user.shop.slug}`
													: "#"
											}
											className={`text-[11px] font-semibold px-3 py-1.5 rounded-lg border transition-colors ${
												darkMode
													? "border-primary/30 text-primary hover:bg-primary/10"
													: "border-primary/30 text-primary hover:bg-primary/5"
											}`}>
											Visit Store →
										</Link>
										{(mainProduct.user.shop.facebook ||
											mainProduct.user.shop.instagram ||
											mainProduct.user.shop.twitter ||
											mainProduct.user.shop.youtube ||
											mainProduct.user.shop.google) && (
											<div className='flex items-center gap-1.5'>
												<span className={`text-[10px] ${textMuted}`}>
													Follow:
												</span>
												{mainProduct.user.shop.facebook && (
													<a
														href={mainProduct.user.shop.facebook}
														target='_blank'
														rel='noopener noreferrer'
														className='w-5 h-5 rounded flex items-center justify-center bg-blue-600 hover:bg-blue-700 transition-colors'>
														<svg
															className='w-3 h-3 text-white'
															fill='currentColor'
															viewBox='0 0 24 24'>
															<path d='M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z' />
														</svg>
													</a>
												)}
												{mainProduct.user.shop.instagram && (
													<a
														href={mainProduct.user.shop.instagram}
														target='_blank'
														rel='noopener noreferrer'
														className='w-5 h-5 rounded flex items-center justify-center bg-gradient-to-br from-purple-500 via-pink-500 to-orange-400 hover:opacity-80 transition-opacity'>
														<svg
															className='w-3 h-3 text-white'
															fill='currentColor'
															viewBox='0 0 24 24'>
															<rect
																x='2'
																y='2'
																width='20'
																height='20'
																rx='5'
																ry='5'
															/>
															<path
																fill='none'
																stroke='white'
																strokeWidth='1.5'
																d='M16 11.37A4 4 0 1112.63 8 4 4 0 0116 11.37z'
															/>
															<circle cx='17.5' cy='6.5' r='.5' fill='white' />
														</svg>
													</a>
												)}
												{mainProduct.user.shop.twitter && (
													<a
														href={mainProduct.user.shop.twitter}
														target='_blank'
														rel='noopener noreferrer'
														className='w-5 h-5 rounded flex items-center justify-center bg-black hover:bg-gray-800 transition-colors'>
														<svg
															className='w-3 h-3 text-white'
															fill='currentColor'
															viewBox='0 0 24 24'>
															<path d='M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z' />
														</svg>
													</a>
												)}
												{mainProduct.user.shop.youtube && (
													<a
														href={mainProduct.user.shop.youtube}
														target='_blank'
														rel='noopener noreferrer'
														className='w-5 h-5 rounded flex items-center justify-center bg-red-600 hover:bg-red-700 transition-colors'>
														<svg
															className='w-3 h-3 text-white'
															fill='currentColor'
															viewBox='0 0 24 24'>
															<path d='M22.54 6.42a2.78 2.78 0 00-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46a2.78 2.78 0 00-1.95 1.96A29 29 0 001 12a29 29 0 00.46 5.58A2.78 2.78 0 003.41 19.6C5.12 20 12 20 12 20s6.88 0 8.59-.46a2.78 2.78 0 001.95-1.95A29 29 0 0023 12a29 29 0 00-.46-5.58zM9.75 15.02V8.98L15.5 12l-5.75 3.02z' />
														</svg>
													</a>
												)}
												{mainProduct.user.shop.google && (
													<a
														href={mainProduct.user.shop.google}
														target='_blank'
														rel='noopener noreferrer'
														className='w-5 h-5 rounded flex items-center justify-center bg-white border border-gray-200 hover:border-primary/30 transition-colors'>
														<svg className='w-3 h-3' viewBox='0 0 24 24'>
															<path
																fill='#4285F4'
																d='M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z'
															/>
															<path
																fill='#34A853'
																d='M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z'
															/>
															<path
																fill='#FBBC05'
																d='M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z'
															/>
															<path
																fill='#EA4335'
																d='M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z'
															/>
														</svg>
													</a>
												)}
											</div>
										)}
									</div>
								</div>
							</div>
						)}
						{/* Minimum Order Qty notice */}
						{mainProduct?.min_qty > 1 && (
							<p
								className={`text-xs px-3 py-1.5 rounded-md inline-block ${
									darkMode
										? "bg-amber-500/10 text-amber-400 border border-amber-500/20"
										: "bg-amber-50 text-amber-700 border border-amber-200"
								}`}>
								Minimum order: <strong>{mainProduct.min_qty}</strong>{" "}
								{mainProduct?.unit || "Pcs"}
							</p>
						)}
						{/* PDF Spec Sheet */}
						{mainProduct?.pdf && (
							<a
								href={`${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${mainProduct.pdf}`}
								target='_blank'
								rel='noopener noreferrer'
								className={`inline-flex items-center gap-2 text-xs px-3 py-1.5 rounded-md border font-medium transition-colors ${
									darkMode
										? "border-primary/30 text-primary hover:bg-primary/10"
										: "border-primary/40 text-primary hover:bg-primary/5"
								}`}>
								<svg
									className='w-3.5 h-3.5'
									fill='none'
									viewBox='0 0 24 24'
									stroke='currentColor'>
									<path
										strokeLinecap='round'
										strokeLinejoin='round'
										strokeWidth={2}
										d='M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z'
									/>
								</svg>
								Download Spec Sheet (PDF)
							</a>
						)}
						{/* Quantity and Add to Cart */}
						<div className='space-y-3'>
							{/* Qty + Add to Cart */}
							<div
								className={`flex items-center gap-3 p-3 rounded-2xl border ${
									darkMode
										? "border-theme-card bg-theme-dark/50"
										: "border-border/60 bg-surface-alt"
								}`}>
								<span
									className={`text-xs font-semibold uppercase tracking-widest flex-shrink-0 ${textMuted}`}>
									Qty
								</span>
								<div
									className={`inline-flex items-center rounded-full overflow-hidden border ${
										darkMode ? "border-theme-card" : "border-border"
									}`}>
									<button
										onClick={decrement}
										className={`w-9 h-9 flex items-center justify-center text-xl font-thin transition-colors ${
											darkMode
												? "bg-theme-card/60 hover:bg-primary/30 text-theme-gray hover:text-white"
												: "bg-surface-alt hover:bg-primary/10 text-text-secondary hover:text-primary"
										}`}>
										−
									</button>
									<div
										className={`w-10 h-9 flex items-center justify-center text-sm font-black ${
											darkMode
												? "bg-theme-dark text-white"
												: "bg-white text-text-primary"
										}`}>
										{stockQty > qty ? qty : stockQty}
									</div>
									<button
										onClick={() => {
											updateQty();
										}}
										className={`w-9 h-9 flex items-center justify-center text-xl font-thin transition-colors ${
											darkMode
												? "bg-theme-card/60 hover:bg-primary/30 text-theme-gray hover:text-white"
												: "bg-surface-alt hover:bg-primary/10 text-text-secondary hover:text-primary"
										}`}>
										+
									</button>
								</div>
							</div>
							<div className='flex gap-2.5'>
								<button
									onClick={addToCartHandler}
									className='flex-1 flex items-center justify-center gap-2 py-4 rounded-2xl font-bold text-sm tracking-wide transition-all bg-primary hover:bg-primary-hover text-white shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/35 active:scale-[0.98]'>
									<svg
										className='w-4 h-4'
										fill='none'
										viewBox='0 0 24 24'
										stroke='currentColor'>
										<path
											strokeLinecap='round'
											strokeLinejoin='round'
											strokeWidth={2}
											d='M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z'
										/>
									</svg>
									Add to Cart
								</button>
								<button
									onClick={toggleFavorite}
									className={`w-14 rounded-2xl flex items-center justify-center transition-all border-2 hover:scale-105 active:scale-95 ${
										isFavorite
											? "border-red-500 bg-red-500 text-white shadow-md shadow-red-400/40"
											: darkMode
												? "border-theme-card bg-theme-card/40 hover:border-red-500/60 text-theme-gray hover:text-red-400"
												: "border-border bg-surface hover:border-red-300 text-text-muted hover:text-red-500 shadow-sm"
									}`}
									title={isFavorite ? "Remove from wishlist" : "Add to wishlist"}>
									<Heart
										size={20}
										strokeWidth={1.5}
										className={isFavorite ? "fill-white" : ""}
									/>
								</button>
							</div>
						</div>
						{/* Quantity Summary */}
						{finalPrice > 0 && (
							<div
								className={`rounded-2xl border p-3 sm:p-4 ${
									darkMode
										? "border-theme-card bg-theme-dark/40"
										: "border-border/60 bg-surface"
								}`}>
								<div className='grid grid-cols-2 gap-2 text-xs'>
									<div className={`flex items-center justify-between gap-2 ${textMuted}`}>
										<span className='uppercase tracking-widest font-semibold'>Unit</span>
										<span className={darkMode ? "text-primary-300 font-bold" : "text-primary font-bold"}>
											${finalPrice.toFixed(2)}
										</span>
									</div>
									<div className={`flex items-center justify-between gap-2 ${textMuted}`}>
										<span className='uppercase tracking-widest font-semibold'>Qty</span>
										<span className={darkMode ? "text-primary-100 font-bold" : "text-text-secondary font-bold"}>
											{effectiveQty}
										</span>
									</div>
									<div className={`flex items-center justify-between gap-2 ${textMuted}`}>
										<span className='uppercase tracking-widest font-semibold'>Subtotal</span>
										<span className={darkMode ? "text-primary-300 font-black" : "text-primary font-black"}>
											${subtotal.toFixed(2)}
										</span>
									</div>
									<div className={`flex items-center justify-between gap-2 ${textMuted}`}>
										<span className='uppercase tracking-widest font-semibold'>Stock</span>
										<span className={darkMode ? "text-primary-100 font-bold" : "text-text-secondary font-bold"}>
											{stockQty ?? 0}
										</span>
									</div>
								</div>

								{discountAmount > 0 && (
									<div className='mt-2 text-xs'>
										<span className={`font-semibold ${darkMode ? "text-success" : "text-success"}`}>
											You save ${totalSavings.toFixed(2)}
										</span>
										<span className={`ml-1 ${textMuted}`}>
											({effectiveQty} × ${discountAmount.toFixed(2)})
										</span>
									</div>
								)}

								{typeof stockQty === "number" && typeof qty === "number" && qty > stockQty && (
									<p className={`mt-2 text-xs ${darkMode ? "text-amber-400" : "text-amber-700"}`}>
										Only {stockQty} available — quantity adjusted.
									</p>
								)}
							</div>
						)}
						<div
							className={`rounded-2xl border overflow-hidden hidden ${
								darkMode ? "border-[#2D1520]" : "border-gray-200"
							}`}>
							{(() => {
								const badgeBase = `flex items-center gap-3 px-4 py-3 border-b last:border-b-0 ${
									darkMode ? "border-[#2D1520]" : "border-gray-100"
								}`;
								const iconWrap = (color: string) =>
									`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${color}`;
								return (
									<>
										<div className={badgeBase}>
											<div className={iconWrap("bg-blue-500/15 text-blue-500")}>
												<svg
													className='w-4 h-4'
													fill='none'
													viewBox='0 0 24 24'
													stroke='currentColor'>
													<path
														strokeLinecap='round'
														strokeLinejoin='round'
														strokeWidth={2}
														d='M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8l-1 10a2 2 0 002 2h12a2 2 0 002-2L19 8'
													/>
												</svg>
											</div>
											<div className='flex-1'>
												<p
													className={`text-[10px] uppercase tracking-widest font-medium ${textMuted}`}>
													Shipping
												</p>
												<p
													className={`text-[13px] font-semibold capitalize ${textColor}`}>
													{mainProduct?.shipping_type === "free"
														? "Free Shipping"
														: mainProduct?.shipping_type === "flat_rate"
															? mainProduct?.shipping_cost > 0
																? `Flat Rate · $${Number(mainProduct.shipping_cost).toFixed(2)}`
																: "Flat Rate"
															: mainProduct?.shipping_type || "Standard"}
												</p>
											</div>
										</div>
										<div className={badgeBase}>
											<div
												className={iconWrap(
													mainProduct?.cash_on_delivery
														? "bg-emerald-500/15 text-emerald-500"
														: "bg-red-500/15 text-red-400",
												)}>
												<svg
													className='w-4 h-4'
													fill='none'
													viewBox='0 0 24 24'
													stroke='currentColor'>
													<path
														strokeLinecap='round'
														strokeLinejoin='round'
														strokeWidth={2}
														d='M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z'
													/>
												</svg>
											</div>
											<div className='flex-1'>
												<p
													className={`text-[10px] uppercase tracking-widest font-medium ${textMuted}`}>
													Cash on Delivery
												</p>
												<p
													className={`text-[13px] font-semibold ${mainProduct?.cash_on_delivery ? "text-emerald-500" : "text-red-400"}`}>
													{mainProduct?.cash_on_delivery
														? "Available"
														: "Not Available"}
												</p>
											</div>
										</div>
										<div className={badgeBase}>
											<div
												className={iconWrap(
													mainProduct?.refundable
														? "bg-emerald-500/15 text-emerald-500"
														: "bg-red-500/15 text-red-400",
												)}>
												<svg
													className='w-4 h-4'
													fill='none'
													viewBox='0 0 24 24'
													stroke='currentColor'>
													<path
														strokeLinecap='round'
														strokeLinejoin='round'
														strokeWidth={2}
														d='M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6'
													/>
												</svg>
											</div>
											<div className='flex-1'>
												<p
													className={`text-[10px] uppercase tracking-widest font-medium ${textMuted}`}>
													Return Policy
												</p>
												<p
													className={`text-[13px] font-semibold ${mainProduct?.refundable ? "text-emerald-500" : "text-red-400"}`}>
													{mainProduct?.refundable
														? "Refundable"
														: "Non-refundable"}
												</p>
											</div>
										</div>
										{mainProduct?.has_warranty === 1 && (
											<div className={badgeBase}>
												<div className={iconWrap("bg-primary/15 text-primary")}>
													<svg
														className='w-4 h-4'
														fill='none'
														viewBox='0 0 24 24'
														stroke='currentColor'>
														<path
															strokeLinecap='round'
															strokeLinejoin='round'
															strokeWidth={2}
															d='M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z'
														/>
													</svg>
												</div>
												<div className='flex-1'>
													<p
														className={`text-[10px] uppercase tracking-widest font-medium ${textMuted}`}>
														Warranty
													</p>
													<p className='text-[13px] font-semibold text-emerald-500'>
														Included
													</p>
												</div>
											</div>
										)}
										{mainProduct?.est_shipping_days && (
											<div className={badgeBase}>
												<div
													className={iconWrap(
														"bg-orange-500/15 text-orange-500",
													)}>
													<svg
														className='w-4 h-4'
														fill='none'
														viewBox='0 0 24 24'
														stroke='currentColor'>
														<path
															strokeLinecap='round'
															strokeLinejoin='round'
															strokeWidth={2}
															d='M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z'
														/>
													</svg>
												</div>
												<div className='flex-1'>
													<p
														className={`text-[10px] uppercase tracking-widest font-medium ${textMuted}`}>
														Est. Delivery
													</p>
													<p
														className={`text-[13px] font-semibold ${textColor}`}>
														{mainProduct.est_shipping_days} business days
													</p>
												</div>
											</div>
										)}
										{mainProduct?.tax > 0 && (
											<div className={badgeBase}>
												<div
													className={iconWrap(
														"bg-amber-500/15 text-amber-500",
													)}>
													<svg
														className='w-4 h-4'
														fill='none'
														viewBox='0 0 24 24'
														stroke='currentColor'>
														<path
															strokeLinecap='round'
															strokeLinejoin='round'
															strokeWidth={2}
															d='M9 14l6-6m-5.5.5h.01m4.99 5h.01M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16l3.5-2 3.5 2 3.5-2 3.5 2z'
														/>
													</svg>
												</div>
												<div className='flex-1'>
													<p
														className={`text-[10px] uppercase tracking-widest font-medium ${textMuted}`}>
														Tax
													</p>
													<p
														className={`text-[13px] font-semibold ${textColor}`}>
														{mainProduct.tax}
														{mainProduct?.tax_type === "percent"
															? "%"
															: "$"}{" "}
														{mainProduct?.tax_type === "percent"
															? "GST"
															: "flat"}
													</p>
												</div>
											</div>
										)}
										{mainProduct?.weight > 0 && (
											<div className={badgeBase}>
												<div
													className={iconWrap(
														"bg-slate-500/15 text-slate-500",
													)}>
													<svg
														className='w-4 h-4'
														fill='none'
														viewBox='0 0 24 24'
														stroke='currentColor'>
														<path
															strokeLinecap='round'
															strokeLinejoin='round'
															strokeWidth={2}
															d='M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3'
														/>
													</svg>
												</div>
												<div className='flex-1'>
													<p
														className={`text-[10px] uppercase tracking-widest font-medium ${textMuted}`}>
														Weight
													</p>
													<p
														className={`text-[13px] font-semibold ${textColor}`}>
														{mainProduct.weight} kg
													</p>
												</div>
											</div>
										)}
									</>
								);
							})()}
						</div>
						{/* Social Share */}
						<div
							className={`flex items-center gap-2.5 py-3 px-4 rounded-xl border ${
								darkMode
									? "border-[#2D1520] bg-[#1A0A12]"
									: "border-gray-200 bg-gray-50"
							}`}>
							<span
								className={`text-[11px] font-semibold uppercase tracking-wider ${textMuted}`}>
								Share
							</span>
							<div
								className={`w-px h-3 ${darkMode ? "bg-[#2D1520]" : "bg-gray-300"}`}
							/>
							{/* Facebook */}
							<a
								href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(typeof window !== "undefined" ? window.location.href : "")}`}
								target='_blank'
								rel='noopener noreferrer'
								className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors ${
									darkMode
										? "bg-[#1A0A12] border border-[#2D1520] hover:border-primary/40 text-gray-400 hover:text-blue-400"
										: "bg-gray-50 border border-gray-200 hover:border-primary/30 text-gray-500 hover:text-blue-600"
								}`}
								title='Share on Facebook'>
								<svg
									className='w-3.5 h-3.5'
									fill='currentColor'
									viewBox='0 0 24 24'>
									<path d='M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z' />
								</svg>
							</a>
							{/* X/Twitter */}
							<a
								href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(typeof window !== "undefined" ? window.location.href : "")}&text=${encodeURIComponent(product?.name || "")}`}
								target='_blank'
								rel='noopener noreferrer'
								className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors ${
									darkMode
										? "bg-[#1A0A12] border border-[#2D1520] hover:border-primary/40 text-gray-400 hover:text-white"
										: "bg-gray-50 border border-gray-200 hover:border-primary/30 text-gray-500 hover:text-black"
								}`}
								title='Share on X'>
								<svg
									className='w-3.5 h-3.5'
									fill='currentColor'
									viewBox='0 0 24 24'>
									<path d='M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z' />
								</svg>
							</a>
							{/* WhatsApp */}
							<a
								href={`https://wa.me/?text=${encodeURIComponent((product?.name || "") + " " + (typeof window !== "undefined" ? window.location.href : ""))}`}
								target='_blank'
								rel='noopener noreferrer'
								className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors ${
									darkMode
										? "bg-[#1A0A12] border border-[#2D1520] hover:border-primary/40 text-gray-400 hover:text-green-400"
										: "bg-gray-50 border border-gray-200 hover:border-primary/30 text-gray-500 hover:text-green-600"
								}`}
								title='Share on WhatsApp'>
								<svg
									className='w-3.5 h-3.5'
									fill='currentColor'
									viewBox='0 0 24 24'>
									<path d='M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z' />
								</svg>
							</a>
							{/* Copy Link */}
							<button
								onClick={() => {
									navigator.clipboard.writeText(window.location.href);
								}}
								className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors ${
									darkMode
										? "bg-[#1A0A12] border border-[#2D1520] hover:border-primary/40 text-gray-400 hover:text-primary"
										: "bg-gray-50 border border-gray-200 hover:border-primary/30 text-gray-500 hover:text-primary"
								}`}
								title='Copy link'>
								<svg
									className='w-3.5 h-3.5'
									fill='none'
									viewBox='0 0 24 24'
									stroke='currentColor'>
									<path
										strokeLinecap='round'
										strokeLinejoin='round'
										strokeWidth={2}
										d='M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z'
									/>
								</svg>
							</button>
						</div>
					</div>
				</div>
			</div>

			{/* ── Tabs: Description / Video / Reviews ── */}
			<div className={`max-w-7xl mx-auto px-4 md:px-6 pb-8 md:pb-12`}>
				{/* Tab buttons */}
				<div
					className={`flex gap-1 border-b mb-0 ${
						darkMode ? "border-[#2D1520]" : "border-gray-200"
					}`}>
					{(["description", "reviews"] as const).map((tab) => {
						const labels: Record<string, string> = {
							description: "Description",
							reviews: `Reviews${mainProduct?.reviews?.length > 0 ? ` (${mainProduct.reviews.length})` : ""}`,
						};
						return (
							<button
								key={tab}
								onClick={() => setActiveTab(tab)}
								className={`px-5 py-3 text-sm font-semibold border-b-2 -mb-px transition-colors ${
									activeTab === tab
										? darkMode
											? "border-primary text-primary"
											: "border-primary text-primary"
										: darkMode
											? "border-transparent text-gray-500 hover:text-gray-300"
											: "border-transparent text-gray-500 hover:text-gray-700"
								}`}>
								{labels[tab]}
							</button>
						);
					})}
				</div>

				{/* Tab Panels */}
				<div
					className={`rounded-b-xl border-x border-b p-5 md:p-8 ${
						darkMode
							? "border-[#2D1520] bg-[#0D0508]"
							: "border-gray-200 bg-white"
					}`}>
					{/* Description Tab */}
					{activeTab === "description" && (
						<div
							className={`prose prose-sm max-w-none product-description ${
								darkMode ? "prose-invert text-gray-300" : "text-gray-700"
							}`}
							dangerouslySetInnerHTML={{
								__html:
									product?.description || "<p>No description available.</p>",
							}}
						/>
					)}

					{/* Reviews Tab */}
					{activeTab === "reviews" && (
						<div className='space-y-6'>
							{/* Average Rating Summary */}
							{mainProduct?.reviews?.length > 0 && (
								<div
									className={`flex items-center gap-6 p-4 rounded-xl ${
										darkMode
											? "bg-[#1A0A12] border border-[#2D1520]"
											: "bg-gray-50 border border-gray-200"
									}`}>
									<div className='text-center'>
										<p
											className={`text-5xl font-bold ${
												darkMode ? "text-white" : "text-gray-900"
											}`}>
											{Number(mainProduct.rating || 0).toFixed(1)}
										</p>
										<div className='flex items-center justify-center gap-0.5 mt-1'>
											{[1, 2, 3, 4, 5].map((s) => (
												<svg
													key={s}
													className={`w-4 h-4 ${
														s <= Math.round(mainProduct.rating || 0)
															? "text-yellow-400 fill-yellow-400"
															: darkMode
																? "text-gray-700 fill-gray-700"
																: "text-gray-200 fill-gray-200"
													}`}
													viewBox='0 0 20 20'>
													<path d='M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z' />
												</svg>
											))}
										</div>
										<p className={`text-xs mt-1 ${textMuted}`}>
											{mainProduct.reviews.length} reviews
										</p>
									</div>
									<div className='flex-1 space-y-1'>
										{[5, 4, 3, 2, 1].map((star) => {
											const count = mainProduct.reviews.filter(
												(r: any) => r.rating === star,
											).length;
											const pct = mainProduct.reviews.length
												? Math.round((count / mainProduct.reviews.length) * 100)
												: 0;
											return (
												<div key={star} className='flex items-center gap-2'>
													<span className={`text-xs w-3 ${textMuted}`}>
														{star}
													</span>
													<svg
														className='w-3 h-3 text-yellow-400 fill-yellow-400'
														viewBox='0 0 20 20'>
														<path d='M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z' />
													</svg>
													<div
														className={`flex-1 h-1.5 rounded-full overflow-hidden ${
															darkMode ? "bg-gray-800" : "bg-gray-200"
														}`}>
														<div
															className='h-full bg-yellow-400 rounded-full'
															style={{ width: `${pct}%` }}
														/>
													</div>
													<span
														className={`text-xs w-6 text-right ${textMuted}`}>
														{count}
													</span>
												</div>
											);
										})}
									</div>
								</div>
							)}

							{/* Review List */}
							{mainProduct?.reviews?.length > 0 ? (
								mainProduct.reviews.map((review: any) => (
									<div
										key={review.id}
										className={`flex gap-4 pb-6 border-b last:border-0 ${
											darkMode ? "border-[#2D1520]" : "border-gray-100"
										}`}>
										{/* Avatar */}
										<div className='flex-shrink-0'>
											{review.custom_reviewer_image ? (
												<img
													src={`${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${review.custom_reviewer_image}`}
													alt={review.custom_reviewer_name || "Reviewer"}
													className='w-10 h-10 rounded-full object-cover'
													onError={(e) => {
														(e.target as HTMLImageElement).src =
															"/assets/img/placeholder.jpg";
													}}
												/>
											) : (
												<div
													className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold ${
														darkMode
															? "bg-primary/20 text-primary"
															: "bg-primary/10 text-primary"
													}`}>
													{(review.custom_reviewer_name ||
														"U")[0].toUpperCase()}
												</div>
											)}
										</div>
										{/* Content */}
										<div className='flex-1 min-w-0'>
											<div className='flex items-center justify-between gap-2 mb-1'>
												<div className='flex items-center gap-2'>
													<p className={`text-sm font-semibold ${textColor}`}>
														{review.custom_reviewer_name || "Anonymous"}
													</p>
													{review.order_id && (
														<span className='inline-flex items-center gap-0.5 text-[10px] font-semibold text-emerald-500'>
															<svg
																className='w-3 h-3'
																fill='currentColor'
																viewBox='0 0 20 20'>
																<path
																	fillRule='evenodd'
																	d='M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z'
																	clipRule='evenodd'
																/>
															</svg>
															Verified Purchase
														</span>
													)}
												</div>
												<p className={`text-xs ${textMuted}`}>
													{new Date(review.created_at).toLocaleDateString(
														"en-US",
														{ year: "numeric", month: "short", day: "numeric" },
													)}
												</p>
											</div>
											<div className='flex items-center gap-0.5 mb-2'>
												{[1, 2, 3, 4, 5].map((s) => (
													<svg
														key={s}
														className={`w-3.5 h-3.5 ${
															s <= review.rating
																? "text-yellow-400 fill-yellow-400"
																: darkMode
																	? "text-gray-700 fill-gray-700"
																	: "text-gray-200 fill-gray-200"
														}`}
														viewBox='0 0 20 20'>
														<path d='M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z' />
													</svg>
												))}
											</div>
											<p className={`text-sm leading-relaxed ${textMuted}`}>
												{review.comment}
											</p>
											{/* Review Photo */}
											{review.photos && (
												<div className='mt-3'>
													<img
														src={`${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${review.photos}`}
														alt='Review photo'
														className='h-20 w-20 object-cover rounded-lg border cursor-pointer hover:opacity-90'
														onError={(e) => {
															(e.target as HTMLImageElement).style.display =
																"none";
														}}
													/>
												</div>
											)}
										</div>
									</div>
								))
							) : (
								<p className={`text-sm text-center py-8 ${textMuted}`}>
									No reviews yet.
								</p>
							)}
						</div>
					)}
				</div>
			</div>

			{/* Related Products Section */}
			{categoryProduct?.length > 0 && (
				<div className='max-w-7xl mx-auto px-4 md:px-6 py-8 md:py-12'>
					<div className='flex items-center justify-between mb-6'>
						<h2 className={`text-xl md:text-2xl font-bold ${textColor}`}>
							Related Products
						</h2>
						<div className='flex gap-2'>
							<button
								ref={prevRef}
								className={`w-9 h-9 rounded-full flex items-center justify-center border transition-all ${
									darkMode
										? "bg-primary/20 border-primary/40 text-primary-100 hover:bg-primary/30"
										: "bg-white border-gray-200 text-gray-700 hover:bg-gray-50 shadow-sm"
								}`}>
								‹
							</button>
							<button
								ref={nextRef}
								className={`w-9 h-9 rounded-full flex items-center justify-center border transition-all ${
									darkMode
										? "bg-primary text-white border-primary hover:bg-primary/80"
										: "bg-primary text-white border-primary hover:bg-primary/90 shadow-sm shadow-primary/25"
								}`}>
								›
							</button>
						</div>
					</div>

					<Swiper
						modules={[Navigation, Autoplay]}
						spaceBetween={16}
						loop={true}
						autoplay={{
							delay: 3500,
							disableOnInteraction: false,
						}}
						navigation={{
							prevEl: prevRef.current,
							nextEl: nextRef.current,
						}}
						onBeforeInit={(swiper) => {
							if (
								swiper.params.navigation &&
								typeof swiper.params.navigation !== "boolean"
							) {
								swiper.params.navigation.prevEl = prevRef.current;
								swiper.params.navigation.nextEl = nextRef.current;
							}
						}}
						breakpoints={{
							320: { slidesPerView: 1 },
							640: { slidesPerView: 2 },
							768: { slidesPerView: 3 },
							1024: { slidesPerView: 4 },
						}}
						className='[&_.swiper-wrapper]:items-stretch [&_.swiper-slide]:h-auto'>
						{categoryProduct?.map((p: any, index: number) => (
							<SwiperSlide key={p.id} className='h-auto'>
								<div className='h-full'>
									<ProductCard product={p} darkMode={darkMode} idx={index} />
								</div>
							</SwiperSlide>
						))}
					</Swiper>
				</div>
			)}

			{/* Video Fullscreen Modal */}
			{showVideoModal &&
				mainProduct?.video_link &&
				(() => {
					const embedUrl = getVideoEmbedUrl(
						mainProduct.video_provider,
						mainProduct.video_link,
					);
					return (
						<div
							className='fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-[60] p-4'
							onClick={() => setShowVideoModal(false)}>
							<div
								className='relative w-full max-w-4xl'
								onClick={(e) => e.stopPropagation()}>
								<button
									onClick={() => setShowVideoModal(false)}
									className='absolute -top-12 right-0 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors backdrop-blur-sm'>
									<svg
										className='w-6 h-6 text-white'
										fill='none'
										viewBox='0 0 24 24'
										stroke='currentColor'>
										<path
											strokeLinecap='round'
											strokeLinejoin='round'
											strokeWidth={2}
											d='M6 18L18 6M6 6l12 12'
										/>
									</svg>
								</button>
								{embedUrl ? (
									<div
										className='relative w-full rounded-xl overflow-hidden'
										style={{ paddingBottom: "56.25%" }}>
										<iframe
											src={embedUrl}
											className='absolute inset-0 w-full h-full'
											frameBorder='0'
											allow='autoplay; fullscreen; picture-in-picture'
											allowFullScreen
											title={product?.name || "Product Video"}
										/>
									</div>
								) : (
									<p className='text-white text-center py-10'>
										Video not available.
									</p>
								)}
							</div>
						</div>
					);
				})()}

			{/* Image Magnified View */}
			{showMagnifiedView && (
				<div
					className='fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-[60] p-4'
					onClick={() => setShowMagnifiedView(false)}>
					<div className='relative max-w-6xl w-full h-full flex items-center justify-center'>
						{/* Close Button */}
						<button
							onClick={() => setShowMagnifiedView(false)}
							className='absolute top-4 right-4 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors z-10 backdrop-blur-sm'>
							<svg
								className='w-6 h-6 text-white'
								fill='none'
								viewBox='0 0 24 24'
								stroke='currentColor'>
								<path
									strokeLinecap='round'
									strokeLinejoin='round'
									strokeWidth={2}
									d='M6 18L18 6M6 6l12 12'
								/>
							</svg>
						</button>

						{/* Image Counter */}
						<div className='absolute top-4 left-4 px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm text-white text-sm font-medium'>
							{(product?.photos ?? activeVariant?.images ?? []).findIndex(
								(img: string) => img === activeImage,
							) + 1}{" "}
							/ {(product?.photos ?? activeVariant?.images ?? []).length}
						</div>

						{/* Magnified Image */}
						<div
							className='relative w-full h-full flex items-center justify-center'
							onClick={(e) => e.stopPropagation()}>
							<img
								src={activeImage}
								alt={slug as string}
								className='max-w-full max-h-full object-contain'
								onError={(e) => {
									(e.target as HTMLImageElement).src =
										"/assets/img/placeholder.jpg";
								}}
							/>
						</div>

						{/* Navigation Arrows */}
						{(product?.photos ?? activeVariant?.images ?? []).length > 1 && (
							<>
								<button
									onClick={(e) => {
										e.stopPropagation();
										const images =
											product?.photos ?? activeVariant?.images ?? [];
										const currentIndex = images.findIndex(
											(img: string) => img === activeImage,
										);
										const prevIndex =
											currentIndex > 0 ? currentIndex - 1 : images.length - 1;
										setActiveImage(images[prevIndex]);
									}}
									className='absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors backdrop-blur-sm'>
									<svg
										className='w-6 h-6 text-white'
										fill='none'
										viewBox='0 0 24 24'
										stroke='currentColor'>
										<path
											strokeLinecap='round'
											strokeLinejoin='round'
											strokeWidth={2}
											d='M15 19l-7-7 7-7'
										/>
									</svg>
								</button>
								<button
									onClick={(e) => {
										e.stopPropagation();
										const images =
											product?.photos ?? activeVariant?.images ?? [];
										const currentIndex = images.findIndex(
											(img: string) => img === activeImage,
										);
										const nextIndex =
											currentIndex < images.length - 1 ? currentIndex + 1 : 0;
										setActiveImage(images[nextIndex]);
									}}
									className='absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors backdrop-blur-sm'>
									<svg
										className='w-6 h-6 text-white'
										fill='none'
										viewBox='0 0 24 24'
										stroke='currentColor'>
										<path
											strokeLinecap='round'
											strokeLinejoin='round'
											strokeWidth={2}
											d='M9 5l7 7-7 7'
										/>
									</svg>
								</button>
							</>
						)}
					</div>
				</div>
			)}

			{/* Add to Cart Popup */}
			{showPopup && (
				<div className='fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-3 sm:p-4 overflow-y-auto'>
					<div
						className={`w-full max-w-md sm:max-w-lg rounded-2xl shadow-xl p-5 sm:p-6 text-center relative max-h-[85vh] overflow-y-auto overscroll-contain ${
							darkMode ? "bg-[#1A0A12] border border-[#2D1520]" : "bg-white border border-gray-200"
						}`}>
						<button
							onClick={() => setShowPopup(false)}
							className={`absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
								darkMode
									? "text-gray-400 hover:bg-[#2D1520] hover:text-white"
									: "text-gray-400 hover:bg-gray-100 hover:text-gray-700"
							} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40`}
							aria-label='Close'>
							✕
						</button>
						<div
							className={`inline-flex items-center gap-2 px-4 py-2 rounded-full mb-4 ${
								darkMode
									? "bg-emerald-500/20 text-emerald-400"
									: "bg-emerald-50 text-emerald-600"
							}`}>
							<svg
								className='w-4 h-4'
								fill='none'
								viewBox='0 0 24 24'
								stroke='currentColor'>
								<path
									strokeLinecap='round'
									strokeLinejoin='round'
									strokeWidth={3}
									d='M5 13l4 4L19 7'
								/>
							</svg>
							<span className='text-sm font-semibold'>Added to cart</span>
						</div>
						<div
							className={`flex flex-col sm:flex-row sm:items-center items-start gap-3 sm:gap-4 p-4 rounded-xl mb-6 ${
								darkMode ? "bg-[#0D0508]" : "bg-gray-50"
							}`}>
							{activeImage ? (
								<img
									src={activeImage}
									alt={slug as string}
									className={`w-16 h-16 sm:w-20 sm:h-20 rounded-xl object-contain flex-shrink-0 ${
										darkMode
											? "bg-black border border-[#2D1520]"
											: "bg-white border border-gray-200"
									}`}
									onError={(e) => {
										(e.target as HTMLImageElement).src =
											"/assets/img/placeholder.jpg";
									}}
								/>
							) : (
								<div
									className={`w-16 h-16 sm:w-20 sm:h-20 rounded-xl flex items-center justify-center text-xs flex-shrink-0 ${
										darkMode
											? "bg-[#2D1520] text-gray-500"
											: "bg-gray-200 text-gray-400"
									}`}>
									No Image
								</div>
							)}
							<div className='text-left flex-1'>
								<h4 className={`font-medium text-sm mb-1 ${textColor}`}>
									{product?.name}
								</h4>
								<p
									className={`font-black text-xl ${
										darkMode ? "text-primary-300" : "text-primary"
									}`}>
									${(finalPrice * (stockQty > qty ? qty : stockQty)).toFixed(2)}
								</p>
								<p className={`text-xs mt-1 ${textMuted}`}>
									Quantity: {stockQty > qty ? qty : stockQty}
								</p>
								{(availableColors.length > 0 || availableSizes.length > 0) && (
									<p className={`text-xs ${textMuted}`}>
										{selectedColor}
										{selectedSize ? ` - ${selectedSize}` : ""}
									</p>
								)}
							</div>
						</div>
						{finalPrice > 0 && (
							<div
								className={`mb-6 rounded-xl border p-3 sm:p-4 ${
									darkMode
										? "border-[#2D1520] bg-[#0D0508]"
										: "border-gray-200 bg-white"
								}`}>
								<div className='grid grid-cols-2 gap-2 text-xs'>
									<div className={`flex items-center justify-between gap-2 ${textMuted}`}>
										<span className='uppercase tracking-widest font-semibold'>Unit</span>
										<span className={darkMode ? "text-primary-300 font-bold" : "text-primary font-bold"}>
											${finalPrice.toFixed(2)}
										</span>
									</div>
									<div className={`flex items-center justify-between gap-2 ${textMuted}`}>
										<span className='uppercase tracking-widest font-semibold'>Stock</span>
										<span className={darkMode ? "text-primary-100 font-bold" : "text-text-secondary font-bold"}>
											{stockQty ?? 0}
										</span>
									</div>
									<div className={`flex items-center justify-between gap-2 ${textMuted}`}>
										<span className='uppercase tracking-widest font-semibold'>Qty</span>
										<span className={darkMode ? "text-primary-100 font-bold" : "text-text-secondary font-bold"}>
											{effectiveQty}
										</span>
									</div>
									<div className={`flex items-center justify-between gap-2 ${textMuted}`}>
										<span className='uppercase tracking-widest font-semibold'>Subtotal</span>
										<span className={darkMode ? "text-primary-300 font-black" : "text-primary font-black"}>
											${subtotal.toFixed(2)}
										</span>
									</div>
								</div>

								{discountAmount > 0 && (
									<div className='mt-2 text-xs'>
										<span className={`font-semibold ${darkMode ? "text-success" : "text-success"}`}>
											You save ${totalSavings.toFixed(2)}
										</span>
										<span className={`ml-1 ${textMuted}`}>
											({effectiveQty} × ${discountAmount.toFixed(2)})
									</span>
									</div>
								)}

								{typeof stockQty === "number" && typeof qty === "number" && qty > stockQty && (
									<p className={`mt-2 text-xs ${darkMode ? "text-amber-400" : "text-amber-700"}`}>
										Only {stockQty} available — quantity adjusted.
									</p>
								)}
							</div>
						)}
						<div className='flex flex-col sm:flex-row gap-3'>
							<button
								onClick={() => setShowPopup(false)}
								title='Continue Shopping'
								aria-label='Continue Shopping'
								className={`flex-1 px-6 py-3 rounded-full border font-semibold transition-all active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 inline-flex items-center justify-center ${
									darkMode
										? "border-primary/30 text-white hover:bg-primary/10"
										: "border-gray-200 text-gray-700 hover:bg-gray-50"
								}`}>
								<ArrowLeft size={18} />
								<span className='sr-only'>Continue Shopping</span>
							</button>
							<Link
								href='/cart'
								title='View Cart'
								aria-label='View Cart'
								className='flex-1 px-6 py-3 bg-primary text-white rounded-full font-semibold hover:bg-primary/90 transition-all hover:shadow-lg hover:shadow-primary/20 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 inline-flex items-center justify-center'>
								<ShoppingCart size={18} />
								<span className='sr-only'>View Cart</span>
							</Link>
						</div>
					</div>
				</div>
			)}

			<Footer darkMode={darkMode} />
		</div>
	);
}
