import React from 'react';
import Link from "next/link";
import AvatarImage from "@/components/AvatarImage";

const CategoryCard = ({ category }) => {
	return (
		<Link href={`/product-category/${category.slug}`} className="text-center group block">

			<div className="relative w-20 h-20 sm:w-24 sm:h-24 mx-auto rounded-full bg-background flex items-center justify-center p-2 transition-all duration-300 group-hover:shadow-lg group-hover:bg-primary/10 border border-border">


				<AvatarImage
					src={
						category.banner
							? `${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${category.banner}`
							: "/assets/img/placeholder.jpg"
					}
					fallbackSrc='/assets/img/placeholder.jpg'
					width={50}
					height={50}
					alt={category.name}
					className='w-full h-full object-contain rounded-full p-1.5 transition-transform duration-300 group-hover:scale-105'
				/>

			</div>
			<h3 className="mt-3 text-sm font-semibold text-text-primary group-hover:text-primary transition-colors duration-300 line-clamp-2 min-h-[2.5rem]">
				{category.name}
			</h3>
		</Link>
	);
};

export default CategoryCard;
