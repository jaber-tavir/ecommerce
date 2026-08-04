import {
	Heart,
	Star,
	ShoppingCart,
	ShieldCheck,
	Truck,
	BadgeCheck,
	Zap,
} from "lucide-react";
import Link from "next/link";
import { useState, useEffect } from "react";
import { useCartStore } from "../../../../store/cartStore";
import { useWishlistStore } from "../../../../store/wishlistStore";
import { toast } from "react-hot-toast";
import { getCookie } from "cookies-next";
import Swal from "sweetalert2";

// Parse unique color names from skuCode like "LightCoral-XS" → "LightCoral"
function parseVariantColors(items = []) {
	const seen = new Set();
	return items
		.map((item) => {
			const parts = item.skuCode?.split("-") ?? [];
			return parts[0] ?? null;
		})
		.filter((c) => c && !seen.has(c) && seen.add(c));
}

const COLOR_MAP = {
	lightcoral: "#F08080",
	red: "#EF4444",
	blue: "#3B82F6",
	green: "#22C55E",
	black: "#1F2937",
	white: "#F9FAFB",
	yellow: "#FBBF24",
	pink: "#EC4899",
	purple: "#A855F7",
	orange: "#F97316",
	gray: "#9CA3AF",
	grey: "#9CA3AF",
	navy: "#1E3A5F",
	beige: "#D2B48C",
	brown: "#92400E",
};

function getColorHex(name) {
	return COLOR_MAP[name?.toLowerCase()] ?? null;
}

export default function ProductCard({
	product,
	darkMode,
	idx,
	is_fav = false,
}) {
	const [oldPrice, setOldPrice] = useState(0);
	const [finalPrice, setFinalPrice] = useState(0);
	const [discountAmount, setDiscountAmount] = useState(0);
	const [isFlashDealActive, setIsFlashDealActive] = useState(false);
	const [isDiscountActive, setIsDiscountActive] = useState(false);
	const [userData, setUserData] = useState(null);
	const [isInCart, setIsInCart] = useState(false);
	const [justAdded, setJustAdded] = useState(false);

	// ── Wishlist store (shared across all cards — one fetch total) ──
	const fetchWishlist = useWishlistStore((s) => s.fetchWishlist);
	const addToWishlist = useWishlistStore((s) => s.addToWishlist);
	const removeFromWishlist = useWishlistStore((s) => s.removeFromWishlist);
	const wishlistIds = useWishlistStore((s) => s.ids);

	const baseProduct = product?.product;
	const items = product?.items ?? [];
	const variantColors = parseVariantColors(items);
	const reviewCount = baseProduct?.reviews?.length ?? 0;
	const isOutOfStock = (items[0]?.stock?.stock ?? 1) <= 0;
	const isTodaysDeal = !!baseProduct?.todays_deal;
	const hasWarranty = !!baseProduct?.has_warranty;
	const isCOD = !!baseProduct?.cash_on_delivery;
	const isRefundable = !!baseProduct?.refundable;
	const shopName = baseProduct?.user?.shop?.name;
	const brandName = baseProduct?.brand?.name;
	const estDays = baseProduct?.est_shipping_days;
	const shippingType = baseProduct?.shipping_type;
	const numSale = baseProduct?.num_of_sale ?? 0;

	const lowestPrice = items.length ? Math.min(...items.map((i) => i.price)) : 0;
	const now = Math.floor(Date.now() / 1000);

	const calculatePrice = () => {
		if (!baseProduct) return;
		const price = lowestPrice;
		let discount = 0,
			flashActive = false,
			discountActive = false;

		if (
			baseProduct?.flashDeal?.flash?.start_date &&
			baseProduct?.flashDeal?.flash?.end_date
		) {
			const s = Math.floor(
				new Date(baseProduct.flashDeal.flash.start_date).getTime() / 1000,
			);
			const e = Math.floor(
				new Date(baseProduct.flashDeal.flash.end_date).getTime() / 1000,
			);
			if (now >= s && now <= e) {
				flashActive = true;
				if (baseProduct.flashDeal.discount > 0)
					discount =
						baseProduct.flashDeal.discount_type === "percent"
							? (price * baseProduct.flashDeal.discount) / 100
							: baseProduct.flashDeal.discount;
			}
		}
		if (
			!flashActive &&
			baseProduct?.discount_start_date &&
			baseProduct?.discount_end_date
		) {
			const dS = Math.floor(
				new Date(baseProduct.discount_start_date).getTime(),
			);
			const dE = Math.floor(new Date(baseProduct.discount_end_date).getTime());
			if (now >= dS && now <= dE) {
				discountActive = true;
				if (baseProduct.discount > 0)
					discount =
						baseProduct.discount_type === "percent"
							? (price * baseProduct.discount) / 100
							: baseProduct.discount;
			}
		}

		let fPrice = Math.max(price - discount, 0);
		setOldPrice(price);
		setFinalPrice(parseFloat(fPrice.toFixed(2)));
		setDiscountAmount(parseFloat(discount.toFixed(2)));
		setIsFlashDealActive(flashActive);
		setIsDiscountActive(discountActive);
	};

	const checkCartStatus = () => {
		const { items: ci } = useCartStore.getState();
		setIsInCart(
			ci.some(
				(c) =>
					c.product_id === baseProduct?.id && c.variant_id === items[0]?.id,
			),
		);
	};

	useEffect(() => {
		calculatePrice();
		checkCartStatus();
	}, [product]);

	useEffect(() => {
		const login_user = getCookie("loginUser");
		try {
			setUserData(login_user ? JSON.parse(login_user) : null);
		} catch {
			setUserData(null);
		}
		// Trigger shared wishlist fetch — no-op if already fetched
		fetchWishlist();
	}, []);

	// Derive from store — no local state needed
	const isFavorite = wishlistIds.has(baseProduct?.id ?? -1);

	const toggleFavorite = async () => {
		const login_user = getCookie("loginUser");
		const token = getCookie("token");
		if (!login_user || !token) return toast.error("Please login first");
		let parsedUser;
		try {
			parsedUser = JSON.parse(login_user);
		} catch {
			return toast.error("Please login first");
		}
		if (parsedUser?.user_type !== "customer")
			return toast.error("Please login as a customer");
		if (!baseProduct?.id) return;

		if (isFavorite) {
			const confirmed = await Swal.fire({
				title: "Remove from wishlist?",
				icon: "warning",
				showCancelButton: true,
				confirmButtonText: "Remove",
				cancelButtonText: "Cancel",
			});
			if (!confirmed.isConfirmed) return;
			const msg = await removeFromWishlist(baseProduct.id);
			toast.success(msg);
		} else {
			const msg = await addToWishlist(baseProduct.id);
			toast.success(msg);
		}
	};

	const getItemFromCart = (pid, vid) => {
		const { items: ci } = useCartStore.getState();
		return ci.find((c) =>
			vid !== undefined && c.variant_id !== vid ? false : c.product_id === pid,
		);
	};

	const addToCartHandler = (e) => {
		e.preventDefault();
		e.stopPropagation();
		const stock_qty = items[0]?.stock?.stock ?? 0;
		if (stock_qty <= 0) return toast.error("Out of stock!");
		const { addToCart } = useCartStore.getState();
		const cartItem = getItemFromCart(baseProduct.id, items[0]?.id);
		if ((cartItem?.quantity ?? 0) + 1 > stock_qty)
			return toast.error("No more stock available!");
		addToCart({
			seller_id: baseProduct?.user_id ?? 0,
			product_id: baseProduct.id,
			category_id: baseProduct?.category_id,
			variant_id: items[0]?.id || baseProduct.single_product_varinat_id,
			name: items[0]?.item_name || baseProduct.name,
			price: finalPrice || lowestPrice,
			brand_name: brandName ?? "",
			quantity: 1,
			weight: baseProduct.weight,
			variant: items[0]?.item_name,
			shipping_type: baseProduct.shipping_type,
			image: baseProduct?.thumbnail_img,
		});
		setIsInCart(true);
		setJustAdded(true);
		setTimeout(() => setJustAdded(false), 2000);
		toast.success("Added to cart!");
	};

	const hasDiscount = discountAmount > 0;
	const displayPrice = finalPrice || lowestPrice;
	const discountPercent =
		hasDiscount && oldPrice > 0
			? Math.round((discountAmount / oldPrice) * 100)
			: 0;
	const ratingValue = parseFloat(baseProduct?.rating ?? 0);

	// ── Theme tokens ──
	const card = darkMode
		? "bg-[#1e0d16] border-[#3a1528] hover:border-primary/60 hover:shadow-2xl hover:shadow-primary/15"
		: "bg-white border-border/50 hover:border-primary/35 hover:shadow-xl hover:shadow-primary/8";
	const imgBg = darkMode ? "bg-[#2a1020]" : "bg-[#faf5f8]";
	const textTitle = darkMode
		? "text-primary-100 group-hover/card:text-primary-300"
		: "text-text-secondary group-hover/card:text-primary";
	const textMuted = darkMode ? "text-theme-gray" : "text-text-muted";
	const textPrice = darkMode ? "text-primary-300" : "text-primary";
	const textOld = darkMode ? "text-theme-gray/70" : "text-text-muted/80";
	const divider = darkMode ? "border-white/5" : "border-border/30";
	const infoBg = darkMode ? "bg-[#1e0d16]" : "bg-white";
	const microBadge = darkMode
		? "bg-primary/15 text-primary-100 border-primary/25 hover:bg-primary/25"
		: "bg-primary-50/80 text-primary border-primary/15 hover:bg-primary-50";

	return (
		<article
			className={`group/card relative flex flex-col h-full overflow-hidden rounded-2xl border transition-all duration-300 ease-out hover:-translate-y-1 ${card}`}>
			{/* ── Image Zone ── */}
			<Link
				href={`/product-details/${baseProduct?.slug}`}
				className='block relative flex-shrink-0'>
				{/* ── Badges top-left ── */}
				<div className='absolute top-2.5 left-2.5 z-20 flex flex-col gap-1 pointer-events-none'>
					{isFlashDealActive && (
						<span className='inline-flex items-center gap-1 pl-1.5 pr-2 py-[3px] text-[9px] font-black text-white bg-error rounded-full leading-none shadow-lg shadow-error/40 tracking-wide'>
							<Zap size={8} className='fill-white' />
							FLASH
						</span>
					)}
					{!isFlashDealActive && isTodaysDeal && (
						<span className='inline-flex items-center px-2 py-[3px] text-[9px] font-black text-white bg-warning rounded-full leading-none shadow-lg shadow-warning/40 tracking-wide'>
							HOT
						</span>
					)}
					{discountPercent > 0 && (
						<span
							className={`px-2 py-[3px] text-[9px] font-black text-white rounded-full leading-none shadow-md tracking-wide ${isFlashDealActive ? "bg-error/90" : "bg-warning/90"}`}>
							-{discountPercent}%
						</span>
					)}
				</div>

				{/* ── Wishlist top-right ── */}
				<button
					className={`absolute top-2.5 right-2.5 z-20 w-8 h-8 rounded-full flex items-center justify-center
                        transition-all duration-200 hover:scale-115 active:scale-95 shadow-sm
                        ${
													isFavorite
														? "bg-red-500 text-white shadow-red-400/40 shadow-md"
														: darkMode
															? "bg-white/10 backdrop-blur-md text-white/60 border border-white/10 hover:bg-red-500/90 hover:text-white hover:border-transparent"
															: "bg-white/80 backdrop-blur-sm text-text-muted border border-border/40 hover:bg-red-500 hover:text-white hover:border-transparent shadow-sm"
												}`}
					onClick={(e) => {
						e.preventDefault();
						e.stopPropagation();
						toggleFavorite();
					}}
					aria-label={isFavorite ? "Remove from wishlist" : "Add to wishlist"}>
					<Heart
						size={13}
						className={isFavorite ? "fill-white" : ""}
						strokeWidth={2}
					/>
				</button>

				{/* ── Product image ── */}
				<div
					className={`relative w-full aspect-[4/4] overflow-hidden ${imgBg}`}>
					{isOutOfStock && (
						<div className='absolute inset-0 z-10 bg-black/50 backdrop-blur-[2px] flex items-center justify-center'>
							<span className='px-4 py-1.5 bg-gray-900/90 text-white text-[10px] font-black uppercase rounded-full tracking-[0.15em] border border-white/10'>
								Sold Out
							</span>
						</div>
					)}
					<img
						src={
							baseProduct?.thumbnail_img
								? `${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${baseProduct.thumbnail_img}`
								: "/assets/img/placeholder.jpg"
						}
						alt={baseProduct?.name}
						className={`w-full h-full object-contain p-4 transition-transform duration-500 ease-out group-hover/card:scale-108 rounded-full
                            ${isOutOfStock ? "opacity-35 grayscale" : ""}`}
					/>

					{/* Bottom gradient + cart CTA */}
					{!isOutOfStock && (
						<>
							{/* Gradient fade */}
							<div
								className={`absolute inset-x-0 bottom-0 h-16 pointer-events-none transition-opacity duration-300
                                opacity-0 group-hover/card:opacity-100
                                ${
																	darkMode
																		? "bg-gradient-to-t from-[#1e0d16]/95 to-transparent"
																		: "bg-gradient-to-t from-white/95 to-transparent"
																}`}
							/>
							{/* CTA bar */}
							<div className='absolute inset-x-0 bottom-0 translate-y-full group-hover/card:translate-y-0 transition-transform duration-250 ease-out z-10'>
								{items.length > 1 ? (
									<Link
										href={`/product-details/${baseProduct?.slug}`}
										className={`flex items-center justify-center gap-2 py-2.5 text-[11px] font-bold tracking-wide
                                            ${
																							darkMode
																								? "bg-primary/90 text-white hover:bg-primary"
																								: "bg-primary text-white hover:bg-primary-hover"
																						}`}>
										<ShoppingCart size={12} strokeWidth={2.5} />
										{items.length} variants — Choose
									</Link>
								) : (
									<button
										onClick={addToCartHandler}
										disabled={justAdded}
										className={`w-full flex items-center justify-center gap-2 py-2.5 text-[11px] font-bold tracking-wide transition-all duration-200
                                            ${
																							justAdded
																								? "bg-success text-white"
																								: isInCart
																									? "bg-success/85 text-white hover:bg-success"
																									: "bg-primary text-white hover:bg-primary-hover active:scale-[0.99]"
																						}`}>
										{justAdded ? (
											<>
												<svg
													className='w-3.5 h-3.5'
													fill='none'
													viewBox='0 0 24 24'
													stroke='currentColor'
													strokeWidth={3}>
													<path
														strokeLinecap='round'
														strokeLinejoin='round'
														d='M5 13l4 4L19 7'
													/>
												</svg>
												Added to Cart!
											</>
										) : isInCart ? (
											<>
												<ShoppingCart size={12} strokeWidth={2.5} />
												In Cart
											</>
										) : (
											<>
												<ShoppingCart size={12} strokeWidth={2.5} />
												Add to Cart
											</>
										)}
									</button>
								)}
							</div>
						</>
					)}
				</div>
			</Link>

			{/* ── Info Section ── */}
			<Link
				href={`/product-details/${baseProduct?.slug}`}
				className={`flex flex-col flex-1 px-3 pt-2.5 pb-3 gap-2 ${infoBg}`}>
				{/* Brand + Shop row */}
				{(brandName || shopName) && (
					<div className='flex items-center gap-1.5 min-h-[16px]'>
						{brandName && (
							<span
								className={`text-[10px] font-bold uppercase tracking-wider truncate max-w-[55%]
                                ${darkMode ? "text-primary-300" : "text-primary"}`}>
								{brandName}
							</span>
						)}
						{brandName && shopName && (
							<span className={`text-[10px] ${textMuted} opacity-40`}>·</span>
						)}
						{shopName && (
							<span
								className={`text-[10px] truncate flex items-center gap-0.5 min-w-0 ${textMuted}`}>
								<BadgeCheck
									size={10}
									className={
										darkMode
											? "text-primary-300 flex-shrink-0"
											: "text-primary flex-shrink-0"
									}
								/>
								<span className='truncate'>{shopName}</span>
							</span>
						)}
					</div>
				)}

				{/* Product title */}
				<h3
					className={`text-[13px] leading-[18px] line-clamp-2 min-h-[36px] font-medium transition-colors duration-150 ${textTitle}`}>
					{baseProduct?.name}
				</h3>

				{/* Rating + sold */}
				<div className='flex items-center gap-2'>
					<div className='flex items-center gap-[2px]'>
						{[...Array(5)].map((_, i) => {
							const filled = i < Math.floor(ratingValue);
							const half = !filled && i < ratingValue;
							return (
								<Star
									key={i}
									size={11}
									className={`transition-colors ${
										filled
											? "text-warning fill-warning"
											: half
												? "text-warning fill-warning opacity-50"
												: darkMode
													? "text-white/10 fill-white/10"
													: "text-border/60 fill-border/60"
									}`}
								/>
							);
						})}
					</div>
					{ratingValue > 0 && (
						<span
							className={`text-[10px] font-semibold ${darkMode ? "text-warning/90" : "text-warning"}`}>
							{ratingValue.toFixed(1)}
						</span>
					)}
					<span className={`text-[10px] ${textMuted}`}>
						{reviewCount > 0
							? `${reviewCount} review${reviewCount !== 1 ? "s" : ""}`
							: "No reviews"}
					</span>
					{numSale > 0 && (
						<span className={`text-[10px] ml-auto font-medium ${textMuted}`}>
							{numSale >= 1000 ? `${(numSale / 1000).toFixed(1)}k` : numSale}{" "}
							sold
						</span>
					)}
				</div>

				{/* Color swatches */}
				{variantColors.length > 0 && (
					<div className='flex items-center gap-2'>
						<div className='flex items-center gap-[5px]'>
							{variantColors.slice(0, 6).map((color) => (
								<span
									key={color}
									title={color}
									className='w-[14px] h-[14px] rounded-full border-2 border-white shadow ring-1 ring-black/10 flex-shrink-0 transition-transform hover:scale-125'
									style={{ backgroundColor: getColorHex(color) ?? "#d1d5db" }}
								/>
							))}
							{variantColors.length > 6 && (
								<span
									className={`text-[9px] font-medium px-1.5 py-0.5 rounded-full border ${microBadge}`}>
									+{variantColors.length - 6}
								</span>
							)}
						</div>
						<span className={`text-[10px] font-medium ${textMuted}`}>
							{items.length} option{items.length !== 1 ? "s" : ""}
						</span>
					</div>
				)}

				{/* Divider */}
				<div className={`border-t ${divider}`} />

				{/* Price block */}
				<div className='flex items-end justify-between gap-2'>
					<div className='flex items-baseline gap-1.5 min-w-0'>
						<span
							className={`text-[19px] font-black leading-none tracking-tight ${textPrice}`}>
							${displayPrice}
						</span>
						{hasDiscount && (
							<span
								className={`text-[11px] line-through font-normal ${textOld}`}>
								${oldPrice}
							</span>
						)}
					</div>
					{discountAmount > 0 && (
						<span className='flex-shrink-0 text-[9px] font-bold text-success bg-success/10 border border-success/20 px-2 py-0.5 rounded-full whitespace-nowrap'>
							Save ${discountAmount}
						</span>
					)}
				</div>

				{/* Meta badges row */}
				<div className='flex flex-wrap items-center gap-1.5 mt-0.5'>
					{shippingType === "free" ? (
						<span className='inline-flex items-center gap-1 text-[9px] font-bold text-success bg-success/10 border border-success/20 px-2 py-[3px] rounded-full'>
							<Truck size={8} strokeWidth={2.5} />
							Free Ship
						</span>
					) : estDays ? (
						<span
							className={`inline-flex items-center gap-1 text-[9px] font-medium px-2 py-[3px] rounded-full border ${microBadge}`}>
							<Truck size={8} strokeWidth={2.5} />~{estDays}d
						</span>
					) : null}

					{hasWarranty && (
						<span
							className={`inline-flex items-center gap-1 text-[9px] font-medium px-2 py-[3px] rounded-full border ${microBadge}`}>
							<ShieldCheck size={8} strokeWidth={2.5} />
							Warranty
						</span>
					)}
					{isCOD && (
						<span
							className={`text-[9px] font-medium px-2 py-[3px] rounded-full border ${microBadge}`}>
							COD
						</span>
					)}
					{isRefundable && (
						<span
							className={`text-[9px] font-medium px-2 py-[3px] rounded-full border ${microBadge}`}>
							Returns
						</span>
					)}
				</div>
			</Link>
		</article>
	);
}
