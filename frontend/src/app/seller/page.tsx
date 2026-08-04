"use client";
import { useEffect, useState } from "react";
import { getCookie } from "cookies-next";
import { toast } from "react-toastify";
export default function SellerHome() {
	const [isLoaded, setIsLoaded] = useState(true);
	const [loading, setLoading] = useState(true);
	const [data, setData] = useState(null);

	useEffect(() => {
		const controller = new AbortController();
		setLoading(true);
		const timeoutId = setTimeout(async () => {
			try {
				const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/dashboard/seller`,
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
	return (
		<div className='card'>
			<div className='row card-body'>
				<strong>📊 Seller Analytics</strong>
				<div className='col-sm-3 mt-3'>
					<div
						style={{
							backgroundImage:
								"linear-gradient(to right, #ec77ab 0%, #7873f5 100%)",
							color: "white",
							padding: "20px",
						}}
						className='dashboard-box xh-220px overflow-hidden'>
						<div className='d-flex flex-column justify-content-between h-100'>
							<div className='d-flex justify-content-between'>
								<div>
									<h1 className='fs-30 fw-600 text-light mb-1'>{data?.totalSales || 0}</h1>
									<h3 className='fs-13 fw-600  mb-0'>Total Sales</h3>
								</div>
								<div className='mt-2'>
									{/* SVG Icon */}
									<svg
										xmlns='http://www.w3.org/2000/svg'
										width='48'
										height='48'
										viewBox='0 0 32 32'>
										<path
											d='M8 10h16l-2 14H10L8 10z'
											fill='none'
											stroke='#ffffffff'
											strokeWidth='1.5'
											strokeLinejoin='round'
										/>
										<path
											d='M12 10a4 4 0 0 1 8 0'
											fill='none'
											stroke='#ffffffff'
											strokeWidth='1.5'
											strokeLinecap='round'
										/>

										<text
											x='16'
											y='20'
											textAnchor='middle'
											fontSize='8'
											fill='#ffffffff'
											fontFamily='Arial'
											fontWeight='bold'
											dy='.3em'>
											$
										</text>
									</svg>
								</div>
							</div>
						</div>
					</div>
				</div>

				<div className='col-sm-3 mt-3'>
					<div
						style={{
							backgroundImage:
								"linear-gradient(to top, #88d3ce 0%, #6e45e2 100%)",
							padding: "20px",
							textAlign: "center",
						}}
						className='dashboard-box xbg-white xh-220px overflow-hidden'>
						<div className='d-flex flex-column justify-content-between h-100'>
							<div className='d-flex justify-content-between'>
								<div>
									<h1
										style={{ textAlign: "justify" }}
										className='fs-30 fw-600 text-light mb-1'>
										{data?.totalProducts || 0}
									</h1>
									<h3 className='fs-13 fw-600  mb-0 text-light'>My Products</h3>
								</div>
								<div className='mt-2'>
									{/* SVG Icon */}
									<svg
										xmlns='http://www.w3.org/2000/svg'
										width='48'
										height='48'
										viewBox='0 0 32 32'>
										<rect
											x='6'
											y='12'
											width='20'
											height='14'
											rx='2'
											ry='2'
											fill='none'
											stroke='#ffffffff'
											strokeWidth='1.5'
										/>

										<path
											d='M6 12l10-6 10 6'
											fill='none'
											stroke='#ffffffff'
											strokeWidth='1.5'
											strokeLinejoin='round'
										/>

										<rect
											x='14'
											y='18'
											width='4'
											height='8'
											fill='none'
											stroke='#ffffffff'
											strokeWidth='1.5'
										/>

										<rect
											x='8.5'
											y='18'
											width='4'
											height='4'
											fill='none'
											stroke='#ffffffff'
											strokeWidth='1.5'
										/>
										<rect
											x='19.5'
											y='18'
											width='4'
											height='4'
											fill='none'
											stroke='#ffffffff'
											strokeWidth='1.5'
										/>
									</svg>
								</div>
							</div>
						</div>
					</div>
				</div>

				<div className='col-sm-3 mt-3'>
					<div
						style={{
							backgroundImage:
								"linear-gradient(to top, #4481eb 0%, #04befe 100%)",
							padding: "20px",
							textAlign: "center",
						}}
						className='dashboard-box xbg-white xh-220px overflow-hidden'>
						<div className='d-flex flex-column justify-content-between h-100'>
							<div className='d-flex justify-content-between'>
								<div>
									<h1
										style={{ textAlign: "justify" }}
										className='fs-30 fw-600 text-light mb-1'>
										{data?.activeProducts || 0}
									</h1>
									<h3 className='fs-13 fw-600  text-light mb-0'>
										Active Products
									</h3>
								</div>
								<div className='mt-2'>
									{/* SVG Icon */}
									<svg
										xmlns='http://www.w3.org/2000/svg'
										width='48'
										height='48'
										viewBox='0 0 32 32'>
										<rect
											x='6'
											y='10'
											width='20'
											height='14'
											rx='2'
											ry='2'
											fill='none'
											stroke='#ffffffff'
											strokeWidth='1.5'
										/>

										<path
											d='M6 10l10-6 10 6'
											fill='none'
											stroke='#ffffffff'
											strokeWidth='1.5'
											strokeLinejoin='round'
										/>

										<line
											x1='16'
											y1='4'
											x2='16'
											y2='10'
											stroke='#ffffffff'
											strokeWidth='1.5'
										/>

										<line
											x1='10'
											y1='18'
											x2='14'
											y2='18'
											stroke='#ffffffff'
											strokeWidth='1.5'
										/>
										<line
											x1='18'
											y1='18'
											x2='22'
											y2='18'
											stroke='#ffffffff'
											strokeWidth='1.5'
										/>
									</svg>
								</div>
							</div>
						</div>
					</div>
				</div>

				<div className='col-sm-3 mt-3'>
					<div
						style={{
							backgroundImage:
								"linear-gradient(-60deg, #ff5858 0%, #f09819 100%)",
							padding: "20px",
							textAlign: "center",
						}}
						className='dashboard-box xbg-white xh-220px overflow-hidden'>
						<div className='d-flex flex-column justify-content-between h-100'>
							<div className='d-flex justify-content-between'>
								<div>
									<h1
										style={{ textAlign: "justify" }}
										className='fs-30 fw-600 text-light mb-1'>
										{data?.totalOrders || 0}
									</h1>
									<h3 className='fs-13 fw-600  text-light mb-0'>My Orders</h3>
								</div>
								<div className='mt-2'>
									{/* SVG Icon */}
									<svg
										xmlns='http://www.w3.org/2000/svg'
										width='36'
										height='36'
										viewBox='0 0 32 32'>
										<path
											d='M21,13.75a1.25,1.25,0,0,0,2.5,0,7.508,7.508,0,0,0-4.068-6.667,4.375,4.375,0,1,0-6.865,0A7.508,7.508,0,0,0,8.5,13.75a1.25,1.25,0,0,0,2.5,0,5,5,0,0,1,10,0ZM14.125,4.375A1.875,1.875,0,1,1,16,6.25,1.877,1.877,0,0,1,14.125,4.375ZM10.932,24.083a4.375,4.375,0,1,0-6.865,0A7.508,7.508,0,0,0,0,30.75a1.25,1.25,0,0,0,2.5,0,5,5,0,0,1,10,0,1.25,1.25,0,0,0,2.5,0A7.508,7.508,0,0,0,10.932,24.083ZM5.625,21.375A1.875,1.875,0,1,1,7.5,23.25,1.877,1.877,0,0,1,5.625,21.375Zm22.307,2.708a4.375,4.375,0,1,0-6.865,0A7.508,7.508,0,0,0,17,30.75a1.25,1.25,0,0,0,2.5,0,5,5,0,0,1,10,0,1.25,1.25,0,0,0,2.5,0A7.508,7.508,0,0,0,27.932,24.083Zm-5.307-2.708A1.875,1.875,0,1,1,24.5,23.25,1.877,1.877,0,0,1,22.625,21.375Zm0,0'
											fill='#ffffffff'></path>
									</svg>
								</div>
							</div>
						</div>
					</div>
				</div>

				{/* Additional seller-specific cards can be added here */}
			</div>
		</div>
	);
}
