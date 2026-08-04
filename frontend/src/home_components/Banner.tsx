"use client";

import React, { useState, useEffect } from "react";
import { siteData } from "../data/siteData";

const Banner = () => {
	const [currentSlide, setCurrentSlide] = useState(0);
	const [isAutoPlay, setIsAutoPlay] = useState(true);
	const [touchStart, setTouchStart] = useState(0);
	const [touchEnd, setTouchEnd] = useState(0);

	// Auto slide functionality
	useEffect(() => {
		if (isAutoPlay) {
			const interval = setInterval(() => {
				setCurrentSlide((prev) =>
					prev === siteData.banners.length - 1 ? 0 : prev + 1,
				);
			}, 4000);
			return () => clearInterval(interval);
		}
	}, [isAutoPlay, siteData.banners.length]);

	const goToSlide = (index) => {
		setCurrentSlide(index);
	};

	const goToPrevious = () => {
		setCurrentSlide(
			currentSlide === 0 ? siteData.banners.length - 1 : currentSlide - 1,
		);
	};

	const goToNext = () => {
		setCurrentSlide(
			currentSlide === siteData.banners.length - 1 ? 0 : currentSlide + 1,
		);
	};

	// Touch handlers
	const handleTouchStart = (e) => {
		setTouchStart(e.targetTouches[0].clientX);
		setIsAutoPlay(false);
	};

	const handleTouchMove = (e) => {
		setTouchEnd(e.targetTouches[0].clientX);
	};

	const handleTouchEnd = () => {
		if (!touchStart || !touchEnd) return;

		const distance = touchStart - touchEnd;
		const minSwipeDistance = 50;

		if (distance > minSwipeDistance) {
			goToNext();
		} else if (distance < -minSwipeDistance) {
			goToPrevious();
		}

		setTouchStart(0);
		setTouchEnd(0);
		setTimeout(() => setIsAutoPlay(true), 3000);
	};

	// Mouse handlers for desktop
	const [isDragging, setIsDragging] = useState(false);
	const [dragStart, setDragStart] = useState(0);

	const handleMouseDown = (e) => {
		setIsDragging(true);
		setDragStart(e.clientX);
		setIsAutoPlay(false);
	};

	const handleMouseMove = (e) => {
		if (!isDragging) return;
		e.preventDefault();
	};

	const handleMouseUp = (e) => {
		if (!isDragging) return;

		setIsDragging(false);
		const distance = dragStart - e.clientX;
		const minSwipeDistance = 50;

		if (distance > minSwipeDistance) {
			goToNext();
		} else if (distance < -minSwipeDistance) {
			goToPrevious();
		}

		setTimeout(() => setIsAutoPlay(true), 3000);
	};

	return (
		<div className='w-full'>
			<div className='max-w-7xl mx-auto'>
				<div
					className='relative w-full h-64 md:h-80 lg:h-[450px] rounded-sm overflow-hidden group cursor-grab active:cursor-grabbing'
					onMouseEnter={() => setIsAutoPlay(false)}
					onMouseLeave={() => !isDragging && setIsAutoPlay(true)}
					onTouchStart={handleTouchStart}
					onTouchMove={handleTouchMove}
					onTouchEnd={handleTouchEnd}
					onMouseDown={handleMouseDown}
					onMouseMove={handleMouseMove}
					onMouseUp={handleMouseUp}>
					{/* Slides */}
					<div
						className='flex transition-transform duration-700 ease-in-out h-full select-none'
						style={{ transform: `translateX(-${currentSlide * 100}%)` }}>
						{siteData.banners.map((banner) => (
							<div key={banner.id} className='min-w-full h-full relative'>
								<img
									src={banner.image}
									alt={banner.title}
									className='w-full h-full object-cover pointer-events-none'
									draggable={false}
									loading='lazy'
									decoding='async'
								/>
								{/* Left content card */}
								<div className='absolute inset-y-0 left-0 flex items-center'>
									<div className='m-4 md:m-8 bg-white/85 backdrop-blur-sm rounded-xl p-4 md:p-6 lg:p-8 max-w-[560px] shadow-sm'>
										<div className='text-xs md:text-sm uppercase tracking-wide text-text-secondary'>
											#Big Fashion Sale
										</div>
										<h2 className='mt-1 text-2xl md:text-4xl lg:text-5xl font-extrabold text-text-primary'>
											Limited Time Offer!{" "}
											<span className='text-secondary'>Up to 50% OFF!</span>
										</h2>
										<p className='mt-2 text-sm md:text-base text-text-secondary'>
											Redefine Your Everyday Style
										</p>
										<button className='mt-4 w-fit bg-primary hover:bg-primary-hover text-white px-5 py-2.5 rounded-md font-semibold transition-colors shadow'>
											Shop Now
										</button>
									</div>
								</div>
							</div>
						))}
					</div>

					{/* Navigation Arrows */}
					<button
						onClick={goToPrevious}
						aria-label='Previous slide'
						className='absolute left-4 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white text-text-primary p-2 rounded-full transition-all opacity-0 group-hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-primary'>
						<svg
							width='20'
							height='20'
							fill='none'
							stroke='currentColor'
							viewBox='0 0 24 24'>
							<path
								strokeLinecap='round'
								strokeLinejoin='round'
								strokeWidth={2}
								d='M15 19l-7-7 7-7'
							/>
						</svg>
					</button>

					<button
						onClick={goToNext}
						aria-label='Next slide'
						className='absolute right-4 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white text-text-primary p-2 rounded-full transition-all opacity-0 group-hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-primary'>
						<svg
							width='20'
							height='20'
							fill='none'
							stroke='currentColor'
							viewBox='0 0 24 24'>
							<path
								strokeLinecap='round'
								strokeLinejoin='round'
								strokeWidth={2}
								d='M9 5l7 7-7 7'
							/>
						</svg>
					</button>

					{/* Dots Indicator */}
					<div className='absolute bottom-5 left-1/2 -translate-x-1/2 flex space-x-2'>
						{siteData.banners.map((_, index) => (
							<button
								key={index}
								onClick={() => goToSlide(index)}
								aria-label={`Go to slide ${index + 1}`}
								aria-current={currentSlide === index ? "true" : "false"}
								className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${
									currentSlide === index
										? "bg-white scale-125"
										: "bg-white/50 hover:bg-white/80"
								}`}
							/>
						))}
					</div>
				</div>
			</div>
		</div>
	);
};

export default Banner;
