import React from "react";
import NewsletterBanner from "./NewsletterBanner";
const Footer = () => {
	return (
		<footer className='bg-text-primary text-white/80'>
			<NewsletterBanner/>
			<div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16'>
				<div className='grid grid-cols-2 md:grid-cols-4 gap-8'>
					{/* Customer Care */}
					<div>
						<h3 className='font-bold text-white mb-4'>Customer Care</h3>
						<ul className='space-y-3 text-sm'>
							<li>
								<a href='#' className='hover:text-primary transition-colors'>
									Help Center
								</a>
							</li>
							<li>
								<a href='#' className='hover:text-primary transition-colors'>
									How to Buy
								</a>
							</li>
							<li>
								<a href='#' className='hover:text-primary transition-colors'>
									Returns & Refunds
								</a>
							</li>
							<li>
								<a href='#' className='hover:text-primary transition-colors'>
									Contact Us
								</a>
							</li>
						</ul>
					</div>

					{/* {process.env.NEXT_PUBLIC_SITE_NAME} */}
					<div>
						<h3 className='font-bold text-white mb-4'>{process.env.NEXT_PUBLIC_SITE_NAME}</h3>
						<ul className='space-y-3 text-sm'>
							<li>
								<a href='#' className='hover:text-primary transition-colors'>
									About {process.env.NEXT_PUBLIC_SITE_NAME}
								</a>
							</li>
							<li>
								<a href='#' className='hover:text-primary transition-colors'>
									Careers
								</a>
							</li>
							<li>
								<a href='#' className='hover:text-primary transition-colors'>
									{process.env.NEXT_PUBLIC_SITE_NAME} Blog
								</a>
							</li>
							<li>
								<a href='#' className='hover:text-primary transition-colors'>
									Terms & Conditions
								</a>
							</li>
						</ul>
					</div>

					{/* Mobile Apps */}
					<div>
						<h3 className='font-bold text-white mb-4'>Mobile Apps</h3>
						<div className='space-y-3'>
							<a href='#' className='block'>
								<img
									src='https://upload.wikimedia.org/wikipedia/commons/thumb/7/78/Google_Play_Store_badge_EN.svg/270px-Google_Play_Store_badge_EN.svg.png'
									alt='Google Play'
									className='h-10'
								/>
							</a>
							<a href='#' className='block'>
								<img
									src='https://upload.wikimedia.org/wikipedia/commons/thumb/3/3c/Download_on_the_App_Store_Badge.svg/270px-Download_on_the_App_Store_Badge.svg.png'
									alt='App Store'
									className='h-10'
								/>
							</a>
						</div>
					</div>

					{/* Download App */}
					<div>
						<h3 className='font-bold text-white mb-4'>Download App</h3>
						<div className='bg-white p-2 rounded-lg inline-block'>
							<div className='w-20 h-20 bg-gray-200 flex items-center justify-center text-xs text-text-primary'>
								QR Code
							</div>
						</div>
					</div>
				</div>

				<div className='border-t border-white/10 mt-10 pt-8 text-center text-sm text-white/60'>
					<p>&copy; {new Date().getFullYear()} {process.env.NEXT_PUBLIC_SITE_NAME}. All rights reserved.</p>
				</div>
			</div>
		</footer>
	);
};

export default Footer;
