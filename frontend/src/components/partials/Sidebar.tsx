"use client";

import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { Search, LogOut } from "lucide-react";
type Props = { closeSidebar: () => void; routes: any[]; isOpen?: boolean };

function isItemActive(
	item: any,
	pathname: string,
	searchParams: URLSearchParams,
): boolean {
	if (item.href) {
		const itemUrl = new URL(item.href, window.location.origin);
		const itemPath = itemUrl.pathname;
		const itemParams = itemUrl.searchParams;

		if (pathname === itemPath) {
			if (itemParams.toString() === "") {
				return searchParams.toString() === "";
			}
			for (const [key, value] of itemParams.entries()) {
				if (searchParams.get(key) !== value) {
					return false;
				}
			}
			return true;
		}
		return false;
	}
	if (item.children) {
		return item.children.some((child: any) =>
			isItemActive(child, pathname, searchParams),
		);
	}
	return false;
}

const SidebarMenuItem = ({
	item,
	level,
	openMenus,
	setOpenMenus,
	pathname,
	searchParams,
	isMobile,
	closeSidebar,
	parentKey,
	toggleMenuAt,
	parentColors = [],
}: any) => {
	const hasChildren = !!item.children;
	const isOpen = openMenus[item.key];
	const isActive = isItemActive(item, pathname, searchParams);
	const itemClass =
		"sb-nav-item" +
		(hasChildren && isOpen ? " sb-mm-active" : "") +
		(isActive ? " sb-active" : "");
	const linkClass = "sb-nav-link" + (isActive ? " sb-active" : "");

	const handleMenuClick = () => {
		if (isMobile) closeSidebar();
	};

	const allColors = item.color ? [...parentColors, item.color] : parentColors;

	return (
		<li className={itemClass} key={item.key}>
			{item.href && !hasChildren ? (
				<Link href={item.href} className={linkClass} onClick={handleMenuClick}>
					{level > 1 && (
						<div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
							{allColors.slice(0, 2).map((color, index) => (
								<span
									key={index}
									style={{
										display: "inline-block",
										width: "8px",
										height: "8px",
										borderRadius: "50%",
										backgroundColor: color,
										marginRight: "2px",
									}}
								/>
							))}
						</div>
					)}
					{item.icon && <span className='sb-nav-icon'>{item.icon}</span>}
					<span className='sb-nav-text'>{item.label}</span>
				</Link>
			) : (
				<>
					<span
						style={{ cursor: "pointer" }}
						className={linkClass}
						onClick={() => toggleMenuAt(item, parentKey)}
						aria-expanded={isOpen ? "true" : "false"}>
						{level > 1 && (
							<div
								style={{ display: "flex", alignItems: "center", gap: "4px" }}>
								{allColors.slice(0, 2).map((color, index) => (
									<span
										key={index}
										style={{
											display: "inline-block",
											width: "8px",
											height: "8px",
											borderRadius: "50%",
											backgroundColor: color,
											marginRight: "2px",
										}}
									/>
								))}
							</div>
						)}
						{item.icon && <span className='sb-nav-icon'>{item.icon}</span>}
						<span className='sb-nav-text'>{item.label}</span>
						<span className='sb-nav-arrow'></span>
					</span>

					<ul
						className={`sb-nav-list level-${level + 1}`}
						style={{
							maxHeight: isOpen ? "1000px" : "0px",
							overflow: "hidden",
							opacity: isOpen ? 1 : 0,
							transition:
								"max-height 0.32s cubic-bezier(.4,0,.2,1), opacity 0.22s ease",
						}}>
						{hasChildren &&
							item.children.map((child: any) => (
								<SidebarMenuItem
									key={child.key}
									item={child}
									level={level + 1}
									openMenus={openMenus}
									setOpenMenus={setOpenMenus}
									pathname={pathname}
									searchParams={searchParams}
									isMobile={isMobile}
									closeSidebar={closeSidebar}
									parentKey={item.key}
									toggleMenuAt={toggleMenuAt}
									parentColors={allColors}
								/>
							))}
					</ul>
				</>
			)}
		</li>
	);
};

const Sidebar: React.FC<Props> = ({ closeSidebar, routes, isOpen = true }) => {
	const [openMenus, setOpenMenus] = useState<Record<string, boolean>>({});
	const [search, setSearch] = useState("");
	const [siteName, setSiteName] = useState("");
	const [isMobile, setIsMobile] = useState(false);
	const pathname = usePathname();
	const searchParams = useSearchParams();

	const parentMapRef = useRef<Record<string, string | null>>({});

	const filterRoutes = (items: any[], searchTerm: string): any[] => {
		return items.reduce((acc, item) => {
			const matches = item.label
				.toLowerCase()
				.includes(searchTerm.toLowerCase());
			let filteredChildren: any[] = [];
			if (item.children) {
				filteredChildren = filterRoutes(item.children, searchTerm);
			}
			if (matches || filteredChildren.length > 0) {
				acc.push({
					...item,
					children:
						filteredChildren.length > 0 ? filteredChildren : item.children,
				});
			}
			return acc;
		}, []);
	};

	const filteredRoutes = search ? filterRoutes(routes, search) : routes;

	useEffect(() => {
		const map: Record<string, string | null> = {};
		const build = (items: any[], parent: string | null = null) => {
			items.forEach((it) => {
				map[it.key] = parent;
				if (it.children) build(it.children, it.key);
			});
		};
		build(routes, null);
		parentMapRef.current = map;
	}, [routes]);

	const collectDescendants = (node: any) => {
		const res: string[] = [];
		const walk = (n: any) => {
			if (!n?.children) return;
			n.children.forEach((c: any) => {
				res.push(c.key);
				if (c.children) walk(c);
			});
		};
		walk(node);
		return res;
	};

	const toggleMenuAt = (item: any, parentKey: string | null) => {
		setOpenMenus((prev) => {
			const currentlyOpen = !!prev[item.key];
			if (currentlyOpen) {
				const descendants = collectDescendants(item);
				const next = { ...prev, [item.key]: false };
				descendants.forEach((k) => (next[k] = false));
				return next;
			} else {
				const next: Record<string, boolean> = { ...prev };
				Object.keys(parentMapRef.current).forEach((k) => {
					if (parentMapRef.current[k] === parentKey) next[k] = false;
				});
				next[item.key] = true;
				return next;
			}
		});
	};

	useEffect(() => {
		const initialOpen: Record<string, boolean> = {};
		routes.forEach((route) => {
			if (route.children && isItemActive(route, pathname, searchParams)) {
				initialOpen[route.key] = true;
			}
		});
		if (Object.keys(initialOpen).length)
			setOpenMenus((prev) => ({ ...prev, ...initialOpen }));

		const checkMobile = () => setIsMobile(window.innerWidth <= 1024);
		checkMobile();
		window.addEventListener("resize", checkMobile);
		return () => window.removeEventListener("resize", checkMobile);
	}, [pathname, searchParams, routes]);

	useEffect(() => {
		const fetchData = async () => {
			try {
				const res = await fetch(
					`${process.env.NEXT_PUBLIC_API_URL}/common/fetch/settings/information`,
					{ cache: "no-store" } // force fresh fetch
				);

				if (!res.ok) throw new Error("Fetch failed");

				const data = await res.json();
				setSiteName(data?.site_name);

				// ✅ Update cache
				localStorage.setItem("site_settings", JSON.stringify(data));
			} catch (err) {
				console.error("Fetch failed:", err);
			}
		};

		// ✅ Detect hard reload
		const navigation = performance.getEntriesByType("navigation")[0];
		const isHardReload = navigation?.type === "reload";

		if (isHardReload) {
			fetchData();
		} else {
			const cached = localStorage.getItem("site_settings");

			if (cached) {
				const data = JSON.parse(cached);
				setSiteName(data?.site_name);
			} else {
				fetchData();
			}
		}
	}, []);

	const logoutRoute = routes.find((r) => r.key === "logout");

	return (
		<>
			<nav
				className={`sb-sidebar${isOpen ? " sb-open" : ""}${isMobile ? (isOpen ? " sb-mobile-open" : " sb-mobile-closed") : ""
					}`}
				style={{
					zIndex: 110,
				}}>
				<div className='sb-sidebar-header'>
					<div className='sb-logo'>
						<span className='sb-logo-text'>{siteName || process.env.NEXT_PUBLIC_SITE_NAME}</span>
					</div>
					{isMobile && (
						<button
							className='sb-close-btn'
							onClick={closeSidebar}
							aria-label='Close sidebar'>
							&times;
						</button>
					)}
				</div>
				<div className='sb-nav-wrap'>
					<div className='px-3 mb-3 position-relative'>
						<input
							className='form-control bg-transparent rounded-2 form-control-sm text-white fs-14'
							type='text'
							name=''
							placeholder='Search in menu'
							id='menu-search'
							onChange={(e) => setSearch(e.target.value)}
						/>
						<span
							className='absolute-top-right pr-3 mr-3'
							style={{ marginTop: "10px" }}>
							<Search size={16} />
						</span>
					</div>
					<ul className='sb-nav-list' id='main-menu'>
						{filteredRoutes.map((item) => (
							<SidebarMenuItem
								key={item.key}
								item={item}
								level={1}
								openMenus={openMenus}
								setOpenMenus={setOpenMenus}
								pathname={pathname}
								searchParams={searchParams}
								isMobile={isMobile}
								closeSidebar={closeSidebar}
								parentKey={null}
								toggleMenuAt={toggleMenuAt}
							/>
						))}
					</ul>
				</div>
				<div className='sb-sidebar-footer'>
					{logoutRoute ? (
						<Link
							href={logoutRoute.href}
							className='sb-footer-icon d-flex align-items-center justify-content-center'
							style={{
								color: "#fff",
								background: "#2563EB",
								borderRadius: "8px",
								padding: "8px 20px",
								fontSize: "0.9rem",
								textDecoration: "none",
								width: "90%",
								margin: "0 auto",
								gap: "8px",
							}}>
							<LogOut size={18} />
							<span>Logout</span>
						</Link>
					) : null}
				</div>
			</nav>
		</>
	);
};
export default Sidebar;
