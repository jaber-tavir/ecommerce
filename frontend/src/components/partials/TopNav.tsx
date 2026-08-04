"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { deleteCookie, getCookie } from "cookies-next";
import AvatarImage from "../AvatarImage";
import { Bell } from "lucide-react";
import Link from "next/link";

interface NavProps {
	toggleSidebar: () => void;
	navLinks: { label: string; href: string }[];
	isOpen?: boolean;
}

const TopNav: React.FC<NavProps> = ({
	toggleSidebar,
	navLinks,
	isOpen = true,
}) => {
	const [isDropdownOpen, setIsDropdownOpen] = useState(false);
	const router = useRouter();
	const pathname = usePathname();

	const toggleDropdown = () => setIsDropdownOpen(!isDropdownOpen);
	const cookieData = getCookie("loginUser") as string | undefined;
	const loginUser = cookieData ? JSON.parse(cookieData) : null;
	const [siteName, setSiteName] = useState("");

	const logout = () => {
		["token", "loginUser"].forEach((name) => deleteCookie(name));
		router.replace("/login");
		window.location.reload();
	};
	
	return (
		<div>
			<div
				className='topbar-wrap d-flex align-items-center justify-content-between'
				style={{
					width: "100%",
					height: "50px",
					gap: "16px",
					padding: "0 24px",
					position: "fixed",
					top: 0,
					right: 0,
					zIndex: 100,
					maxWidth: isOpen ? "calc(100vw - 297px)" : "100%",
					backgroundColor: "#f8f8f8",
					transition: "max-width 0.3s ease",
					boxShadow: "0 2px 4px rgba(0, 0, 0, 0.1)",
				}}>
				<div className='topbar-left d-flex align-items-center'>
					<button
						onClick={toggleSidebar}
						className='btn btn-sm p-0 mr-3'
						type='button'>
						<i className='las la-bars fs-20 text-dark'></i>
					</button>

					<div className='topbar-logo-wrap d-flex align-items-center'>
						<a href='#' className='d-block fw-700 fs-20 text-dark'>
							{/* {process.env.NEXT_PUBLIC_SITE_NAME}  */}
							{loginUser?.user_type.toUpperCase()}
						</a>
					</div>
					<div className='d-none d-xl-flex align-items-center ml-4'>
						{navLinks.map((link) => (
							<a
								key={link.href}
								href={link.href}
								className={`fs-13 fw-600 d-flex align-items-center justify-content-center mx-2${pathname === link.href ? " active" : ""
									}`}
								style={{ textDecoration: "none" }}>
								{link.label}
							</a>
						))}
					</div>
				</div>
				<div className='topbar-right d-flex align-items-center'>
					<div className='mr-3 d-none'>
						<div className='align-items-stretch d-flex dropdown'>
							<a
								className='dropdown-toggle no-arrow'
								data-toggle='dropdown'
								href='#'
								role='button'
								aria-haspopup='false'
								aria-expanded='false'>
								<span
									className='btn btn-topbar btn-circle btn-light p-0 d-flex justify-content-center align-items-center'
									data-toggle='tooltip'
									data-title='Notification'>
									<span className='d-flex align-items-center position-relative'>
										<div className='px-2 hov-svg-dark'>
											<Bell size={14} />
										</div>
										<span className='badge badge-sm badge-dot badge-circle badge-danger position-absolute absolute-top-right'></span>
									</span>
								</span>
							</a>
						</div>
					</div>
					<div className='topbar-item'>
						<div className='dropdown'>
							<button
								className='btn btn-sm p-0'
								type='button'
								onClick={toggleDropdown}>
								<span className='d-flex align-items-center'>
									<span className='d-none d-md-block'>
										<span className='d-block fw-500'>{loginUser?.name}</span>
										<span className='d-block small opacity-60 text-right'>
											{loginUser?.user_type}
										</span>
									</span>
									<span className='size-40px rounded-content overflow-hidden ml-md-2'>
										<AvatarImage
											className='img-fit'
											src={
												`${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${loginUser?.avatar}` ||
												"/assets/img/placeholder.jpg"
											}
										/>
									</span>
								</span>
							</button>
							{isDropdownOpen && (
								<div className='dropdown-menu dropdown-menu-right show'>
									<Link
										className='dropdown-item'
										href={`/${loginUser?.user_type}/profile`}>
										<i className='las la-user'></i> Profile
									</Link>

									<div
										onClick={(e) => {
											e.preventDefault();
											e.stopPropagation();
											logout();
										}}
										style={{ cursor: "pointer" }}
										className='dropdown-item text-danger'>
										<i className='las la-sign-out-alt'></i>

										<span>Logout</span>
									</div>
								</div>
							)}
						</div>
					</div>
				</div>
			</div>
		</div>
	);
};

export default TopNav;
