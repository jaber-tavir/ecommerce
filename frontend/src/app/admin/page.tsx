"use client";

import {
	DollarSign,
	Store,
	Package,
	Users,
	ArrowDown,
	ShoppingBag,
	HelpCircle,
	Truck,
	CheckCircle,
	ClipboardList,
	PackageCheck,
	XCircle,
	RotateCcw,
	AlertTriangle,
	BarChart3,
	Percent,
	CreditCard,
} from "lucide-react";
import { useEffect, useState } from "react";
import { getCookie } from "cookies-next";
import { toast } from "react-toastify";
export default function Home() {
	const [isLoaded, setIsLoaded] = useState(true);
	const [loading, setLoading] = useState(true);
	const [data, setData] = useState(null);

	 useEffect(() => {
			const controller = new AbortController();
			setLoading(true);
			const timeoutId = setTimeout(async () => {
				try {
					const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/dashboard`,
						{
							method: "GET",
							headers: {
								"Content-Type": "application/json",
								Authorization: `Bearer ${getCookie("token")}`,
							},
							signal: controller.signal,
						},
					);
	
					const data = await res.json();
					if (!res.ok) throw new Error(`${data.message}`);
					
					console.log(data);
					setData(data)
	
					
					
				} catch (err: any) {
					if (err.name !== "AbortError") {
						toast.error("Failed to fetch requests");
					}
				} finally {
					setLoading(false);
				}
			}, 300); // debounce 300ms
	
			return () => {
				clearTimeout(timeoutId);
				controller.abort();
			};
		}, [isLoaded]);

	const colors = {
		primary: "#3B82F6", // Primary blue, slightly muted
		secondary: "#64748B", // Slate gray
		info: "#0EA5E9", // Blue for information
		success: "#10B981", // Green, slightly muted
		warning: "#F59E0B", // Amber/orange, slightly muted
		danger: "#EF4444", // Red, slightly muted
	};

	const businessAnalyticsCards = [
		{
			title: "Total Sale",
			value: data?.summary?.totalSales || 0,
			color: colors.primary,
			icon: <DollarSign size={36} strokeWidth={1.5} />,
		},
		{
			title: "Total Stores",
			value: data?.summary?.totalStores || 0,
			color: "#4B5563", // Gray-600
			icon: <Store size={36} strokeWidth={1.5} />,
		},
		{
			title: "Total Products",
			value: data?.summary?.totalProducts || 0,
			color: colors.info,
			icon: <Package size={36} strokeWidth={1.5} />,
		},
		{
			title: "Total Customers",
			value: data?.summary?.totalCustomers || 0,
			color: "#6B7280", // Gray-500
			icon: <Users size={36} strokeWidth={1.5} />,
		},
		{
			title: "Seller Withdraw Req",
			value: data?.requests?.totalSellerWithdrawRequest || 0,
			color: "#475569", // Slate-600
			icon: <ArrowDown size={36} strokeWidth={1.5} />,
		},
		{
			title: "Seller Shop Req",
			value: data?.requests?.totalSellerShopRequest || 0,
			color: colors.secondary,
			icon: <Store size={36} strokeWidth={1.5} />,
		},
		{
			title: "Seller Order Req",
			value: data?.requests?.totalSellerOrderRequest || 0,
			color: "#334155", // Slate-700
			icon: <ShoppingBag size={36} strokeWidth={1.5} />,
		},
		{
			title: "Seller Support Req",
			value: data?.requests?.totalSellerSupportRequest || 0,
			color: "#1E40AF", // Blue-800
			icon: <HelpCircle size={36} strokeWidth={1.5} />,
		},
	];

	const orderStatusCards = [
		{
			title: "Pending Order",
			value: data?.orders?.pendingOrder || 0,
			icon: <ClipboardList size={24} />,
			color: "#6c757d",
		},
		{
			title: "Processing",
			value: data?.orders?.processingOrder || 0,
			icon: <CheckCircle size={24} />,
			color: "#198754",
		},
		{
			title: "In Courier",
			value: data?.orders?.inCourierOrder || 0,
			icon: <Truck size={24} />,
			color: "#6f42c1",
		},
		{
			title: "Delivered",
			value: data?.orders?.deliveredOrder || 0,
			icon: <PackageCheck size={24} />,
			color: "#20c997",
		},
		{
			title: "Canceled",
			value: data?.orders?.cancelledOrder || 0,
			icon: <XCircle size={24} />,
			color: "#dc3545",
		},
		{
			title: "Returned",
			value: data?.orders?.returnOrder || 0,
			icon: <RotateCcw size={24} />,
			color: "#fd7e14",
		},
		
	];

	const adminWalletCards = [
		{
			title: "In-House Earning",
			value: data?.financials?.totalInHouseEarnings || 0,
			fullWidth: true,
			color: colors.primary,
			icon: <BarChart3 size={36} strokeWidth={1.5} />,
		},
		
		{
			title: "Commission Earned",
			value: data?.financials?.totalCommission || 0,
			color: "#2563EB", // Blue-600
			icon: <Percent size={36} strokeWidth={1.5} />,
		},

		{
			title: "Pending Amount",
			value: data?.financials?.pendingAmount || 0,
			color: "#60A5FA", // Blue-400
			icon: <CreditCard size={36} strokeWidth={1.5} />,
		},
	];

	return (
		<>
			<div className='card border-0 shadow-sm rounded-3 mb-4 overflow-hidden'>
				<div className='card-header border-0 bg-white py-3'>
					<div className='d-flex align-items-center'>
						<div className='bg-primary bg-opacity-10 p-2 rounded-circle me-3'>
							<BarChart3 className='text-white' size={24} />
						</div>
						<h5 className='mb-0 fw-bold'>Business Analytics</h5>
					</div>
				</div>
				<div className='card-body bg-light bg-opacity-50'>
					<div className='row g-3'>
						{businessAnalyticsCards.map((card, index) => (
							<div className='col-sm-6 col-md-4 col-lg-3' key={index}>
								<div
									className={`card border-0 shadow-sm h-100 overflow-hidden analytics-card ${
										isLoaded ? "loaded" : ""
									}`}
									style={{
										backgroundColor: "#FFFFFF",
										borderLeft: `4px solid ${card.color}`,
										opacity: isLoaded ? 1 : 0,
										transform: isLoaded ? "translateY(0)" : "translateY(20px)",
										transition: `all 0.4s ease-out ${index * 0.1}s`,
									}}>
									<div className='card-body p-3'>
										<div className='d-flex justify-content-between align-items-center mb-2'>
											<div style={{ color: card.color }}>{card.icon}</div>
											<span
												className='badge rounded-pill px-3 py-2 text-dark fw-medium'
												style={{
													backgroundColor: `${card.color}15`,
													fontSize: "20px",
												}}>
												{card.value}
											</span>
										</div>
										<h6 className='text-secondary mb-0 mt-1 fw-semibold'>
											{card.title}
										</h6>
									</div>
								</div>
							</div>
						))}
					</div>
				</div>
			</div>

			<div className='card border-0 shadow-sm rounded-3 mb-4 overflow-hidden'>
				<div className='card-header border-0 bg-white py-3'>
					<div className='d-flex align-items-center'>
						<div className='bg-info bg-opacity-10 p-2 rounded-circle me-3'>
							<Package className='text-white' size={24} />
						</div>
						<h5 className='mb-0 fw-bold'>Order Status</h5>
					</div>
				</div>
				<div className='card-body bg-light bg-opacity-50'>
					<div className='row g-3'>
						{orderStatusCards.map((card, index) => (
							<div className='col-sm-6 col-md-4 col-lg-3' key={index}>
								<div
									className={`card border-0 h-100 status-card ${
										isLoaded ? "loaded" : ""
									}`}
									style={{
										backgroundColor: "#FFFFFF",
										opacity: isLoaded ? 1 : 0,
										transform: isLoaded ? "translateY(0)" : "translateY(20px)",
										transition: `all 0.4s ease-out ${index * 0.1}s`,
									}}>
									<div className='card-body p-3'>
										<div className='d-flex align-items-center'>
											<div
												className='rounded-3 p-2 me-3'
												style={{
													backgroundColor: `${card.color}10`,
													color: card.color,
												}}>
												{card.icon}
											</div>
											<div className='flex-grow-1'>
												<h6 className='mb-1 fw-semibold text-secondary'>
													{card.title}
												</h6>
												<h4 className='mb-0 fw-bold'>{card.value}</h4>
											</div>
										</div>
									</div>
								</div>
							</div>
						))}
					</div>
				</div>
			</div>

			<div className='card border-0 shadow-sm rounded-3 overflow-hidden'>
				<div className='card-header border-0 bg-white py-3'>
					<div className='d-flex align-items-center'>
						<div className='bg-success bg-opacity-10 p-2 rounded-circle me-3'>
							<DollarSign className='text-white' size={24} />
						</div>
						<h5 className='mb-0 fw-bold'>Admin Wallet</h5>
					</div>
				</div>
				<div className='card-body bg-light bg-opacity-50'>
					<div className='row g-3'>
						{adminWalletCards.map((card, index) => (
							<div
								className={
									card.fullWidth ? "col-md-6 col-lg-4" : "col-md-6 col-lg-4"
								}
								key={index}>
								<div
									className={`card border-0 shadow-sm h-100 overflow-hidden wallet-card ${
										isLoaded ? "loaded" : ""
									}`}
									style={{
										backgroundColor: "#FFFFFF",
										borderTop: `4px solid ${card.color}`,
										opacity: isLoaded ? 1 : 0,
										transform: isLoaded ? "translateY(0)" : "translateY(20px)",
										transition: `all 0.4s ease-out ${index * 0.1}s`,
									}}>
									<div className='card-body p-4'>
										<div className='text-center mb-3'>
											<div
												className='rounded-circle p-3 d-inline-flex mb-3'
												style={{
													width: "70px",
													height: "70px",
													justifyContent: "center",
													alignItems: "center",
													backgroundColor: `${card.color}15`,
													color: card.color,
												}}>
												{card.icon}
											</div>
											<h2 className='mb-1 fw-bold'>{card.value}</h2>
											<h6 className='mb-0 text-secondary'>{card.title}</h6>
										</div>
									</div>
								</div>
							</div>
						))}
					</div>
				</div>
			</div>

			<style jsx global>{`
				.analytics-card,
				.wallet-card,
				.status-card {
					box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
					border-radius: 8px;
					overflow: hidden;
					transition: all 0.3s ease;
				}

				.analytics-card:hover,
				.wallet-card:hover,
				.status-card:hover {
					transform: translateY(-3px);
					box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
				}

				.analytics-card.loaded,
				.status-card.loaded,
				.wallet-card.loaded {
					opacity: 1;
					transform: translateY(0);
				}

				.card-header {
					border-bottom: 1px solid rgba(0, 0, 0, 0.05);
				}
			`}</style>
		</>
	);
}
