import React from "react";
import AvatarImage from "@/components/AvatarImage";
const BrandCart = ({brand}) => {

  
  return (
     <div className="bg-white rounded-md shadow-sm hover:shadow-md transition p-3 flex flex-col items-center justify-center">
              <div className="flex justify-center mb-2">
                
                 <AvatarImage
											src={
												brand.logo
													? `${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${brand.logo}`
													: "/assets/img/placeholder.jpg"
											}
											fallbackSrc='/assets/img/placeholder.jpg'
											width={150}
											height={150}
											alt={brand.name}
											className='h-16 w-auto object-contain grayscale opacity-70 hover:grayscale-0 hover:opacity-100 transition-all duration-300'
										/>

              
              </div>
              <h3 className="text-sm font-medium text-gray-700 text-center">
                {brand.name}
              </h3>
            </div>
  );
};

export default BrandCart;
