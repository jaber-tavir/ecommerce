"use client";

import { ReactNode, useState, useEffect } from "react";
import Sidebar from "./Sidebar";
import TopNav from "./TopNav";
import "../../app/page.module.css";
import "../../app/globals.css";
import "bootstrap/dist/css/bootstrap.min.css";

import { ToastContainer } from "react-toastify";

interface LayoutProps {
	children: ReactNode;
	siteName?: string;
	version?: string;
	routes?: any[];
	navLinks?: any[];
}

export default function Layout({
	children,
	siteName = process.env.NEXT_PUBLIC_SITE_NAME,
	version = "1.0.0",
	routes = [],
	navLinks = [],
}: LayoutProps) {
	const [isOpen, setIsOpen] = useState(true);
	

	useEffect(() => {
		const body = document.body;
		if (isOpen) {
			body.classList.add("side-menu-open");
			body.classList.remove("side-menu-closed");
		} else {
			body.classList.add("side-menu-closed");
			body.classList.remove("side-menu-open");
		}
	}, [isOpen]);

	useEffect(() => {
		const handleResize = () => {
			if (window.innerWidth <= 1024) {
				setIsOpen(false);
			} else {
				setIsOpen(true);
			}
		};
		handleResize();
		window.addEventListener("resize", handleResize);
		return () => window.removeEventListener("resize", handleResize);
	}, []);

	const toggleSidebar = () => setIsOpen((prev) => !prev);

	const closeSidebar = () => setIsOpen(false);

	return (
		<>
			
			<link rel='stylesheet' href='/assets/css/vendors.css' />
			<link rel='stylesheet' href='/assets/css/aiz-core.css' />
			
			<div className='d-flex'>
				<Sidebar closeSidebar={closeSidebar} routes={routes} isOpen={isOpen} />
				<div
					style={{ backgroundColor: "#f8f8f8", paddingTop: "50px" }}
					className={
						`sb-main-content flex flex-col min-h-screen w-100 ${
							isOpen ? "sb-sidebar-open" : ""
						}` /* ${visible ? " d-none" : ""} */
					}>
					<TopNav
						toggleSidebar={toggleSidebar}
						navLinks={navLinks}
						isOpen={isOpen}
					/>
					<div
						className='flex-grow py-2'
						style={{ minHeight: "calc(100vh - 105px)" }}>
						<div className='px-4 lg:px-6'>{children}</div>
					</div>
					<div className='bg-white text-center py-3 px-15px px-lg-25px mt-auto border-top'>
						<p className='mb-0'>
							&copy; {siteName} v{version}
						</p>
					</div>
				</div>
			</div>
			<ToastContainer
				position='top-right'
				autoClose={3000}
				hideProgressBar={false}
				newestOnTop={false}
				closeOnClick
				rtl={false}
				pauseOnFocusLoss
				draggable
				pauseOnHover
			/>{" "}
			
		</>
	);
}
