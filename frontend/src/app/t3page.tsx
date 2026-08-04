import React from "react";
import Header from "../home_components/Header";
import Banner from "../home_components/Banner";
import FlashSale from "../home_components/FlashSale";
import TodayDeal from "../home_components/TodayDeal";
import Categories from "../home_components/Categories";
import ProductGrid from "../home_components/ProductGrid";
import Footer from "../home_components/Footer";
import SidebarCategories from "../home_components/SidebarCategories";
import Promotions from "../home_components/Promotions";
import FeaturedBrands from "../home_components/FeaturedBrands";
import ProductSlider from "../home_components/ProductSlider";
import OurService from "../home_components/OurService";
import TestimonialCard from "../home_components/TestimonialSlider";
import CategoryProductSection from "../home_components/CategoryProductSection";
import "./tailwind.css";


const page = () => {
	return (
		<div className='min-h-screen bg-background font-amazon'>
			<Header />
			<main
				id='main-content'
				tabIndex={-1}
				className='max-w-7xl mx-auto px-2 sm:px-2 lg:px-6'>

				{/* 12-column grid layout */}
				<div className="grid grid-cols-12 gap-6 mt-6">

					{/* -------- Left Sidebar (col-2) -------- */}
					<div className="hidden md:block md:col-span-3 xbg-gray-50">

						<SidebarCategories />
						
					</div>

					{/* -------- Main Content (col-10) -------- */}
					<div className="col-span-12 md:col-span-9">
						<div className=''>
							<Banner />
							<OurService />
						</div>
					</div>
				</div>
					{/* <div className='space-y-16 sm:space-y-20 md:space-y-24 py-10 sm:py-12 md:py-2'> */}
					<div className='grid grid-cols-12 gap-6 mt-6'>
						<div className="col-span-12 md:col-span-12">
							<Categories />
							{/* <FlashSale /> */}
							<TodayDeal />
							<Promotions />
							<CategoryProductSection />
							<FeaturedBrands />

							<ProductGrid  title="suggestion for you"/>
						</div>
					</div>
				
			</main>
			<Footer />
		</div>

	);
};

export default page;