"use client";

import React, { Suspense } from "react";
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
	const navLinks = [];
	const routes = [
		{
			key: "dashboard",
			label: "Dashboard",
			icon: <LayoutDashboard size={16} />,
			href: "/rider",
		},
		{
			key: "delivery-list",
			label: "Delivery List",
			icon: <Package size={16} />,
			children: [
		{
			key: "pickup-list",
			label: "Pickup List",
			icon: <ShoppingBag size={16} />,
			href: "/rider/pickup-list",
			color: "#33FF57",
		},

		{
			key: "delivery-list",
			label: "Delivery List",
			icon: <ShoppingBag size={16} />,
			href: "/rider/delivery-list",
			color: "#33FF57",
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
					href: "/rider/profile",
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
				// {
				// 	key: "payment",
				// 	label: "Payment",
				// 	icon: <CreditCard size={16} />,
				// 	children: [
						
				// 		{
				// 			key: "withdraw",
				// 			label: "Withdraw",
				// 			icon: <ArrowUp size={16} />,
				// 			href: "/seller/account-setting/payment/withdraw",
				// 			color: "#33A1FF",
				// 		},
				// 		{
				// 			key: "history",
				// 			label: "History",
				// 			icon: <History size={16} />,
				// 			href: "/seller/account-setting/payment/history",
				// 			color: "#57FF33",
				// 		},
				// 	],
				// 	color: "#FF3333",
				// },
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
			key: "support",
			label: "Support",
			icon: <HelpCircle size={16} />,
			children: [
				{
					key: "pending-support",
					label: "Pending Support",
					icon: <Clock size={16} />,
					href: "/rider/support/pending",
					color: "#FF33A1",
				},
				{
					key: "completed-support",
					label: "Completed Support",
					icon: <CheckCircle size={16} />,
					href: "/rider/support/completed",
					color: "#33FFF5",
				},
			],
		},
		{
			key: "logout",
			label: "Log Out",
			icon: <LogOut size={16} />,
			href: "/rider/logout",
		},
	];
	return (
		<Suspense fallback={<div>Loading...</div>}>
			<Layout navLinks={navLinks} routes={routes}>
				{children}
			</Layout>
		</Suspense>
	);
};
export default layout;
