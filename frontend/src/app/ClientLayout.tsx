
"use client";
import FloatingCart from "../home_components/FloatingCart";
import { usePathname } from "next/navigation";
import { Toaster } from "react-hot-toast";
import { redirect } from "next/navigation";
import { useEffect } from "react";
const layout = ({ children }) => {
	const pathname = usePathname();

	const hideOnPages = ["/cart", "/checkout", "/product-details", "/", "/checkout-tab", "/my-account", "/wishlist"];

	const showFloatingCart = hideOnPages.includes(pathname);
	useEffect(() => {
		const handleKey = (e) => {
			const isCtrlShiftR =
				(e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === "r";

			if (isCtrlShiftR) {
				console.log("Hard refresh detected. Clearing localStorage cache...");
				const keysToClear = [
					"logo_cache",
					"home_data_cache_v1",
					"home_data_cache_expiry_v1",
					"footer_cache_v1",
					"footer_cache_expiry_v1",
					"category_cache_v1",
					"category_cache_expiry_v1"
				];

				keysToClear.forEach((key) => {
					localStorage.removeItem(key);
				});
			}
		};

		window.addEventListener("keydown", handleKey);

		return () => window.removeEventListener("keydown", handleKey);
	}, []);

	return (
		<html lang='en'>
			<head>
				{/* Google Font */}


				<link rel='preconnect' href='https://fonts.googleapis.com' />
				<link
					rel='preconnect'
					href='https://fonts.gstatic.com'
					crossOrigin='anonymous'
				/>
				<link
					href='https://fonts.googleapis.com/css2?family=Public+Sans:wght@100;200;300;400;500;600;700;800;900&display=swap'
					rel='stylesheet'
				/>
				<link href="https://fonts.googleapis.com/css2?family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&display=swap" rel="stylesheet"></link>
				<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Serif:ital,wght@0,100;0,200;0,300;0,400;0,500;0,600;0,700;1,100;1,200;1,300;1,400;1,500;1,600;1,700&display=swap" rel="stylesheet"></link>

				<style>

					{`body { font-family: 'Inter', sans-serif; }`}

				</style>
			</head>
			<body>
				{children}
				<Toaster position="top-right" reverseOrder={false} />
				{/* {showFloatingCart && <FloatingCart />} */}
				
			</body>

		</html>
	);
};

export default layout;