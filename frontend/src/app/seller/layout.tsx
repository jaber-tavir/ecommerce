"use client";

import React, { Suspense, useEffect, useState } from "react";
import {
	LayoutDashboard,
	Package,
	ClipboardList,
	MessageSquare,
	Settings,
	Headphones,
	LogOut,
	Plus,
	Cog,
	List,
	CheckCircle,
	XCircle,
	AlertTriangle,
	Clock,
	ShoppingBag,
	RotateCcw,
	X,
	Star,
	ThumbsUp,
	Inbox,
	MessageCircle,
	User,
	Building,
	CreditCard,
	DollarSign,
	ArrowUp,
	History,
	Store,
	Image,
	Link,
	Palette,
	FileText,
	HelpCircle,
} from "lucide-react";
import Layout from "@/components/partials/Layout";

const layout = ({ children }) => {
	const [warehouseStatus, setWarehouseStatus] = useState<string | null>(null);

	useEffect(() => {
		const fetchSettings = async () => {
			const CACHE_KEY = "admin_settings_cache";
			const CACHE_EXPIRY_KEY = "admin_settings_cache_expiry";
			const CACHE_DURATION = 60 * 60 * 1000; // 1 hour

			// Check cache first
			const cached = localStorage.getItem(CACHE_KEY);
			const cacheExpiry = localStorage.getItem(CACHE_EXPIRY_KEY);

			if (cached && cacheExpiry && Date.now() < parseInt(cacheExpiry)) {
				const settings = JSON.parse(cached);
				setWarehouseStatus(settings.warehouse_status);
				return;
			}

			// Fetch from API
			try {
				const res = await fetch(
					`${process.env.NEXT_PUBLIC_API_URL}/common/fetch/settings/information`,
					{ cache: "no-store" },
				);

				if (res.ok) {
					const data = await res.json();
					setWarehouseStatus(data.warehouse_status);

					// Cache the data
					localStorage.setItem(CACHE_KEY, JSON.stringify(data));
					localStorage.setItem(
						CACHE_EXPIRY_KEY,
						(Date.now() + CACHE_DURATION).toString(),
					);
				}
			} catch (err) {
				console.error("Failed to fetch settings:", err);
			}
		};

		fetchSettings();
	}, []);

	const navLinks = [];
	const allRoutes = [
		{
			key: "dashboard",
			label: "Dashboard",
			icon: <LayoutDashboard size={16} />,
			href: "/seller",
		},
		{
			key: "products",
			label: "Products",
			icon: <Package size={16} />,
			children: [
				{
					key: "add-product",
					label: "Add Product",
					icon: <Plus size={16} />,
					href: "/seller/products/add",
					color: "#33FF57",
				},
				{
					key: "manage-product",
					label: "Manage Product",
					icon: <Cog size={16} />,
					children: [
						{
							key: "all",
							label: "ALL",
							icon: <List size={16} />,
							href: "/seller/products/manage/all",
							color: "#3357FF",
						},
						{
							key: "active",
							label: "ACTIVE",
							icon: <CheckCircle size={16} />,
							href: "/seller/products/manage/active",
							color: "#FF33A1",
						},
						{
							key: "inactive",
							label: "INACTIVE",
							icon: <XCircle size={16} />,
							href: "/seller/products/manage/inactive",
							color: "#33FFF5",
						},
						// {
						// 	key: "restock",
						// 	label: "Restock List",
						// 	icon: <AlertTriangle size={16} />,
						// 	href: "/seller/products/manage/restock",
						// 	color: "#F5FF33",
						// },
					],
					color: "#FF8C33",
				},
				{
					key: "stock-report",
					label: "Stock Report",
					icon: <Plus size={16} />,
					href: "/seller/stock-report",
					color: "#33FF57",
				},
			],
		},
		{
			key: "warehouse",
			label: "Warehouse",
			icon: <Package size={16} />,
			children: [
				{
					key: "add-warehouse",
					label: "Add Warehouse",
					icon: <Plus size={16} />,
					href: "/seller/warehouse/create",
					color: "#33FF57",
				},
				{
					key: "warehouse-list",
					label: "Warehouse List",
					icon: <List size={16} />,
					href: "/seller/warehouse/list",
					color: "#FF8C33",
				},
			],
		},
		{
			key: "orders-reviews",
			label: "Orders & Reviews",
			icon: <ClipboardList size={16} />,
			children: [
				{
					key: "all-order",
					label: "All Order",
					icon: <List size={16} />,
					href: "/seller/orders-reviews/all",
					color: "#8C33FF",
				},
				{
					key: "pickup-list",
					label: "Pickup List",
					icon: <List size={16} />,
					href: "/seller/pickup-list",
					color: "#33A1FF",
				},
				{
					key: "self-delivery-list",
					label: "Self Delivery List",
					icon: <List size={16} />,
					href: "/seller/self-delivery-list",
					color: "#FF3333",
				},
				{
					key: "pending",
					label: "Pending",
					icon: <Clock size={16} />,
					href: "/seller/orders-reviews/pending",
					color: "#33FF8C",
				},
				// {
				// 	key: "bulk",
				// 	label: "Bulk Order",
				// 	icon: <ShoppingBag size={16} />,
				// 	href: "/seller/orders-reviews/bulk",
				// 	color: "#FF3333",
				// },
				{
					key: "return",
					label: "Return Orders",
					icon: <RotateCcw size={16} />,
					href: "/seller/orders-reviews/return",
					color: "#33A1FF",
				},
				// {
				// 	key: "cancel",
				// 	label: "Cancel Orders",
				// 	icon: <X size={16} />,
				// 	href: "/seller/orders-reviews/cancel",
				// 	color: "#57FF33",
				// },
				// {
				// 	key: "pending-reviews",
				// 	label: "Pending Reviews",
				// 	icon: <Star size={16} />,
				// 	href: "/seller/orders-reviews/pending",
				// 	color: "#FF5733",
				// },
				{
					key: "positive-reviews",
					label: "Reviews",
					icon: <ThumbsUp size={16} />,
					href: "/seller/orders-reviews/positive",
					color: "#33FF57",
				},
			],
		},
		{
			key: "packages",
			label: "Package",
			icon: <MessageSquare size={16} />,
			children: [
				{
					key: "upgrade",
					label: "Upgrade",
					icon: <Inbox size={16} />,
					href: "/seller/package/upgrade",
					color: "#FF33A1",
				},
				{
					key: "payment",
					label: "Payment History",
					icon: <MessageCircle size={16} />,
					href: "/seller/package/payment",
					color: "#33FFF5",
				},
			],
		},
		{
			key: "account-setting",
			label: "Account & Setting",
			icon: <Settings size={16} />,
			children: [
				{
					key: "profile",
					label: "Profile",
					icon: <User size={16} />,
					href: "/seller/account-setting/profile",
					color: "#F5FF33",
				},
				// {
				// 	key: "general",
				// 	label: "General",
				// 	icon: <Settings size={16} />,
				// 	children: [
				// 		{
				// 			key: "seller-account",
				// 			label: "seller account",
				// 			icon: <User size={16} />,
				// 			href: "/seller/account-setting/general/seller-account",
				// 			color: "#FF8C33",
				// 		},
				// 		{
				// 			key: "business-info",
				// 			label: "business info",
				// 			icon: <Building size={16} />,
				// 			href: "/seller/account-setting/general/business-info",
				// 			color: "#8C33FF",
				// 		},
				// 	],
				// 	color: "#33FF8C",
				// },
				{
					key: "payment",
					label: "Payment",
					icon: <CreditCard size={16} />,
					children: [
						// {
						// 	key: "commissions",
						// 	label: "Commissions",
						// 	icon: <DollarSign size={16} />,
						// 	href: "/seller/account-setting/payment/commissions",
						// 	color: "#FF3333",
						// },
						{
							key: "withdraw",
							label: "Withdraw",
							icon: <ArrowUp size={16} />,
							href: "/seller/account-setting/payment/withdraw",
							color: "#33A1FF",
						},
						{
							key: "history",
							label: "History",
							icon: <History size={16} />,
							href: "/seller/account-setting/payment/history",
							color: "#57FF33",
						},
					],
					color: "#FF3333",
				},
				// {
				// 	key: "my-store",
				// 	label: "MY STORE",
				// 	icon: <Store size={16} />,
				// 	children: [
				// 		{
				// 			key: "logo-cover",
				// 			label: "Store logo + Cover Photo",
				// 			icon: <Image size={16} />,
				// 			href: "/seller/account-setting/my-store/logo-cover",
				// 			color: "#FF5733",
				// 		},
				// 	],
				// 	color: "#33A1FF",
				// },
				// {
				// 	key: "store-url",
				// 	label: "Store URL",
				// 	icon: <Link size={16} />,
				// 	children: [
				// 		{
				// 			key: "design",
				// 			label: "Store Design",
				// 			icon: <Palette size={16} />,
				// 			href: "/seller/account-setting/store-url/design",
				// 			color: "#33FF57",
				// 		},
				// 		{
				// 			key: "template",
				// 			label: "choose store template",
				// 			icon: <FileText size={16} />,
				// 			href: "/seller/account-setting/store-url/template",
				// 			color: "#3357FF",
				// 		},
				// 	],
				// 	color: "#57FF33",
				// },
			],
		},
		{
			key: "seller-support",
			label: "Seller Support",
			icon: <HelpCircle size={16} />,
			children: [
				{
					key: "pending-support",
					label: "Pending Support",
					icon: <Clock size={16} />,
					href: "/seller/support/pending",
					color: "#FF33A1",
				},
				{
					key: "completed-support",
					label: "Completed Support",
					icon: <CheckCircle size={16} />,
					href: "/seller/support/completed",
					color: "#33FFF5",
				},
			],
		},
		{
			key: "logout",
			label: "Log Out",
			icon: <LogOut size={16} />,
			href: "/seller/logout",
		},
	];

	// Filter routes based on warehouse_status
	const routes = allRoutes.filter((route) => {
		// Hide warehouse menu when warehouse_status is "0"
		if (warehouseStatus === "0" && route.key === "warehouse") {
			return false;
		}

		// Filter children for orders-reviews to hide pickup-list and self-delivery-list
		if (route.children) {
			route.children = route.children.filter((child) => {
				if (
					warehouseStatus === "0" &&
					(child.key === "pickup-list" || child.key === "self-delivery-list")
				) {
					return false;
				}
				return true;
			});
		}

		return true;
	});

	return (
		<Suspense fallback={<div>Loading...</div>}>
			<Layout navLinks={navLinks} routes={routes}>
				{children}
			</Layout>
		</Suspense>
	);
};
export default layout;
