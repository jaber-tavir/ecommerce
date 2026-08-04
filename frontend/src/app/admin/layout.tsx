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
	BarChart3,
	Users,
	HelpCircle,
	Shield,
	Receipt,
	Truck,
	Tag,
	Zap,
	Calendar,
	Percent,
	Send,
	Bell,
	UserCheck,
	Key,
	Monitor,
	Share,
	Phone,
	Search,
	Ban,
	Ticket,
	Folder,
	FolderOpen,
	FolderTree,
	Square,
} from "lucide-react";
import Layout from "@/components/partials/Layout";
import { deleteCookie } from "cookies-next";
import { useRouter } from "next/navigation";
import { RoleProvider, useRole } from "@/context/RoleContext";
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

	return (
		<RoleProvider>
			<AdminLayoutContent warehouseStatus={warehouseStatus}>
				{children}
			</AdminLayoutContent>
		</RoleProvider>
	);
};

const AdminLayoutContent = ({
	children,
	warehouseStatus,
}: {
	children: React.ReactNode;
	warehouseStatus: string | null;
}) => {
	const { hasPermission, isAdmin } = useRole();
	const router = useRouter();

	const can = (perm: string) => isAdmin || hasPermission(perm);

	const navLinks = [
		{ label: "Dashboard", href: "/admin" },
		{ label: "Orders", href: "/admin/orders" },
		// { label: "Preorders", href: "/admin/orders/pre-order" },
		// { label: "Earnings", href: "/admin/earnings" },
		{ label: "Settings", href: "/admin/site-setting/general-setting" },
	];

	// Define all routes
	const allRoutes = [
		{
			key: "dashboard",
			label: "Dashboard",
			icon: <LayoutDashboard size={16} />,
			href: "/admin",
		},
		{
			key: "pos",
			label: "POS",
			icon: <Receipt size={16} />,
			href: "/admin/pos",
			permission: "pos",
		},
		{
			key: "orders",
			label: "Orders",
			icon: <ClipboardList size={16} />,
			children: [
				{
					key: "all",
					label: "All Order",
					icon: <List size={16} />,
					href: "/admin/orders",
					color: "#3357FF",
					permission: "view_all_orders",
				},

				{
					key: "pending",
					label: "Pending",
					icon: <Clock size={16} />,
					href: "/admin/orders?delivery_status=pending",
					color: "#FF33A1",
					permission: "view_pending_orders",
				},
				{
					key: "processing",
					label: "Processing",
					icon: <Cog size={16} />,
					href: "/admin/orders/?delivery_status=processing",
					color: "#33FFF5",
					permission: "view_processing_orders",
				},
				// {
				// 	key: "pre-order",
				// 	label: "Pre Order",
				// 	icon: <ShoppingBag size={16} />,
				// 	href: "/admin/orders?delivery_status=pre-order",
				// 	color: "#F5FF33",
				// },
				{
					key: "cancel",
					label: "Cancel",
					icon: <X size={16} />,
					href: "/admin/orders?delivery_status=cancelled",
					color: "#FF8C33",
					permission: "view_cancel_orders",
				},
				{
					key: "in-courier",
					label: "In Courier",
					icon: <Truck size={16} />,
					href: "/admin/orders?delivery_status=in_courier",
					color: "#8C33FF",
					permission: "view_in_courier_orders",
				},
				{
					key: "completed",
					label: "Completed",
					icon: <CheckCircle size={16} />,
					href: "/admin/orders?delivery_status=delivered",
					color: "#33FF8C",
					permission: "view_completed_orders",
				},
				{
					key: "return",
					label: "Return",
					icon: <RotateCcw size={16} />,
					href: "/admin/orders?delivery_status=return",
					color: "#FF3333",
					permission: "view_return_orders",
				},
				// {
				// 	key: "in-house-sales",
				// 	label: "In House Sales",
				// 	icon: <Store size={16} />,
				// 	href: "/admin/orders?delivery_status=in-house-sales",
				// 	color: "#33A1FF",
				// },
			],
		},

		{
			key: "pickup and delivery",
			label: "Pickup/ Delivery",
			icon: <ClipboardList size={16} />,
			children: [
				{
					key: "pickup list",
					label: "Pickup List",
					icon: <Clock size={16} />,
					href: "/admin/orders/pickup",
					color: "#FF33A1",
				},
				{
					key: "self-delivery-list",
					label: "Self Delivery List",
					icon: <Clock size={16} />,
					href: "/admin/orders/self-delivery-list",
					color: "#FF33A1",
				},
				{
					key: "pickup received",
					label: "Pickup Received",
					icon: <Clock size={16} />,
					href: "/admin/orders/pickup-received",
					color: "#FF8C33",
				},
				{
					key: "delivery list",
					label: "Delivery List",
					icon: <Clock size={16} />,
					href: "/admin/orders/delivery",
					color: "#33FF57",
				},
			],
		},
		{
			key: "products",
			label: "Products Management",
			icon: <Package size={16} />,
			children: [
				{
					key: "add-product",
					label: "Add Product",
					icon: <Plus size={16} />,
					href: "/admin/products",
					color: "#57FF33",
					permission: "add_new_product",
				},
				{
					key: "in-house-product-list",
					label: "In House Product List",
					icon: <Package size={16} />,
					href: "/admin/in-house-product-list",
					color: "#FF5733",
					permission: "show_in_house_products",
				},
				{
					key: "categories",
					label: "Categories",
					icon: <Folder size={16} />,
					href: "/admin/category",
					color: "#33FF57",
					permission: "view_product_categories",
				},
				{
					key: "subcategories",
					label: "Subcategories",
					icon: <FolderOpen size={16} />,
					href: "/admin/sub-category",
					color: "#3357FF",
					permission: "view_product_sub_categories",
				},
				{
					key: "child-categories",
					label: "Child-categories",
					icon: <FolderTree size={16} />,
					href: "/admin/child-category",
					color: "#FF33A1",
					permission: "view_product_child_categories",
				},
				{
					key: "brands",
					label: "Brands",
					icon: <Tag size={16} />,
					href: "/admin/brand",
					color: "#33FFF5",
					permission: "view_all_brands",
				},
				{
					key: "colors",
					label: "Colors",
					icon: <Palette size={16} />,
					href: "/admin/color",
					color: "#F5FF33",
					permission: "add_color",
				},
				{
					key: "sizes",
					label: "Sizes",
					icon: <Square size={16} />,
					href: "/admin/size",
					color: "#FF8C33",
					permission: "add_size",
				},
				// {
				// 	key: "request-restock-list",
				// 	label: "Request Restock List",
				// 	icon: <AlertTriangle size={16} />,
				// 	href: "/admin/products/request-restock-list",
				// 	color: "#8C33FF",
				// },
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
					href: "/admin/warehouse/create",
					color: "#33FF57",
				},
				{
					key: "warehouse-list",
					label: "Warehouse List",
					icon: <List size={16} />,
					href: "/admin/warehouse/list",
					color: "#FF8C33",
				},
			],
		},
		{
			key: "rider",
			label: "Rider",
			icon: <Package size={16} />,
			children: [
				{
					key: "add-rider",
					label: "Add Rider",
					icon: <Plus size={16} />,
					href: "/admin/riders/create",
					color: "#33FF57",
				},
				{
					key: "rider-list",
					label: "Rider List",
					icon: <List size={16} />,
					href: "/admin/riders/list",
					color: "#FF8C33",
				},
			],
		},
		{
			key: "seller",
			label: "Seller",
			icon: <Users size={16} />,
			children: [
				// {
				// 	key: "request",
				// 	label: "Seller Req List",
				// 	icon: <FileText size={16} />,
				// 	href: "/admin/seller/request",
				// 	color: "#33FF8C",
				// },
				{
					key: "active",
					label: "Active Seller List",
					icon: <CheckCircle size={16} />,
					href: "/admin/seller/active",
					color: "#FF3333",
					permission: "active_seller_list",
				},
				{
					key: "order",
					label: "Seller Order List",
					icon: <ClipboardList size={16} />,
					href: "/admin/seller/order",
					color: "#33A1FF",
					permission: "view_seller_orders",
				},
				{
					key: "withdraw",
					label: "Withdraw Pending",
					icon: <DollarSign size={16} />,
					href: "/admin/seller/withdraw",
					color: "#57FF33",
					permission: "withdraw_pending_list",
				},
				{
					key: "pending-approval",
					label: "Withdraw Approval",
					icon: <Clock size={16} />,
					href: "/admin/seller/withdraw/approval",
					color: "#FF5733",
					permission: "withdraw_approval_list",
				},
				{
					key: "product-pending",
					label: "Seller Product Pending",
					icon: <AlertTriangle size={16} />,
					href: "/admin/seller/pending-approval",
					color: "#33FF57",
					permission: "view_seller_product_pending_list",
				},
				{
					key: "product-list",
					label: "Seller Product List",
					icon: <List size={16} />,
					href: "/admin/seller/product-list",
					color: "#3357FF",
					permission: "active_seller_list",
				},
				{
					key: "package",
					label: "Seller Package List",
					icon: <FileText size={16} />,
					href: "/admin/seller/package",
					color: "#33FF8C",
					permission: "seller_package_list",
				},
				{
					key: "usages",
					label: "Usages Package",
					icon: <Clock size={16} />,
					href: "/admin/seller/package/active",
					color: "#FF5733",
					permission: "usages_package_list",
				},
			],
		},
		{
			key: "offers-deals",
			label: "Offers & Deals",
			icon: <Star size={16} />,
			children: [
				{
					key: "coupon",
					label: "Coupon",
					icon: <Tag size={16} />,
					href: "/admin/offers-deals/coupon",
					color: "#FF33A1",
					permission: "add_coupon",
				},
				{
					key: "flash-deals",
					label: "Flash Deals",
					icon: <Zap size={16} />,
					href: "/admin/offers-deals/flash-deals",
					color: "#33FFF5",
					permission: "add_flash_deals",
				},
				{
					key: "todays-deal",
					label: "Todays Deal",
					icon: <Calendar size={16} />,
					href: "/admin/offers-deals/todays-deal",
					color: "#F5FF33",
					permission: "todays_deals",
				},
				// {
				// 	key: "featured-deal",
				// 	label: "Featured Deal",
				// 	icon: <Star size={16} />,
				// 	href: "/admin/offers-deals/featured-deal",
				// 	color: "#FF8C33",
				// },
				// {
				// 	key: "clearance-sale",
				// 	label: "Clearance Sale",
				// 	icon: <Percent size={16} />,
				// 	href: "/admin/offers-deals/clearance-sale",
				// 	color: "#8C33FF",
				// },
			],
		},
		// {
		// 	key: "notification",
		// 	label: "Notifications",
		// 	icon: <MessageSquare size={16} />,
		// 	children: [
		// 		{
		// 			key: "send-notification",
		// 			label: "Send Notification",
		// 			icon: <Send size={16} />,
		// 			href: "/admin/notification/send-notification",
		// 			color: "#33FF8C",
		// 		},
		// 		{
		// 			key: "customer",
		// 			label: "Customer",
		// 			icon: <User size={16} />,
		// 			href: "/admin/notification/customer",
		// 			color: "#FF3333",
		// 		},
		// 		{
		// 			key: "seller",
		// 			label: "Seller",
		// 			icon: <Users size={16} />,
		// 			href: "/admin/notification/seller",
		// 			color: "#33A1FF",
		// 		},
		// 		{
		// 			key: "push-notifications-setup",
		// 			label: "Push Notifications Setup",
		// 			icon: <Bell size={16} />,
		// 			href: "/admin/notification/push-notifications-setup",
		// 			color: "#57FF33",
		// 		},
		// 	],
		// },
		{
			key: "reviews",
			label: "Reviews",
			icon: <ThumbsUp size={16} />,
			children: [
				{
					key: "product_review",
					label: "Product Reviews",
					icon: <Package size={16} />,
					href: "/admin/reviews/product",
					color: "#FF5733",
					permission: "view_product_reviews",
				},
				// {
				// 	key: "seller_review",
				// 	label: "Seller Reviews",
				// 	icon: <Users size={16} />,
				// 	href: "/admin/reviews/seller",
				// 	color: "#33FF57",
				// },
			],
		},
		{
			key: "users",
			label: "Users",
			icon: <Users size={16} />,
			children: [
				{
					key: "customers-list",
					label: "Customers List",
					icon: <Users size={16} />,
					href: "/admin/users/customers-list",
					color: "#3357FF",
					permission: "customer_list",
				},
				// {
				// 	key: "customers-reviews",
				// 	label: "Customers Reviews",
				// 	icon: <ThumbsUp size={16} />,
				// 	href: "/admin/users/customers-reviews",
				// 	color: "#FF33A1",
				// },
				// {
				// 	key: "admin",
				// 	label: "Admin",
				// 	icon: <Shield size={16} />,
				// 	href: "/admin/users/admin",
				// 	color: "#33FFF5",
				// },
				// {
				// 	key: "roles",
				// 	label: "Roles",
				// 	icon: <UserCheck size={16} />,
				// 	href: "/admin/users/roles",
				// 	color: "#F5FF33",
				// },
				// {
				// 	key: "permissions",
				// 	label: "Permissions",
				// 	icon: <Key size={16} />,
				// 	href: "/admin/users/permissions",
				// 	color: "#FF8C33",
				// },
			],
		},
		{
			key: "site-setting",
			label: "Site Setting",
			icon: <Settings size={16} />,
			children: [
				{
					key: "general-setting",
					label: "General Setting",
					icon: <Settings size={16} />,
					href: "/admin/site-setting/general-setting",
					color: "#8C33FF",
					permission: "general_settings",
				},
				// {
				// 	key: "pixels-setting",
				// 	label: "Pixels Setting",
				// 	icon: <Monitor size={16} />,
				// 	href: "/admin/site-setting/pixels-setting",
				// 	color: "#33FF8C",
				// },
				{
					key: "social-media",
					label: "Social Media",
					icon: <Share size={16} />,
					href: "/admin/site-setting/social-media",
					color: "#FF3333",
					permission: "social_media",
				},
				{
					key: "contact",
					label: "Contact",
					icon: <Phone size={16} />,
					href: "/admin/site-setting/contact",
					color: "#33A1FF",
					permission: "contacts",
				},
				// {
				// 	key: "seo-setting",
				// 	label: "SEO Setting",
				// 	icon: <Search size={16} />,
				// 	href: "/admin/site-setting/seo-setting",
				// 	color: "#57FF33",
				// },
				{
					key: "blog",
					label: "Blog",
					icon: <FileText size={16} />,
					href: "/admin/site-setting/blog",
					color: "#FF5733",
					permission: "add_blog",
				},
				{
					key: "create-page",
					label: "Create Page",
					icon: <Plus size={16} />,
					href: "/admin/site-setting/create-page",
					color: "#33FF57",
					permission: "add_page",
				},
				{
					key: "shipping-charge",
					label: "Shipping Charge",
					icon: <Truck size={16} />,
					href: "/admin/site-setting/shipping-charge",
					color: "#3357FF",
					permission: "add_shipping_charge",
				},
				{
					key: "appearance",
					label: "Appearance",
					icon: <Monitor size={16} />,
					href: "/admin/site-setting/appearance",
					color: "#33FF8C",
					permission: "appearance",
				},
			],
		},
		{
			key: "api-integration",
			label: "API Integration",
			icon: <Shield size={16} />,
			children: [
				{
					key: "payment-gateway",
					label: "Payment Gateway",
					icon: <CreditCard size={16} />,
					href: "/admin/api-integration/payment-gateway",
					color: "#FF33A1",
					permission: "payment_gateway",
				},
				// {
				// 	key: "sms-gateway",
				// 	label: "SMS Gateway",
				// 	icon: <MessageSquare size={16} />,
				// 	href: "/admin/api-integration/sms-gateway",
				// 	color: "#33FFF5",
				// },
				// {
				// 	key: "courier-api",
				// 	label: "Courier API",
				// 	icon: <Truck size={16} />,
				// 	href: "/admin/api-integration/courier-api",
				// 	color: "#F5FF33",
				// },
			],
		},
		{
			key: "report",
			label: "Banner & Ads",
			icon: <Image size={16} />,
			children: [
				{
					key: "stock-report",
					label: "Stock Report",
					icon: <BarChart3 size={16} />,
					href: "/admin/report/stock-report",
					color: "#FF8C33",
					permission: "stock_report",
				},
				{
					key: "pickup-stock-report",
					label: "Pickup Stock Report",
					icon: <BarChart3 size={16} />,
					href: "/admin/report/pickup-stock-report",
					color: "#FF3333",
					permission: "stock_report",
				},
				{
					key: "seller-report",
					label: "Seller Report",
					icon: <Users size={16} />,
					href: "/admin/report/seller-report",
					color: "#8C33FF",
					permission: "seller_report",
				},
				// {
				// 	key: "ip-block",
				// 	label: "IP Block",
				// 	icon: <Ban size={16} />,
				// 	href: "/admin/report/ip-block",
				// 	color: "#33FF8C",
				// },
				{
					key: "order-report",
					label: "Order Report",
					icon: <ClipboardList size={16} />,
					href: "/admin/report/order-report",
					color: "#FF3333",
					permission: "order_report",
				},
			],
		},
		{
			key: "help-support",
			label: "Help & Support",
			icon: <HelpCircle size={16} />,
			children: [
				// {
				// 	key: "inbox",
				// 	label: "Inbox",
				// 	icon: <Inbox size={16} />,
				// 	href: "/admin/help-support/inbox",
				// 	color: "#33A1FF",
				// },
				// {
				// 	key: "messages",
				// 	label: "Messages",
				// 	icon: <MessageSquare size={16} />,
				// 	href: "/admin/help-support/messages",
				// 	color: "#57FF33",
				// },
				{
					key: "support-ticket",
					label: "Support Ticket",
					icon: <Ticket size={16} />,
					href: "/admin/help-support/support-ticket",
					color: "#FF5733",
					permission: "support",
				},
			],
		},
		{
			key: "rule-permission",
			label: "Rule & Permission",
			icon: <HelpCircle size={16} />,
			children: [
				{
					key: "staff",
					label: "Employee",
					icon: <MessageSquare size={16} />,
					href: "/admin/role_permission/employee",
					color: "#57FF33",
					permission: "add_rule",
				},
				{
					key: "rule",
					label: "Rule & Permission",
					icon: <Inbox size={16} />,
					href: "/admin/role_permission",
					color: "#33A1FF",
					permission: "add_rule",
				},
			],
		},
		{
			key: "logout",
			label: "Log Out",
			icon: <LogOut size={16} />,
			href: "/admin/logout",
		},
	];

	// Filter routes: warehouse visibility + permission-based visibility
	const routes = allRoutes
		.map((route: any) => {
			// Warehouse-gated menus
			if (
				warehouseStatus === "0" &&
				(route.key === "warehouse" ||
					route.key === "rider" ||
					route.key === "pickup and delivery")
			) {
				return null;
			}

			if (route.children) {
				const filteredChildren = route.children.filter((child: any) => {
					if (warehouseStatus === "0" && child.key === "pickup-stock-report")
						return false;
					if (child.permission && !can(child.permission)) return false;
					return true;
				});
				if (filteredChildren.length === 0) return null;
				return { ...route, children: filteredChildren };
			}

			if (route.permission && !can(route.permission)) return null;
			return route;
		})
		.filter(Boolean);

	return (
		<Suspense fallback={null}>
			<Layout navLinks={navLinks} routes={routes}>
				{children}
			</Layout>
		</Suspense>
	);
};
export default layout;
