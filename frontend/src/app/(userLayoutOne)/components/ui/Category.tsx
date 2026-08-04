"use client";
import React, { useState, useEffect } from "react";
import Skeleton, { SkeletonTheme } from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import AvatarImage from "../../../../components/AvatarImage";
import Link from "next/link";
import { ChevronRight } from "lucide-react";

const Categories = ({ allCategories, darkMode }) => {
	const [loading, setLoading] = useState(true);
	const [categories, setCategories] = useState([]);

	useEffect(() => {
		if (allCategories?.length) {
			setCategories(allCategories);
			setTimeout(() => setLoading(false), 800);
		}
	}, [allCategories]);

	const borderColor = darkMode ? "border-border/30" : "border-gray-200";

	return (
		<section className='px-4 md:px-6 mt-10 md:mt-16'>
			<div className='mx-auto max-w-7xl'>
				<div className='flex items-center justify-between mb-6 gap-4'>
					<h2
						className={`text-xl md:text-2xl font-extrabold ${darkMode ? "text-white" : "text-gray-900"}`}>
						All Categories
					</h2>

					<Link
						href='/product-category/all'
						className={`flex items-center gap-1 text-sm font-semibold hover:underline transition-colors
										${darkMode ? "text-primary-100" : "text-primary"}`}>
						View All <ChevronRight size={15} />
					</Link>
				</div>
				<div className='mx-auto max-w-7xl'>
					{loading ? (
						<SkeletonTheme
							baseColor={darkMode ? "#1A0A12" : "#f5f5f5"}
						highlightColor={darkMode ? "#2C1020" : "#ebebeb"}>
							<div
								className={`grid grid-cols-4 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 border-t border-l ${borderColor}`}>
								{[...Array(8)].map((_, i) => (
									<div key={i} className={`border-r border-b ${borderColor}`}>
										<Skeleton height={130} style={{ display: "block" }} />
										<div className='py-3 px-2'>
											<Skeleton height={14} />
										</div>
									</div>
								))}
							</div>
						</SkeletonTheme>
					) : (
						<div
							className={`grid grid-cols-4 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 border-t border-l ${borderColor}`}>
							{categories.map((category) => (
								<Link
									key={category.id}
									href={`/product-category/${category.slug}`}>
									<div
										className={`group flex flex-col cursor-pointer h-full border-r border-b relative transition-all duration-200 ${borderColor} ${darkMode ? "bg-theme-card hover:bg-primary-950/60" : "bg-white hover:bg-primary-50"}`}>
										{/* Image */}
										<div className='w-full aspect-square overflow-hidden p-3'>
											<AvatarImage
												src={
													category.banner
														? `${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${category.banner}`
														: "/assets/img/placeholder.jpg"
												}
												fallbackSrc='/assets/img/placeholder.jpg'
												alt={category.name}
												className='w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-110'
											/>
										</div>
										{/* Label */}
										<div
											className={`w-full text-center px-2 py-3 border-t ${borderColor}`}>
											<span
												className={`text-[11px] sm:text-xs md:text-sm font-medium leading-tight line-clamp-2 transition-colors duration-200 ${darkMode ? "text-theme-gray group-hover:text-primary-300" : "text-gray-700 group-hover:text-primary"}`}>
												{category.name}
											</span>
										</div>
									</div>
								</Link>
							))}
						</div>
					)}
				</div>
			</div>
		</section>
	);
};

export default Categories;
