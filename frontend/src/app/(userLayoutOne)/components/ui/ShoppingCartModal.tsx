"use client";

import { useState, useEffect } from "react";
import { X, ShoppingCart, ShoppingBag } from "lucide-react";
import { useCartStore } from "../../../../store/cartStore";
import { checkQty } from "../../../../utils/checkQty";
import AvatarImage from "../../../../components/AvatarImage";
import Link from "next/link";
import { toast } from "react-hot-toast";
import { getCookie } from "cookies-next";
import { useRouter } from "next/navigation";
import { useIsDark } from "../../hooks/useIsDark";

interface ShoppingCartModalProps {
	isOpen: boolean;
	onClose: () => void;
}

export default function ShoppingCartModal({
	isOpen,
	onClose,
}: ShoppingCartModalProps) {
	const darkMode = useIsDark();

	const {
		items,
		totalPrice,
		updateQuantity,
		removeFromCart,
		deleteCouponDiscount,
		deleteCouponId,
	} = useCartStore();
	const [isClosing, setIsClosing] = useState(false);
	const [userData, setUserData] = useState<any>(null);
	const [token, setToken] = useState<string | null>(null);
	const router = useRouter();

	useEffect(() => {
		const savedToken = getCookie("token") as string | undefined;
		setToken(savedToken ?? null);
		const loginUser = getCookie("loginUser") as string | undefined;
		setUserData(loginUser ? JSON.parse(loginUser) : null);
	}, []);

	// Theme tokens
	const panelBg = darkMode ? "bg-theme-dark" : "bg-white";
	const borderClr = darkMode ? "border-primary/15" : "border-gray-100";
	const cardBg = darkMode ? "bg-theme-card" : "bg-gray-50";
	const textColor = darkMode ? "text-primary-100" : "text-gray-900";
	const textMuted = darkMode ? "text-white/40" : "text-gray-400";
	const qtyBtnIdle = darkMode
		? "bg-primary/15 hover:bg-primary/25 text-primary-100"
		: "bg-gray-100 hover:bg-gray-200 text-gray-700";

	const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
	const subtotal = totalPrice();

	const checkoutNow = () => {
		if (userData?.user_type === "customer" || !userData) {
			router.replace("/checkout");
		} else if (
			userData?.user_type === "seller" ||
			userData?.user_type === "admin"
		) {
			toast.error("Please login first as a customer");
		}
	};

	const handleClose = () => {
		setIsClosing(true);
		setTimeout(() => {
			onClose();
			setIsClosing(false);
		}, 300);
	};

	const updateQty = async (
		product_id: number,
		variant_id: number | undefined,
		delta: number,
	) => {
		const item = items.find(
			(i) => i.product_id === product_id && i.variant_id === variant_id,
		);
		if (!item) return;
		const newQty = Math.max(1, item.quantity + delta);
		const stock = await checkQty(newQty, variant_id);
		if (stock) {
			updateQuantity(product_id, newQty, variant_id);
			deleteCouponDiscount();
			deleteCouponId();
		}
	};

	const removeItem = (product_id: number, variant_id?: number) =>
		removeFromCart(product_id, variant_id);

	useEffect(() => {
		const handleEscape = (e: KeyboardEvent) => {
			if (e.key === "Escape" && isOpen) handleClose();
		};
		window.addEventListener("keydown", handleEscape);
		return () => window.removeEventListener("keydown", handleEscape);
	}, [isOpen]);

	return (
		<>
			{/* Overlay */}
			{isOpen && (
				<div
					className={`fixed inset-0 z-50 transition-opacity duration-300 ${darkMode ? "bg-black/70" : "bg-black/40"} ${isClosing ? "opacity-0" : "opacity-100"}`}
					onClick={handleClose}
				/>
			)}

			{/* Panel */}
			<div
				className={`fixed top-0 right-0 h-full w-full max-w-md ${panelBg} shadow-2xl z-50 transform transition-transform duration-300 ease-in-out flex flex-col ${isOpen && !isClosing ? "translate-x-0" : "translate-x-full"}`}>
				{/* ── Header ── */}
				<div
					className={`flex items-center justify-between px-5 py-4 border-b ${borderClr} flex-shrink-0`}>
					<div className='flex items-center gap-3'>
						<div
							className={`w-9 h-9 rounded-xl flex items-center justify-center ${darkMode ? "bg-primary/15" : "bg-primary/8"}`}>
							<ShoppingCart className='text-primary' size={18} />
						</div>
						<div>
							<h2 className={`font-bold text-base ${textColor}`}>Your Cart</h2>
							<p className={`text-xs ${textMuted}`}>
								{totalItems} {totalItems === 1 ? "item" : "items"}
							</p>
						</div>
					</div>
					<button
						onClick={handleClose}
						className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${darkMode ? "hover:bg-primary/10 text-white/50 hover:text-primary-100" : "hover:bg-gray-100 text-gray-400 hover:text-gray-700"}`}>
						<X size={18} />
					</button>
				</div>

				{/* ── Items ── */}
				<div className='flex-1 overflow-y-auto px-4 py-3 space-y-3 custom-scrollbar'>
					{items.length === 0 ? (
						<div className='flex flex-col items-center justify-center h-full text-center py-16'>
							<div
								className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-4 ${darkMode ? "bg-theme-card border border-primary/15" : "bg-gray-50 border border-gray-100"}`}>
								<ShoppingBag
									size={28}
									className={darkMode ? "text-white/20" : "text-gray-300"}
								/>
							</div>
							<p className={`text-base font-semibold mb-1 ${textColor}`}>
								Your cart is empty
							</p>
							<p className={`text-sm mb-5 ${textMuted}`}>
								Add some items to get started
							</p>
							<button
								onClick={handleClose}
								className='px-5 py-2 rounded-xl bg-primary text-white text-sm font-semibold hover:opacity-90 transition shadow-lg shadow-primary/20'>
								Continue Shopping
							</button>
						</div>
					) : (
						items.map((item) => (
							<div
								key={`${item.product_id}-${item.variant_id}`}
								className={`group flex items-center gap-3 p-3 rounded-2xl border transition-all duration-200 hover:border-primary/30 ${cardBg} ${borderClr}`}>
								{/* Image */}
								<div className='relative flex-shrink-0'>
									<div
										className={`w-14 h-14 rounded-xl overflow-hidden border ${darkMode ? "border-primary/10" : "border-gray-100"}`}>
										<AvatarImage
											src={
												item?.image
													? `${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${item.image}`
													: "/assets/img/placeholder.jpg"
											}
											fallbackSrc='/assets/img/placeholder.jpg'
											alt={item.name}
											className='w-full h-full object-cover'
										/>
									</div>
									<button
										onClick={() => removeItem(item.product_id, item.variant_id)}
										className='absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600 transition text-xs font-bold leading-none opacity-0 group-hover:opacity-100'>
										×
									</button>
								</div>

								{/* Details */}
								<div className='flex-1 min-w-0'>
									<h3
										className={`text-sm font-semibold line-clamp-1 mb-0.5 ${textColor}`}>
										{item.name}
									</h3>
									<p className={`text-xs line-clamp-1 ${textMuted}`}>
										{[item?.brand_name, item?.variant?.replace(/-+$/, "")]
											.filter(Boolean)
											.join(" · ")}
									</p>

									<div className='flex items-center justify-between mt-2'>
										{/* Price */}
										<div>
											<span className={`text-sm font-bold text-primary`}>
												${(item.price * item.quantity).toFixed(2)}
											</span>
											{item.quantity > 1 && (
												<span className={`text-xs ml-1 ${textMuted}`}>
													(${item.price.toFixed(2)} each)
												</span>
											)}
										</div>

										{/* Qty Controls */}
										<div
											className={`flex items-center gap-1 rounded-xl p-0.5 ${darkMode ? "bg-theme-dark" : "bg-white border border-gray-100"}`}>
											<button
												onClick={() =>
													updateQty(item.product_id, item.variant_id, -1)
												}
												className={`w-7 h-7 rounded-lg flex items-center justify-center text-sm font-bold transition ${qtyBtnIdle}`}>
												−
											</button>
										<span className={`w-6 text-center text-sm font-semibold ${textColor}`}>
											{item.quantity}
										</span>
										<button
											onClick={() =>
												updateQty(item.product_id, item.variant_id, 1)
											}
											className="w-7 h-7 rounded-lg flex items-center justify-center text-sm font-bold bg-primary text-white hover:opacity-90 transition">
											+
										</button>
									</div>
								</div>
							</div>
						</div>
					))
				)}
			</div>

			{/* ── Footer ── */}
			{items.length > 0 && (
				<div className={`flex-shrink-0 border-t ${borderClr} px-5 py-4 space-y-3`}>
					{/* Totals */}
					<div className={`rounded-2xl border p-3 space-y-2 ${darkMode ? "bg-theme-card border-primary/10" : "bg-gray-50 border-gray-100"}`}>
						<div className="flex justify-between text-sm">
							<span className={textMuted}>Subtotal ({totalItems} items)</span>
							<span className={textColor}>${subtotal.toFixed(2)}</span>
						</div>
						<div className={`border-t pt-2 ${darkMode ? "border-primary/10" : "border-gray-100"}`}>
							<div className="flex justify-between">
								<span className={`font-bold text-sm ${textColor}`}>Total</span>
								<span className="font-bold text-sm text-primary">${subtotal.toFixed(2)}</span>
							</div>
						</div>
					</div>

					{/* Buttons */}
					<div className="flex gap-2">
						<Link
							href="/cart"
							onClick={handleClose}
							className={`flex-1 py-2.5 text-center rounded-xl text-sm font-semibold transition ${darkMode ? "bg-primary/15 text-primary-100 hover:bg-primary/25" : "bg-gray-100 text-gray-700 hover:bg-gray-200"}`}>
							View Cart
						</Link>
						<button
							onClick={checkoutNow}
							className="flex-1 py-2.5 text-center rounded-xl text-sm font-semibold bg-primary text-white hover:opacity-90 transition shadow-lg shadow-primary/20">
							Checkout Now
						</button>
					</div>
				</div>
			)}
		</div>
	</>
	);
}
