"use client";

import React, { useEffect, useState } from "react";
import { siteData } from "../data/siteData";
import ProductCard from "./ProductCard";

const FlashSale = () => {
	const [endAt] = useState<number>(() => Date.now() + 1000 * 60 * 60 * 6); // 6 hours from mount
	const [remaining, setRemaining] = useState(endAt - Date.now());

	useEffect(() => {
		const t = setInterval(() => setRemaining(Math.max(0, endAt - Date.now())), 1000);
		return () => clearInterval(t);
	}, [endAt]);

	const hours = String(Math.floor(remaining / (1000 * 60 * 60))).padStart(2, "0");
	const minutes = String(Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60))).padStart(2, "0");
	const seconds = String(Math.floor((remaining % (1000 * 60)) / 1000)).padStart(2, "0");

	return (
		<section className='bg-surface border border-border rounded-2xl p-2 sm:p-8'>
			<div className='flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 sm:mb-8'>
				<h2 className='text-2xl sm:text-3xl font-bold text-text-primary'>
					Flash Sale
				</h2>
				<div className='flex items-center gap-2 text-text-primary' aria-live="polite">
					<span className='font-medium text-sm sm:text-base'>Ending in:</span>
					<div className='flex items-center gap-1.5'>
						<span className='bg-background text-text-primary text-base sm:text-lg font-mono font-bold px-3 py-1.5 rounded-md'>
							{hours}
						</span>
						<span className='text-lg font-bold text-text-secondary'>:</span>
						<span className='bg-background text-text-primary text-base sm:text-lg font-mono font-bold px-3 py-1.5 rounded-md'>
							{minutes}
						</span>
						<span className='text-lg font-bold text-text-secondary'>:</span>
						<span className='bg-background text-text-primary text-base sm:text-lg font-mono font-bold px-3 py-1.5 rounded-md'>
							{seconds}
						</span>
					</div>
				</div>
				<a
					href='#'
					className='text-primary hover:text-primary-hover font-semibold transition-colors text-sm sm:text-base'
				>
					View All
				</a>
			</div>

			<div className='grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-5 gap-4'>
				{siteData.flashSale.map((product, idx) => {
					const sold = ((idx * 3) % 10) + 1; // derived, 1..10
					const pct = Math.min(100, Math.round((sold / 10) * 100));
					return (
						<div key={product.id} className="space-y-2">
							<ProductCard product={product} showReviews={false} />
							<div className="px-1.5">
								<div className="h-2 w-full bg-border/70 rounded-full overflow-hidden">
									<div className="h-2 bg-secondary rounded-full" style={{ width: `${pct}%` }} />
								</div>
								<div className="mt-1 text-[11px] text-text-secondary text-right">
									{sold}/10 Sale
								</div>
							</div>
						</div>
					);
				})}
			</div>
		</section>
	);
};

export default FlashSale;
