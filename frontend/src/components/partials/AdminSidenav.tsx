// src/components/partials/AdminSidenav.tsx
"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
type Props = { closeSidebar: () => void };
const AdminSidebar: React.FC<Props> = ({ closeSidebar }) => {
  const [openMenus, setOpenMenus] = useState<Record<string, boolean>>({});
  const [search, setSearch] = useState("");
  const [isMobile, setIsMobile] = useState(false);
  const pathname = usePathname();

  const parentMenus = ["orders","products","seller","offers-deals","notification","reviews","users","site-setting","api-integration","report","help-support"];

  const toggleMenu = (menu: string) => {
    setOpenMenus((prev) => ({ ...prev, [menu]: !prev[menu] }));
  };

  useEffect(() => {
    parentMenus.forEach((menu) => {
      if (pathname.startsWith(`/admin/${menu}`)) {
        setOpenMenus((prev) => ({ ...prev, [menu]: true }));
      }
    });
    if (pathname.startsWith(`/admin/category`) || pathname.startsWith(`/admin/sub-category`) || pathname.startsWith(`/admin/child-category`)|| pathname.startsWith(`/admin/brand`) || pathname.startsWith(`/admin/color`) || pathname.startsWith(`/admin/size`)){
      setOpenMenus((prev) => ({ ...prev, ["products"]: true }));
    }
    const checkMobile = () => setIsMobile(window.innerWidth <= 768);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);

  }, [pathname]);

  return (
    <div className="aiz-sidebar-wrap">
      <div className="aiz-sidebar left c-scrollbar">
        <div className="aiz-side-nav-logo-wrap ">
          <a href="#" className="d-block text-left ">
            {/* <img className="mw-100 brand-icon" src=""
                        alt="{process.env.NEXT_PUBLIC_SITE_NAME}"/> */}
            <span>{process.env.NEXT_PUBLIC_SITE_NAME}</span>
          </a>
          {isMobile && (
            <span onClick={closeSidebar} style={{ position: "absolute", top: "12px", right: "15px", background: "#747474", borderRadius: "50%", padding: "4px 8px", color: "white" }}><i className="las la-times"></i></span>
          )}

        </div>
        <div className="aiz-side-nav-wrap ">
          <div className="px-3 mb-3 position-relative ">
            <input
              className="form-control bg-transparent rounded-2 form-control-sm text-white fs-14"
              type="text"
              name=""
              placeholder="Search in menu"
              id="menu-search"
              onChange={(e) => setSearch(e.target.value)}
            />
            <span
              className="absolute-top-right pr-3 mr-3"
              style={{ marginTop: "10px" }}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                viewBox="0 0 16 16"
              >
                <path
                  id="search_FILL0_wght200_GRAD0_opsz20"
                  d="M176.921-769.231l6.255-6.255a5.99,5.99,0,0,0,1.733.949,5.687,5.687,0,0,0,1.885.329,5.317,5.317,0,0,0,3.9-1.608,5.31,5.31,0,0,0,1.609-3.9,5.322,5.322,0,0,0-1.608-3.9,5.306,5.306,0,0,0-3.9-1.611,5.321,5.321,0,0,0-3.9,1.609,5.312,5.312,0,0,0-1.611,3.9,5.554,5.554,0,0,0,.35,1.946,6.043,6.043,0,0,0,.929,1.672l-6.255,6.255Zm9.874-5.82a4.51,4.51,0,0,1-3.317-1.352,4.51,4.51,0,0,1-1.352-3.317,4.51,4.51,0,0,1,1.352-3.317,4.51,4.51,0,0,1,3.317-1.352,4.51,4.51,0,0,1,3.317,1.352,4.51,4.51,0,0,1,1.352,3.317,4.51,4.51,0,0,1-1.352,3.317A4.51,4.51,0,0,1,186.8-775.051Z"
                  transform="translate(-176.307 785.231)"
                  fill="#4e5767"
                />
              </svg>
            </span>
          </div>
          <ul className="aiz-side-nav-list " id="search-menu"></ul>
          <ul
            className="aiz-side-nav-list"
            id="main-menu"
            data-toggle="aiz-side-menu"
          >
            <li className="aiz-side-nav-item ">
              <Link
                href="/admin"
                className={`aiz-side-nav-link ${pathname === "/admin" ? "active" : ""}`}
              >
                <div className="aiz-side-nav-icon">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="16"
                    height="16"
                    viewBox="0 0 16 16"
                  >
                    <path
                      id="_3d6902ec768df53cd9e274ca8a57e401"
                      data-name="3d6902ec768df53cd9e274ca8a57e401"
                      d="M18,12.286a1.715,1.715,0,0,0-1.714-1.714h-4a1.715,1.715,0,0,0-1.714,1.714v4A1.715,1.715,0,0,0,12.286,18h4A1.715,1.715,0,0,0,18,16.286Zm-8.571,0a1.715,1.715,0,0,0-1.714-1.714h-4A1.715,1.715,0,0,0,2,12.286v4A1.715,1.715,0,0,0,3.714,18h4a1.715,1.715,0,0,0,1.714-1.714Zm7.429,0v4a.57.57,0,0,1-.571.571h-4a.57.57,0,0,1-.571-.571v-4a.57.57,0,0,1,.571-.571h4a.57.57,0,0,1,.571.571Zm-8.571,0v4a.57.57,0,0,1-.571.571h-4a.57.57,0,0,1-.571-.571v-4a.57.57,0,0,1,.571-.571h4a.57.57,0,0,1,.571.571ZM9.429,3.714A1.715,1.715,0,0,0,7.714,2h-4A1.715,1.715,0,0,0,2,3.714v4A1.715,1.715,0,0,0,3.714,9.429h4A1.715,1.715,0,0,0,9.429,7.714Zm8.571,0A1.715,1.715,0,0,0,16.286,2h-4a1.715,1.715,0,0,0-1.714,1.714v4a1.715,1.715,0,0,0,1.714,1.714h4A1.715,1.715,0,0,0,18,7.714Zm-9.714,0v4a.57.57,0,0,1-.571.571h-4a.57.57,0,0,1-.571-.571v-4a.57.57,0,0,1,.571-.571h4a.57.57,0,0,1,.571.571Zm8.571,0v4a.57.57,0,0,1-.571.571h-4a.57.57,0,0,1-.571-.571v-4a.57.57,0,0,1,.571-.571h4a.57.57,0,0,1,.571.571Z"
                      transform="translate(-2 -2)"
                      fill="#575b6a"
                      fillRule="evenodd"
                    />
                  </svg>
                </div>
                <span className="aiz-side-nav-text">Dashboard</span>
              </Link>
            </li>
            <li className="aiz-side-nav-item">
              <Link
                href="/admin/pos"
                className={`aiz-side-nav-link ${pathname === "/admin/pos" ? "active" : ""}`}
              >
                <div className="aiz-side-nav-icon">
                  <svg xmlns="http://www.w3.org/2000/svg" width="13.79" height="16" viewBox="0 0 13.79 16">
                    <g id="_371925cdd3f531725a9fa8f3ebf8fe9e" data-name="371925cdd3f531725a9fa8f3ebf8fe9e" transform="translate(-2.26 0)">
                      <path id="Path_40673" data-name="Path 40673" d="M10.69,7H3.26a1.025,1.025,0,0,0-1,1V18.45a1.03,1.03,0,0,0,1,1.05h7.43a1.03,1.03,0,0,0,1.03-1.03V8A1.025,1.025,0,0,0,10.69,7ZM4.94,17.86H3.995v-.95H4.94Zm0-2.355H3.995v-.95H4.94Zm0-2.355H3.995V12.2H4.94Zm2.5,4.71H6.5v-.95h.955Zm0-2.355H6.5v-.95h.955Zm0-2.355H6.5V12.2h.955Zm2.5,4.71H8.99v-.95h.95Zm0-2.355H8.99v-.95h.95Zm0-2.355H8.99V12.2h.95Zm.325-3a.17.17,0,0,1-.165.17H3.835a.17.17,0,0,1-.165-.17V8.795a.165.165,0,0,1,.165-.165H10.13a.165.165,0,0,1,.165.165Zm5.09-1.45H15.13v9.09h.25a.67.67,0,0,0,.67-.67V9.375a.67.67,0,0,0-.695-.675Z" transform="translate(0 -3.5)" fill="#4e5767"></path>
                      <rect id="Rectangle_20842" data-name="Rectangle 20842" width="1.465" height="9.095" transform="translate(12.185 5.2)" fill="#4e5767"></rect>
                      <rect id="Rectangle_20843" data-name="Rectangle 20843" width="0.63" height="9.095" transform="translate(14.06 5.2)" fill="#4e5767"></rect>
                      <path id="Path_40674" data-name="Path 40674" d="M13.895.895a.89.89,0,0,0-.26-.635A.91.91,0,0,0,13,0a.895.895,0,0,0-.91.895v.53h1.79Zm-2.2,0a.76.76,0,0,1,0-.145.68.68,0,0,1,0-.1h.01A.5.5,0,0,1,11.755.5.43.43,0,0,1,11.79.4a1.2,1.2,0,0,1,.145-.26.5.5,0,0,1,.04-.055L12.045,0H7.995A.815.815,0,0,0,7.18.81V3.03h4.5Z" transform="translate(-2.46)" fill="#4e5767"></path>
                    </g>
                  </svg>
                </div>
                <span className="aiz-side-nav-text">POS</span>
              </Link>
            </li>

            <li
              className={`aiz-side-nav-item ${openMenus["orders"] ? "mm-active" : ""
                }`}
            >
              <span style={{ cursor: "pointer" }}
                className={`aiz-side-nav-link ${pathname.startsWith("/admin/orders") ? "active" : ""}`}
                onClick={() => toggleMenu("orders")}
                aria-expanded={openMenus["orders"] ? "true" : "false"}
              >
                <div className="aiz-side-nav-icon">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="16"
                    height="13.714"
                    viewBox="0 0 16 13.714"
                  >
                    <g
                      id="Layer_2"
                      data-name="Layer 2"
                      transform="translate(-2 -4)"
                    >
                      <path
                        id="Path_40719"
                        data-name="Path 40719"
                        d="M17.429,4H2.571A.571.571,0,0,0,2,4.571V8a.571.571,0,0,0,.571.571h.571v8.571a.571.571,0,0,0,.571.571H16.286a.571.571,0,0,0,.571-.571V8.571h.571A.571.571,0,0,0,18,8V4.571A.571.571,0,0,0,17.429,4ZM15.714,16.571H4.286v-8H15.714Zm1.143-9.143H3.143V5.143H16.857Z"
                        fill="#575b6a"
                      />
                      <path
                        id="Path_40720"
                        data-name="Path 40720"
                        d="M12.571,15.143H16A.571.571,0,0,0,16,14H12.571a.571.571,0,0,0,0,1.143Z"
                        transform="translate(-4.286 -4.286)"
                        fill="#575b6a"
                      />
                    </g>
                  </svg>
                </div>
                <span className="aiz-side-nav-text">Orders</span>
                <span className="aiz-side-nav-arrow"></span>
              </span>
              {openMenus["orders"] && (
                <ul className="aiz-side-nav-list level-2 mm-collapse mm-show">
                  <li className="aiz-side-nav-item">
                    <Link
                      className={`aiz-side-nav-link ${pathname === "/admin/orders" ? "active" : ""}`}
                      href="/admin/orders">
                      <span className="menu-dot blue"></span>
                      <span className="aiz-side-nav-text">All Order</span>
                    </Link>
                  </li>
                  <li className="aiz-side-nav-item">
                    <Link
                      className={`aiz-side-nav-link ${pathname === "/admin/orders/pending" ? "active" : ""}`}
                      href="/admin/orders/pending">
                      <span className="menu-dot orange"></span>
                      <span className="aiz-side-nav-text">Pending</span>
                    </Link>
                  </li>
                  <li className="aiz-side-nav-item">
                    <Link
                      className={`aiz-side-nav-link ${pathname === "/admin/orders/processing" ? "active" : ""}`}
                      href="/admin/orders/processing">
                      <span className="menu-dot green"></span>
                      <span className="aiz-side-nav-text">Processing</span>
                    </Link>
                  </li>
                  <li className="aiz-side-nav-item">
                    <Link
                      className={`aiz-side-nav-link ${pathname === "/admin/orders/pre-order" ? "active" : ""}`}
                      href="/admin/orders/pre-order">
                      <span className="menu-dot purple"></span>
                      <span className="aiz-side-nav-text">Pre Order</span>
                    </Link>
                  </li>

                  <li className="aiz-side-nav-item">
                    <Link
                      className={`aiz-side-nav-link ${pathname === "/admin/orders/cancel" ? "active" : ""}`}
                      href="/admin/orders/cancel">
                      <span className="menu-dot teal"></span>
                      <span className="aiz-side-nav-text">Cancel</span>
                    </Link>
                  </li>

                  <li className="aiz-side-nav-item">
                    <Link
                      className={`aiz-side-nav-link ${pathname === "/admin/orders/in-courier" ? "active" : ""}`}
                      href="/admin/orders/in-courier">
                      <span className="menu-dot red"></span>
                      <span className="aiz-side-nav-text">In Courier</span>
                    </Link>
                  </li>
                  <li className="aiz-side-nav-item">
                    <Link
                      className={`aiz-side-nav-link ${pathname === "/admin/orders/completed" ? "active" : ""}`}
                      href="/admin/orders/completed">
                      <span className="menu-dot brown"></span>
                      <span className="aiz-side-nav-text">Completed</span>
                    </Link>
                  </li>
                  <li className="aiz-side-nav-item">
                    <Link
                      className={`aiz-side-nav-link ${pathname === "/admin/orders/return" ? "active" : ""}`}
                      href="/admin/orders/return">
                      <span className="menu-dot yellow"></span>
                      <span className="aiz-side-nav-text">Return</span>
                    </Link>
                  </li>
                  <li className="aiz-side-nav-item">
                    <Link
                      className={`aiz-side-nav-link ${pathname === "/admin/orders/in-house-sales" ? "active" : ""}`}
                      href="/admin/orders/in-house-sales">
                      <span className="menu-dot pink"></span>
                      <span className="aiz-side-nav-text">In House Sales</span>
                    </Link>
                  </li>
                </ul>
              )}
            </li>
            <li
              className={`aiz-side-nav-item ${openMenus["products"] ? "mm-active" : ""
                }`}
            >
              <span style={{ cursor: "pointer" }}
                className={`aiz-side-nav-link ${pathname.startsWith("/admin/products") || pathname.startsWith("/admin/category") || pathname.startsWith("/admin/sub-category") || pathname.startsWith("/admin/child-category") || pathname.startsWith("/admin/brand") || pathname.startsWith("/admin/color") || pathname.startsWith("/admin/size-charts") ? "active" : ""}`}
                onClick={() => toggleMenu("products")}
                aria-expanded={
                  openMenus["products"] ? "true" : "false"
                }
              >
                <div className="aiz-side-nav-icon">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="13.79"
                    height="16"
                    viewBox="0 0 13.79 16"
                  >
                    <g
                      id="_371925cdd3f531725a9fa8f3ebf8fe9e"
                      data-name="371925cdd3f531725a9fa8f3ebf8fe9e"
                      transform="translate(-2.26 0)"
                    >
                      <path
                        id="Path_40673"
                        data-name="Path 40673"
                        d="M10.69,7H3.26a1.025,1.025,0,0,0-1,1V18.45a1.03,1.03,0,0,0,1,1.05h7.43a1.03,1.03,0,0,0,1.03-1.03V8A1.025,1.025,0,0,0,10.69,7ZM4.94,17.86H3.995v-.95H4.94Zm0-2.355H3.995v-.95H4.94Zm0-2.355H3.995V12.2H4.94Zm2.5,4.71H6.5v-.95h.955Zm0-2.355H6.5v-.95h.955Zm0-2.355H6.5V12.2h.955Zm2.5,4.71H8.99v-.95h.95Zm0-2.355H8.99v-.95h.95Zm0-2.355H8.99V12.2h.95Zm.325-3a.17.17,0,0,1-.165.17H3.835a.17.17,0,0,1-.165-.17V8.795a.165.165,0,0,1,.165-.165H10.13a.165.165,0,0,1,.165.165Zm5.09-1.45H15.13v9.09h.25a.67.67,0,0,0,.67-.67V9.375a.67.67,0,0,0-.695-.675Z"
                        transform="translate(0 -3.5)"
                        fill="#4e5767"
                      ></path>
                      <rect
                        id="Rectangle_20842"
                        data-name="Rectangle 20842"
                        width="1.465"
                        height="9.095"
                        transform="translate(12.185 5.2)"
                        fill="#4e5767"
                      ></rect>
                      <rect
                        id="Rectangle_20843"
                        data-name="Rectangle 20843"
                        width="0.63"
                        height="9.095"
                        transform="translate(14.06 5.2)"
                        fill="#4e5767"
                      ></rect>
                      <path
                        id="Path_40674"
                        data-name="Path 40674"
                        d="M13.895.895a.89.89,0,0,0-.26-.635A.91.91,0,0,0,13,0a.895.895,0,0,0-.91.895v.53h1.79Zm-2.2,0a.76.76,0,0,1,0-.145.68.68,0,0,1,0-.1h.01A.5.5,0,0,1,11.755.5.43.43,0,0,1,11.79.4a1.2,1.2,0,0,1,.145-.26.5.5,0,0,1,.04-.055L12.045,0H7.995A.815.815,0,0,0,7.18.81V3.03h4.5Z"
                        transform="translate(-2.46)"
                        fill="#4e5767"
                      ></path>
                    </g>
                  </svg>
                </div>
                <span className="aiz-side-nav-text">Products Management</span>
                <span className="aiz-side-nav-arrow"></span>
              </span>
              {openMenus["products"] && (
                <ul className="aiz-side-nav-list level-2 mm-collapse mm-show">
                  <li className="aiz-side-nav-item ">
                    <Link
                      className={`aiz-side-nav-link ${pathname === "/admin/products" ? "active" : ""}`}
                      href="/admin/products"
                    >
                      <span className="menu-dot pink"></span>
                      <span className="aiz-side-nav-text">Add Product</span>
                    </Link>
                  </li>
                  <li className="aiz-side-nav-item">
                    <Link
                      href="/admin/in-house-product-list"
                      className="aiz-side-nav-link"
                    >
                      <span className="menu-dot red"></span>
                      <span className="aiz-side-nav-text">
                        In House Product List
                      </span>
                    </Link>
                  </li>
                  <li className="aiz-side-nav-item">
                    <Link
                      href="/admin/category"
                      className={`aiz-side-nav-link ${pathname.startsWith("/admin/category") ? "active" : ""}`}
                    >
                      <span className="menu-dot teal"></span>
                      <span className="aiz-side-nav-text">Categories</span>
                    </Link>
                  </li>
                  <li className="aiz-side-nav-item">
                    <Link
                      href="/admin/sub-category"
                      className={`aiz-side-nav-link ${pathname.startsWith("/admin/sub-category") ? "active" : ""}`}
                    >
                      <span className="menu-dot purple"></span>
                      <span className="aiz-side-nav-text">Subcategories</span>
                    </Link>
                  </li>

                  <li className="aiz-side-nav-item">
                    <Link
                      href="/admin/child-category"
                      className={`aiz-side-nav-link ${pathname.startsWith("/admin/child-category") ? "active" : ""}`}
                    >
                      <span className="menu-dot green"></span>
                      <span className="aiz-side-nav-text">
                        Child-categories
                      </span>
                    </Link>
                  </li>

                  <li className="aiz-side-nav-item">
                    <Link
                      href="/admin/brand"
                      className={`aiz-side-nav-link ${pathname.startsWith("/admin/brand") ? "active" : ""}`}
                    >
                      <span className="menu-dot blue"></span>
                      <span className="aiz-side-nav-text">Brands</span>
                    </Link>
                  </li>
                  <li className="aiz-side-nav-item">
                    <Link
                      href="/admin/color"
                      className={`aiz-side-nav-link ${pathname.startsWith("/admin/color") ? "active" : ""}`}
                    >
                      <span className="menu-dot teal"></span>
                      <span className="aiz-side-nav-text">Colors</span>
                    </Link>
                  </li>
                  <li className="aiz-side-nav-item">
                    <Link
                      href="/admin/size"
                      className={`aiz-side-nav-link ${pathname.startsWith("/admin/size") ? "active" : ""}`}
                    >
                      <span className="menu-dot orange"></span>
                      <span className="aiz-side-nav-text">Sizes</span>
                    </Link>
                  </li>
                  <li className="aiz-side-nav-item">
                    <Link
                      href="/admin/products/request-restock-list"
                      className="aiz-side-nav-link"
                    >
                      <span className="menu-dot blue"></span>
                      <span className="aiz-side-nav-text">
                        Request Restock List
                      </span>
                    </Link>
                  </li>
                </ul>
              )}
            </li>

            <li style={{ cursor: "pointer" }}
              className={`aiz-side-nav-item ${openMenus["seller"] ? "mm-active" : ""
                }`}
            >
              <span
                className={`aiz-side-nav-link ${pathname.startsWith("/admin/seller") ? "active" : ""}`}
                onClick={() => toggleMenu("seller")}
                aria-expanded={openMenus["seller"] ? "true" : "false"}
              >
                <div className="aiz-side-nav-icon">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="16"
                    height="16"
                    viewBox="0 0 16 16"
                  >
                    <path
                      id="ef567a7fa3ca8f4541f8ab7b62352aa6"
                      d="M19,9.625a.638.638,0,0,0-.079-.307l-2.779-5A.614.614,0,0,0,15.606,4H6.394a.614.614,0,0,0-.536.318l-2.779,5A.638.638,0,0,0,3,9.625a2.5,2.5,0,0,0,1.231,2.153V18.75A1.24,1.24,0,0,0,5.462,20H9.08a1.24,1.24,0,0,0,1.231-1.25V16.058a.759.759,0,0,1,.615-.773.684.684,0,0,1,.534.176.706.706,0,0,1,.229.521V18.75A1.24,1.24,0,0,0,12.92,20h3.618a1.24,1.24,0,0,0,1.231-1.25V11.777A2.5,2.5,0,0,0,19,9.625Zm-1.239.149a1.23,1.23,0,0,1-2.453-.149.578.578,0,0,0-.017-.086.548.548,0,0,0-.006-.084L14.114,5.25h1.132ZM9.164,5.25h1.22V9.625a1.23,1.23,0,0,1-2.455.063Zm2.451,0h1.22l1.235,4.437a1.23,1.23,0,0,1-2.455-.062Zm-4.862,0H7.886l-1.169,4.2a.548.548,0,0,0-.006.084.578.578,0,0,0-.018.086,1.23,1.23,0,0,1-2.453.149Zm9.785,13.5H12.92V15.981a1.964,1.964,0,0,0-.635-1.446,1.9,1.9,0,0,0-1.482-.491A2,2,0,0,0,9.08,16.061V18.75H5.462V12.125a2.439,2.439,0,0,0,1.846-.848A2.419,2.419,0,0,0,11,11.261a2.419,2.419,0,0,0,3.692.016,2.439,2.439,0,0,0,1.846.848Z"
                      transform="translate(-3 -4)"
                      fill="#575b6a"
                    ></path>
                  </svg>
                </div>
                <span className="aiz-side-nav-text">Seller</span>
                <span className="aiz-side-nav-arrow"></span>
              </span>
              {openMenus["seller"] && (
                <ul className="aiz-side-nav-list level-2 mm-collapse mm-show">
                  <li className="aiz-side-nav-item">
                    <Link
                      className={`aiz-side-nav-link ${pathname === "/admin/seller/request" ? "active" : ""}`}
                      href="/admin/seller/request"
                    >
                      <span className="menu-dot brown"></span>
                      <span className="aiz-side-nav-text">Seller Req List</span>
                    </Link>
                  </li>
                  <li className="aiz-side-nav-item">
                    <Link
                      href="/admin/seller/active"
                      className={`aiz-side-nav-link ${pathname === "/admin/seller/active" ? "active" : ""}`}
                    >
                      <span className="menu-dot teal"></span>
                      <span className="aiz-side-nav-text">Active Seller List</span>
                    </Link>
                  </li>
                  <li className="aiz-side-nav-item">
                    <Link
                      href="/admin/seller/order"
                      className="aiz-side-nav-link {{ areActiveRoutes(['products.admin', 'products.admin.edit']) }}"
                    >
                      <span className="menu-dot purple"></span>
                      <span className="aiz-side-nav-text">Seller Order List</span>
                    </Link>
                  </li>
                  <li className="aiz-side-nav-item">
                    <Link
                      href="/admin/seller/withdraw"
                      className="aiz-side-nav-link"
                    >
                      <span className="menu-dot green"></span>
                      <span className="aiz-side-nav-text">Withdraw Pending</span>
                    </Link>
                  </li>
                  <li className="aiz-side-nav-item">
                    <Link
                      href="/admin/seller/pending-approval"
                      className="aiz-side-nav-link"
                    >
                      <span className="menu-dot blue"></span>
                      <span className="aiz-side-nav-text">
                        Withdraw Approval
                      </span>
                    </Link>
                  </li>

                  <li className="aiz-side-nav-item">
                    <Link
                      href="/admin/seller/pending-approval"
                      className="aiz-side-nav-link"
                    >
                      <span className="menu-dot pink"></span>
                      <span className="aiz-side-nav-text">
                        Seller Product Pending
                      </span>
                    </Link>
                  </li>

                  <li className="aiz-side-nav-item">
                    <Link
                      href="/admin/seller/product-list"
                      className="aiz-side-nav-link"
                    >
                      <span className="menu-dot orange"></span>
                      <span className="aiz-side-nav-text">
                        Seller Product List
                      </span>
                    </Link>
                  </li>
                </ul>
              )}
            </li>

            <li style={{ cursor: "pointer" }}
              className={`aiz-side-nav-item ${openMenus["offers-deals"] ? "mm-active" : ""
                }`}
            >
              <span
                className="aiz-side-nav-link"
                onClick={() => toggleMenu("offers-deals")}
                aria-expanded={openMenus["offers-deals"] ? "true" : "false"}
              >
                <div className="aiz-side-nav-icon">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="15.997"
                    height="16"
                    viewBox="0 0 15.997 16"
                  >
                    <g
                      id="Layer_2"
                      data-name="Layer 2"
                      transform="translate(-2 -1.994)"
                    >
                      <path
                        id="Path_40726"
                        data-name="Path 40726"
                        d="M4.857,12.571H3.714A1.714,1.714,0,0,0,2,14.285V20.57a1.714,1.714,0,0,0,1.714,1.714H4.857A1.714,1.714,0,0,0,6.571,20.57V14.285a1.714,1.714,0,0,0-1.714-1.714Zm.571,8a.571.571,0,0,1-.571.571H3.714a.571.571,0,0,1-.571-.571V14.285a.571.571,0,0,1,.571-.571H4.857a.571.571,0,0,1,.571.571Zm5.142-6.284H9.427A1.714,1.714,0,0,0,7.713,16V20.57a1.714,1.714,0,0,0,1.714,1.714H10.57a1.714,1.714,0,0,0,1.714-1.714V16A1.714,1.714,0,0,0,10.57,14.285Zm.571,6.284a.571.571,0,0,1-.571.571H9.427a.571.571,0,0,1-.571-.571V16a.571.571,0,0,1,.571-.571H10.57a.571.571,0,0,1,.571.571ZM16.283,12H15.14a1.714,1.714,0,0,0-1.714,1.714V20.57a1.714,1.714,0,0,0,1.714,1.714h1.143A1.714,1.714,0,0,0,18,20.57V13.714A1.714,1.714,0,0,0,16.283,12Zm.571,8.57a.571.571,0,0,1-.571.571H15.14a.571.571,0,0,1-.571-.571V13.714a.571.571,0,0,1,.571-.571h1.143a.571.571,0,0,1,.571.571Z"
                        transform="translate(0 -4.289)"
                        fill="#575b6a"
                      ></path>
                      <path
                        id="Path_40727"
                        data-name="Path 40727"
                        d="M17.947,2.548a.571.571,0,0,0-.366-.24l-1.588-.3a.571.571,0,1,0-.213,1.122l.093.018L11.233,5.932l-5.45-2.18a.572.572,0,1,0-.424,1.062L11.072,7.1a.571.571,0,0,0,.506-.041L16.68,4l-.067.354a.571.571,0,0,0,.457.668.579.579,0,0,0,.107.01.571.571,0,0,0,.56-.465l.3-1.588A.568.568,0,0,0,17.947,2.548Z"
                        transform="translate(-1.286)"
                        fill="#575b6a"
                      ></path>
                    </g>
                  </svg>
                </div>
                <span className="aiz-side-nav-text">Offers & Deals</span>
                <span className="aiz-side-nav-arrow"></span>
              </span>
              {openMenus["offers-deals"] && (
                <ul className="aiz-side-nav-list level-2 mm-collapse mm-show">
                  <li className="aiz-side-nav-item">
                    <a
                      className="aiz-side-nav-link"
                      href="#"
                    >
                      <span className="menu-dot yellow"></span>
                      <span className="aiz-side-nav-text">Coupon</span>
                    </a>
                  </li>
                  <li className="aiz-side-nav-item">
                    <a
                      href="#"
                      className="aiz-side-nav-link"
                    >
                      <span className="menu-dot red"></span>
                      <span className="aiz-side-nav-text">Flash Deals </span>
                    </a>
                  </li>
                  <li className="aiz-side-nav-item">
                    <a
                      href="#"
                      className="aiz-side-nav-link {{ areActiveRoutes(['products.admin', 'products.admin.edit']) }}"
                    >
                      <span className="menu-dot purple"></span>
                      <span className="aiz-side-nav-text">Todays Deal</span>
                    </a>
                  </li>
                 
                </ul>
              )}
            </li>

            <li style={{ cursor: "pointer" }}
              className={`aiz-side-nav-item ${openMenus["notification"] ? "mm-active" : ""
                }`}
            >
              <span
                className="aiz-side-nav-link"
                onClick={() => toggleMenu("notification")}
                aria-expanded={openMenus["notification"] ? "true" : "false"}
              >
                <div className="aiz-side-nav-icon">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="14"
                    height="16"
                    viewBox="0 0 14 16"
                  >
                    <g
                      id="Group_23884"
                      data-name="Group 23884"
                      transform="translate(-677 5110)"
                    >
                      <path
                        id="Union_38"
                        data-name="Union 38"
                        d="M5.5,16a.5.5,0,0,1,0-1h3a.5.5,0,1,1,0,1Zm-5-2a.5.5,0,0,1,0-1H2V7A5.008,5.008,0,0,1,6.5,2.025V.5a.5.5,0,1,1,1,0V2.025A5.007,5.007,0,0,1,12,7H11A4,4,0,1,0,3,7v6h8V7h1v6h1.5a.5.5,0,1,1,0,1Z"
                        transform="translate(677 -5110)"
                        fill="#9da3ae"
                      ></path>
                    </g>
                  </svg>
                </div>
                <span className="aiz-side-nav-text">Notifications</span>
                <span className="aiz-side-nav-arrow"></span>
              </span>
              {openMenus["notification"] && (
                <ul className="aiz-side-nav-list level-2 mm-collapse mm-show">
                  <li className="aiz-side-nav-item">
                    <a
                      className="aiz-side-nav-link"
                      href="#"
                    >
                      <span className="menu-dot pink"></span>
                      <span className="aiz-side-nav-text">
                        Send Notification{" "}
                      </span>
                    </a>
                  </li>
                  <li className="aiz-side-nav-item">
                    <a
                      href="#"
                      className="aiz-side-nav-link"
                    >
                      <span className="menu-dot blue"></span>
                      <span className="aiz-side-nav-text">Customer </span>
                    </a>
                  </li>
                  <li className="aiz-side-nav-item">
                    <a
                      href="#"
                      className="aiz-side-nav-link {{ areActiveRoutes(['products.admin', 'products.admin.edit']) }}"
                    >
                      <span className="menu-dot purple"></span>
                      <span className="aiz-side-nav-text">Seller </span>
                    </a>
                  </li>
                  <li className="aiz-side-nav-item">
                    <a
                      href="#"
                      className="aiz-side-nav-link"
                    >
                      <span className="menu-dot orange"></span>
                      <span className="aiz-side-nav-text">
                        Push Notifications Setup{" "}
                      </span>
                    </a>
                  </li>
                </ul>
              )}
            </li>

            <li style={{ cursor: "pointer" }}
              className={`aiz-side-nav-item ${openMenus["reviews"] ? "mm-active" : ""
                }`}
            >
              <span
                className="aiz-side-nav-link"
                onClick={() => toggleMenu("reviews")}
                aria-expanded={openMenus["reviews"] ? "true" : "false"}
              >
                <div className="aiz-side-nav-icon">
                  <svg
                    id="stats_3916778"
                    xmlns="http://www.w3.org/2000/svg"
                    width="16"
                    height="16"
                    viewBox="0 0 16 16"
                  >
                    <path
                      id="Path_40739"
                      data-name="Path 40739"
                      d="M16,16H2a2,2,0,0,1-2-2V0H1.333V14A.667.667,0,0,0,2,14.667H16Z"
                      fill="#575b6a"
                    ></path>
                    <rect
                      id="Rectangle_21340"
                      data-name="Rectangle 21340"
                      width="1.333"
                      height="6"
                      transform="translate(9.333 7.333)"
                      fill="#575b6a"
                    ></rect>
                    <rect
                      id="Rectangle_21341"
                      data-name="Rectangle 21341"
                      width="1.333"
                      height="6"
                      transform="translate(4 7.333)"
                      fill="#575b6a"
                    ></rect>
                    <rect
                      id="Rectangle_21342"
                      data-name="Rectangle 21342"
                      width="1.333"
                      height="9.333"
                      transform="translate(12 4)"
                      fill="#575b6a"
                    ></rect>
                    <rect
                      id="Rectangle_21343"
                      data-name="Rectangle 21343"
                      width="1.333"
                      height="9.333"
                      transform="translate(6.667 4)"
                      fill="#575b6a"
                    ></rect>
                  </svg>
                </div>
                <span className="aiz-side-nav-text">Reviews</span>
                <span className="aiz-side-nav-arrow"></span>
              </span>
              {openMenus["reviews"] && (
                <ul className="aiz-side-nav-list level-2 mm-collapse mm-show">
                  <li className="aiz-side-nav-item">
                    <Link
                      className="aiz-side-nav-link"
                      href="/admin/reviews/product"
                    >
                      <span className="menu-dot purple"></span>
                      <span className="aiz-side-nav-text">
                        Product Reviews{" "}
                      </span>
                    </Link>
                  </li>
                  <li className="aiz-side-nav-item">
                    <Link
                      href="/admin/review/seller_review"
                      className="aiz-side-nav-link"
                    >
                      <span className="menu-dot yellow"></span>
                      <span className="aiz-side-nav-text">Seller Reviews </span>
                    </Link>
                  </li>
                </ul>
              )}
            </li>

            <li style={{ cursor: "pointer" }}
              className={`aiz-side-nav-item ${openMenus["users"] ? "mm-active" : ""
                }`}
            >
              <span
                className="aiz-side-nav-link"
                onClick={() => toggleMenu("users")}
                aria-expanded={openMenus["users"] ? "true" : "false"}
              >
                <div className="aiz-side-nav-icon">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="16"
                    height="16"
                    viewBox="0 0 16 16"
                  >
                    <g
                      id="Group_28314"
                      data-name="Group 28314"
                      transform="translate(-19299 2175)"
                    >
                      <path
                        id="Path_40774"
                        data-name="Path 40774"
                        d="M87.867,3.07H84.133V1.72A.716.716,0,0,0,83.422,1H80.578a.716.716,0,0,0-.711.72V3.07H76.133A2.149,2.149,0,0,0,74,5.229V14.84A2.149,2.149,0,0,0,76.133,17H87.867A2.149,2.149,0,0,0,90,14.84V5.229A2.149,2.149,0,0,0,87.867,3.07Zm-6.578-.63h1.422V3.79a.711.711,0,1,1-1.422,0Zm7.289,12.4a.716.716,0,0,1-.711.72H76.133a.716.716,0,0,1-.711-.72V5.229a.716.716,0,0,1,.711-.72h3.856a2.124,2.124,0,0,0,4.022,0h3.856a.716.716,0,0,1,.711.72Z"
                        transform="translate(19225 -2176)"
                        fill="#575b6a"
                      ></path>
                      <g
                        id="Group_28312"
                        data-name="Group 28312"
                        transform="translate(19305.07 -2169.197)"
                      >
                        <path
                          id="Path_40775"
                          data-name="Path 40775"
                          d="M199.864,197.932a1.932,1.932,0,1,0-1.932,1.932A1.934,1.934,0,0,0,199.864,197.932Zm-1.932.644a.644.644,0,1,1,.644-.644A.645.645,0,0,1,197.932,198.576Z"
                          transform="translate(-196 -196)"
                          fill="#575b6a"
                        ></path>
                      </g>
                      <g
                        id="Group_28313"
                        data-name="Group 28313"
                        transform="translate(19303.779 -2165)"
                      >
                        <path
                          id="Path_40776"
                          data-name="Path 40776"
                          d="M160.508,316h-2.576A1.934,1.934,0,0,0,156,317.932v1.288a.644.644,0,1,0,1.288,0v-1.288a.645.645,0,0,1,.644-.644h2.576a.645.645,0,0,1,.644.644v1.288a.644.644,0,1,0,1.288,0v-1.288A1.934,1.934,0,0,0,160.508,316Z"
                          transform="translate(-156 -316)"
                          fill="#575b6a"
                        ></path>
                      </g>
                    </g>
                  </svg>
                </div>
                <span className="aiz-side-nav-text">Users</span>
                <span className="aiz-side-nav-arrow"></span>
              </span>
              {openMenus["users"] && (
                <ul className="aiz-side-nav-list level-2 mm-collapse mm-show">
                  <li className="aiz-side-nav-item">
                    <a
                      className="aiz-side-nav-link"
                      href="#"
                    >
                      <span className="menu-dot yellow"></span>
                      <span className="aiz-side-nav-text">Customers List </span>
                    </a>
                  </li>
                  <li className="aiz-side-nav-item">
                    <a
                      href="#"
                      className="aiz-side-nav-link"
                    >
                      <span className="menu-dot pink"></span>
                      <span className="aiz-side-nav-text">
                        Customers Reviews{" "}
                      </span>
                    </a>
                  </li>

                  <li className="aiz-side-nav-item">
                    <a
                      href="#"
                      className="aiz-side-nav-link"
                    >
                      <span className="menu-dot purple"></span>
                      <span className="aiz-side-nav-text">Admin </span>
                    </a>
                  </li>

                  <li className="aiz-side-nav-item">
                    <a
                      href="#"
                      className="aiz-side-nav-link"
                    >
                      <span className="menu-dot orange"></span>
                      <span className="aiz-side-nav-text">Roles </span>
                    </a>
                  </li>

                  <li className="aiz-side-nav-item">
                    <a
                      href="#"
                      className="aiz-side-nav-link"
                    >
                      <span className="menu-dot blue"></span>
                      <span className="aiz-side-nav-text">Permissions </span>
                    </a>
                  </li>
                </ul>
              )}
            </li>

            <li style={{ cursor: "pointer" }}
              className={`aiz-side-nav-item ${openMenus["site-setting"] ? "mm-active" : ""
                }`}
            >
              <span
                className="aiz-side-nav-link"
                onClick={() => toggleMenu("site-setting")}
                aria-expanded={openMenus["site-setting"] ? "true" : "false"}
              >
                <div className="aiz-side-nav-icon">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="16"
                    height="16"
                    viewBox="0 0 16 16"
                  >
                    <path
                      id="Path_40779"
                      data-name="Path 40779"
                      d="M7.688,16h.625a1.877,1.877,0,0,0,1.875-1.875V13.81a.209.209,0,0,1,.133-.191l.011,0a.209.209,0,0,1,.23.041l.223.223a1.875,1.875,0,0,0,2.652,0l.442-.442a1.875,1.875,0,0,0,0-2.652l-.223-.223a.209.209,0,0,1-.041-.23l0-.012a.209.209,0,0,1,.191-.133h.315A1.877,1.877,0,0,0,16,8.313V7.688a1.877,1.877,0,0,0-1.875-1.875H13.81a.209.209,0,0,1-.191-.133l0-.011a.209.209,0,0,1,.041-.23l.223-.223a1.875,1.875,0,0,0,0-2.652l-.442-.442a1.875,1.875,0,0,0-2.652,0l-.223.223a.21.21,0,0,1-.23.041l-.012,0a.209.209,0,0,1-.133-.191V1.875A1.877,1.877,0,0,0,8.312,0H7.687A1.877,1.877,0,0,0,5.812,1.875V2.19a.209.209,0,0,1-.133.191l-.012,0a.209.209,0,0,1-.23-.041l-.223-.223a1.875,1.875,0,0,0-2.652,0l-.442.442a1.875,1.875,0,0,0,0,2.652l.223.223a.209.209,0,0,1,.041.23l0,.011a.209.209,0,0,1-.191.133H1.875A1.877,1.877,0,0,0,0,7.687v.625a1.874,1.874,0,0,0,1.407,1.816.625.625,0,1,0,.312-1.211.624.624,0,0,1-.468-.605V7.688a.626.626,0,0,1,.625-.625H2.19a1.455,1.455,0,0,0,1.347-.906l0-.011a1.455,1.455,0,0,0-.312-1.591l-.223-.223a.625.625,0,0,1,0-.884l.442-.442a.625.625,0,0,1,.884,0l.223.223a1.456,1.456,0,0,0,1.593.311l.009,0A1.455,1.455,0,0,0,7.063,2.19V1.875a.626.626,0,0,1,.625-.625h.625a.626.626,0,0,1,.625.625V2.19a1.455,1.455,0,0,0,.906,1.347l.009,0a1.455,1.455,0,0,0,1.593-.311l.223-.223a.625.625,0,0,1,.884,0l.442.442a.625.625,0,0,1,0,.884l-.223.223a1.455,1.455,0,0,0-.311,1.593l0,.009a1.455,1.455,0,0,0,1.347.906h.315a.626.626,0,0,1,.625.625v.625a.626.626,0,0,1-.625.625H13.81a1.455,1.455,0,0,0-1.347.906l0,.009a1.455,1.455,0,0,0,.311,1.593l.223.223a.625.625,0,0,1,0,.884l-.442.442a.625.625,0,0,1-.884,0l-.223-.223a1.456,1.456,0,0,0-1.593-.311l-.009,0a1.455,1.455,0,0,0-.906,1.347v.315a.626.626,0,0,1-.625.625H7.688a.622.622,0,0,1-.6-.437.625.625,0,1,0-1.193.375A1.867,1.867,0,0,0,7.688,16ZM.536,15.433a1.829,1.829,0,0,1,0-2.586h0L4.589,8.811a3.234,3.234,0,0,1-.308-1.259,2.97,2.97,0,0,1,.9-2.141A4.228,4.228,0,0,1,8.13,4.255h.007a3.322,3.322,0,0,1,1.086.188A.625.625,0,0,1,9.47,5.473L7.964,7.01l.188.811L8.95,8,10.479,6.47a.625.625,0,0,1,1.034.24,3.472,3.472,0,0,1,.2,1.121,4.373,4.373,0,0,1-.8,2.556,3.047,3.047,0,0,1-2.49,1.3H8.417A3.414,3.414,0,0,1,7.159,11.4L3.122,15.433a1.829,1.829,0,0,1-2.586,0Zm6.876-5.311a2.1,2.1,0,0,0,1.007.316,1.818,1.818,0,0,0,1.487-.792,2.988,2.988,0,0,0,.528-1.361l-.843.845A.625.625,0,0,1,9.01,9.3L7.494,8.953a.625.625,0,0,1-.471-.468L6.669,6.959a.625.625,0,0,1,.162-.579l.823-.84A2.844,2.844,0,0,0,6.067,6.3,1.723,1.723,0,0,0,5.531,7.55a2.123,2.123,0,0,0,.342,1,.625.625,0,0,1-.065.809L1.419,13.731a.579.579,0,1,0,.819.818l4.368-4.361a.625.625,0,0,1,.806-.066Z"
                      fill="#575b6a"
                    ></path>
                  </svg>
                </div>
                <span className="aiz-side-nav-text">Site Setting</span>
                <span className="aiz-side-nav-arrow"></span>
              </span>
              {openMenus["site-setting"] && (
                <ul className="aiz-side-nav-list level-2 mm-collapse mm-show">
                  <li className="aiz-side-nav-item">
                    <a
                      className="aiz-side-nav-link"
                      href="#"
                    >
                      <span className="menu-dot pink"></span>
                      <span className="aiz-side-nav-text">
                        General Setting{" "}
                      </span>
                    </a>
                  </li>
                  <li className="aiz-side-nav-item">
                    <a
                      href="#"
                      className="aiz-side-nav-link"
                    >
                      <span className="menu-dot red"></span>
                      <span className="aiz-side-nav-text">Pixels Setting</span>
                    </a>
                  </li>

                  <li className="aiz-side-nav-item">
                    <a
                      href="#"
                      className="aiz-side-nav-link"
                    >
                      <span className="menu-dot teal"></span>
                      <span className="aiz-side-nav-text">Social Media </span>
                    </a>
                  </li>

                  <li className="aiz-side-nav-item">
                    <a
                      href="#"
                      className="aiz-side-nav-link"
                    >
                      <span className="menu-dot purple"></span>
                      <span className="aiz-side-nav-text">Contact </span>
                    </a>
                  </li>

                  <li className="aiz-side-nav-item">
                    <a
                      href="#"
                      className="aiz-side-nav-link"
                    >
                      <span className="menu-dot green"></span>
                      <span className="aiz-side-nav-text">SEO Setting </span>
                    </a>
                  </li>

                  <li className="aiz-side-nav-item">
                    <a
                      href="#"
                      className="aiz-side-nav-link"
                    >
                      <span className="menu-dot orange"></span>
                      <span className="aiz-side-nav-text">Blog </span>
                    </a>
                  </li>

                  <li className="aiz-side-nav-item">
                    <a
                      href="#"
                      className="aiz-side-nav-link"
                    >
                      <span className="menu-dot blue"></span>
                      <span className="aiz-side-nav-text">Create Page </span>
                    </a>
                  </li>

                  <li className="aiz-side-nav-item">
                    <a
                      href="#"
                      className="aiz-side-nav-link"
                    >
                      <span className="menu-dot purple"></span>
                      <span className="aiz-side-nav-text">
                        Shipping Charge{" "}
                      </span>
                    </a>
                  </li>
                </ul>
              )}
            </li>

            <li style={{ cursor: "pointer" }}
              className={`aiz-side-nav-item ${openMenus["api-integration"] ? "mm-active" : ""
                }`}
            >
              <span
                className="aiz-side-nav-link"
                onClick={() => toggleMenu("api-integration")}
                aria-expanded={openMenus["api-integration"] ? "true" : "false"}
              >
                <div className="aiz-side-nav-icon">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="16"
                    height="16"
                    viewBox="0 0 16 16"
                  >
                    <g
                      id="Group_28317"
                      data-name="Group 28317"
                      transform="translate(-19315.001 1976)"
                    >
                      <g id="layer1" transform="translate(19314.471 -1976.53)">
                        <path
                          id="path3159"
                          d="M3.386.53A2.862,2.862,0,0,0,.53,3.386V13.67a2.865,2.865,0,0,0,2.856,2.86H13.67a2.869,2.869,0,0,0,2.86-2.86V3.386A2.865,2.865,0,0,0,13.67.53Zm0,1.143H13.67a1.7,1.7,0,0,1,1.718,1.713V13.67a1.7,1.7,0,0,1-1.718,1.718H3.386A1.7,1.7,0,0,1,1.673,13.67V3.386A1.7,1.7,0,0,1,3.386,1.673Z"
                          fill="#575b6a"
                        ></path>
                      </g>
                      <g
                        id="Group_28316"
                        data-name="Group 28316"
                        transform="translate(19317.551 -1973.449)"
                      >
                        <g id="LWPOLYLINE" transform="translate(0 3.708)">
                          <path
                            id="Path_25666"
                            data-name="Path 25666"
                            d="M194.061,143.129a.436.436,0,0,0,0,.873h1.527a.436.436,0,0,0,0-.873Z"
                            transform="translate(-193.625 -143.129)"
                            fill="#575b6a"
                          ></path>
                        </g>
                        <g
                          id="LWPOLYLINE-2"
                          data-name="LWPOLYLINE"
                          transform="translate(3.663)"
                        >
                          <path
                            id="Path_25667"
                            data-name="Path 25667"
                            d="M199.926,137.186a.436.436,0,0,1,.872,0v1.527a.436.436,0,0,1-.872,0Z"
                            transform="translate(-199.926 -136.75)"
                            fill="#575b6a"
                          ></path>
                        </g>
                        <g
                          id="LWPOLYLINE-3"
                          data-name="LWPOLYLINE"
                          transform="translate(5.239 1.075)"
                        >
                          <path
                            id="Path_25668"
                            data-name="Path 25668"
                            d="M204.463,139.345a.436.436,0,1,0-.617-.617l-1.079,1.079a.436.436,0,1,0,.617.617Z"
                            transform="translate(-202.638 -138.6)"
                            fill="#575b6a"
                          ></path>
                        </g>
                        <g
                          id="LWPOLYLINE-4"
                          data-name="LWPOLYLINE"
                          transform="translate(1.097 1.075)"
                        >
                          <path
                            id="Path_25669"
                            data-name="Path 25669"
                            d="M195.64,139.345a.436.436,0,1,1,.617-.617l1.079,1.079a.436.436,0,1,1-.617.617Z"
                            transform="translate(-195.512 -138.6)"
                            fill="#575b6a"
                          ></path>
                        </g>
                        <g
                          id="LWPOLYLINE-5"
                          data-name="LWPOLYLINE"
                          transform="translate(1.097 5.261)"
                        >
                          <path
                            id="Path_25670"
                            data-name="Path 25670"
                            d="M195.64,147.008a.436.436,0,0,0,.617.617l1.079-1.079a.436.436,0,1,0-.617-.617Z"
                            transform="translate(-195.512 -145.8)"
                            fill="#575b6a"
                          ></path>
                        </g>
                        <path
                          id="Path_25671"
                          data-name="Path 25671"
                          d="M206.87,148.144,205,146.269l.864-.471a.436.436,0,0,0-.044-.786l-5.682-2.322a.436.436,0,0,0-.569.568l2.322,5.682a.436.436,0,0,0,.786.044l.471-.864,1.875,1.875a.437.437,0,0,0,.617,0l1.233-1.233A.437.437,0,0,0,206.87,148.144Zm-1.544.913-1.977-1.977a.436.436,0,0,0-.691.1l-.311.57-1.58-3.868,3.868,1.58-.57.311a.436.436,0,0,0-.174.591.467.467,0,0,0,.074.1l1.977,1.977Z"
                          transform="translate(-196.099 -139.223)"
                          fill="#575b6a"
                        ></path>
                      </g>
                    </g>
                  </svg>
                </div>
                <span className="aiz-side-nav-text">API Integration</span>
                <span className="aiz-side-nav-arrow"></span>
              </span>
              {openMenus["api-integration"] && (
                <ul className="aiz-side-nav-list level-2 mm-collapse mm-show">
                  <li className="aiz-side-nav-item">
                    <a
                      className="aiz-side-nav-link"
                      href="#"
                    >
                      <span className="menu-dot pink"></span>
                      <span className="aiz-side-nav-text">
                        Payment Gateway{" "}
                      </span>
                    </a>
                  </li>
                  <li className="aiz-side-nav-item">
                    <a
                      href="#"
                      className="aiz-side-nav-link"
                    >
                      <span className="menu-dot yellow"></span>
                      <span className="aiz-side-nav-text">SMS Gateway</span>
                    </a>
                  </li>

                  <li className="aiz-side-nav-item">
                    <a
                      href="#"
                      className="aiz-side-nav-link"
                    >
                      <span className="menu-dot purple"></span>
                      <span className="aiz-side-nav-text">Courier API </span>
                    </a>
                  </li>
                </ul>
              )}
            </li>

            <li style={{ cursor: "pointer" }}
              className={`aiz-side-nav-item ${openMenus["report"] ? "mm-active" : ""
                }`}
            >
              <span
                className="aiz-side-nav-link"
                onClick={() => toggleMenu("report")}
                aria-expanded={openMenus["report"] ? "true" : "false"}
              >
                <div className="aiz-side-nav-icon">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="16"
                    height="16"
                    viewBox="0 0 16 16"
                  >
                    <path
                      id="_0339d7f72e6ebf7daea77d00de6c6177"
                      data-name="0339d7f72e6ebf7daea77d00de6c6177"
                      d="M12.2,17H9a.533.533,0,0,1-.533-.533v-1.6a1.067,1.067,0,1,0-2.133,0v1.6A.533.533,0,0,1,5.8,17H2.6A1.6,1.6,0,0,1,1,15.4V12.2a.533.533,0,0,1,.533-.533h1.6a1.067,1.067,0,1,0,0-2.133h-1.6A.533.533,0,0,1,1,9V5.8A1.6,1.6,0,0,1,2.6,4.2H5.267V3.133a2.133,2.133,0,1,1,4.267,0V4.2H12.2a1.6,1.6,0,0,1,1.6,1.6V8.467h1.067a2.133,2.133,0,1,1,0,4.267H13.8V15.4A1.6,1.6,0,0,1,12.2,17ZM9.533,15.933H12.2a.533.533,0,0,0,.533-.533V12.2a.533.533,0,0,1,.533-.533h1.6a1.067,1.067,0,1,0,0-2.133h-1.6A.533.533,0,0,1,12.733,9V5.8a.533.533,0,0,0-.533-.533H9a.533.533,0,0,1-.533-.533v-1.6a1.067,1.067,0,1,0-2.133,0v1.6a.533.533,0,0,1-.533.533H2.6a.533.533,0,0,0-.533.533V8.467H3.133a2.133,2.133,0,0,1,0,4.267H2.067V15.4a.533.533,0,0,0,.533.533H5.267V14.867a2.133,2.133,0,0,1,4.267,0Z"
                      transform="translate(-1 -1)"
                      fill="#575b6a"
                    ></path>
                  </svg>
                </div>
                <span className="aiz-side-nav-text">Banner & Ads</span>
                <span className="aiz-side-nav-arrow"></span>
              </span>
              {openMenus["report"] && (
                <ul className="aiz-side-nav-list level-2 mm-collapse mm-show">
                  <li className="aiz-side-nav-item">
                    <a
                      className="aiz-side-nav-link"
                      href="#"
                    >
                      <span className="menu-dot green"></span>
                      <span className="aiz-side-nav-text"> Stock Report </span>
                    </a>
                  </li>
                  <li className="aiz-side-nav-item">
                    <a
                      href="#"
                      className="aiz-side-nav-link"
                    >
                      <span className="menu-dot pink"></span>
                      <span className="aiz-side-nav-text">Seller Report</span>
                    </a>
                  </li>

                  <li className="aiz-side-nav-item">
                    <a
                      href="#"
                      className="aiz-side-nav-link"
                    >
                      <span className="menu-dot orange"></span>
                      <span className="aiz-side-nav-text">IP Block</span>
                    </a>
                  </li>

                  <li className="aiz-side-nav-item">
                    <a
                      href="#"
                      className="aiz-side-nav-link"
                    >
                      <span className="menu-dot teal"></span>
                      <span className="aiz-side-nav-text">Order Report</span>
                    </a>
                  </li>
                </ul>
              )}
            </li>

            <li style={{ cursor: "pointer" }}
              className={`aiz-side-nav-item ${openMenus["help-support"] ? "mm-active" : ""
                }`}
            >
              <span
                className="aiz-side-nav-link"
                onClick={() => toggleMenu("help-support")}
                aria-expanded={openMenus["help-support"] ? "true" : "false"}
              >
                <div className="aiz-side-nav-icon">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="16"
                    height="16"
                    viewBox="0 0 16 16"
                  >
                    <g
                      id="Group_28286"
                      data-name="Group 28286"
                      transform="translate(0)"
                    >
                      <path
                        id="Path_40743"
                        data-name="Path 40743"
                        d="M16,9.125a3.122,3.122,0,0,0-1.255-2.5,6.9,6.9,0,0,0-1.94-4.6,6.725,6.725,0,0,0-9.61,0,6.9,6.9,0,0,0-1.94,4.6,3.124,3.124,0,0,0,1.87,5.627h1.25A.625.625,0,0,0,5,11.625v-5A.625.625,0,0,0,4.375,6H3.125a3.129,3.129,0,0,0-.569.052,5.487,5.487,0,0,1,10.887,0A3.129,3.129,0,0,0,12.875,6h-1.25A.625.625,0,0,0,11,6.625v5a.625.625,0,0,0,.625.625h.625v.625a1.877,1.877,0,0,1-1.875,1.875H8A.625.625,0,0,0,8,16h2.375A3.129,3.129,0,0,0,13.5,12.875v-.688A3.13,3.13,0,0,0,16,9.125ZM3.75,7.25V11H3.125a1.875,1.875,0,0,1,0-3.75ZM12.875,11H12.25V7.25h.625a1.875,1.875,0,1,1,0,3.75Z"
                        fill="#575b6a"
                      ></path>
                      <path
                        id="Path_40744"
                        data-name="Path 40744"
                        d="M197.875,113.25a.626.626,0,0,1,.625.625.618.618,0,0,1-.137.391,4.365,4.365,0,0,0-1.113,2.746v.613a.625.625,0,0,0,1.25,0v-.613a3.186,3.186,0,0,1,.838-1.964A1.875,1.875,0,1,0,196,113.875a.625.625,0,0,0,1.25,0A.626.626,0,0,1,197.875,113.25Z"
                        transform="translate(-189.875 -108.5)"
                        fill="#575b6a"
                      ></path>
                      <circle
                        id="Ellipse_891"
                        data-name="Ellipse 891"
                        cx="0.625"
                        cy="0.625"
                        r="0.625"
                        transform="translate(7.375 11)"
                        fill="#575b6a"
                      ></circle>
                    </g>
                  </svg>
                </div>
                <span className="aiz-side-nav-text">Help & Support</span>
                <span className="aiz-side-nav-arrow"></span>
              </span>
              {openMenus["help-support"] && (
                <ul className="aiz-side-nav-list level-2 mm-collapse mm-show">
                  <li className="aiz-side-nav-item">
                    <a
                      className="aiz-side-nav-link"
                      href="#"
                    >
                      <span className="menu-dot pink"></span>
                      <span className="aiz-side-nav-text">Inbox </span>
                    </a>
                  </li>
                  <li className="aiz-side-nav-item">
                    <a
                      href="#"
                      className="aiz-side-nav-link"
                    >
                      <span className="menu-dot yellow"></span>
                      <span className="aiz-side-nav-text">Messages</span>
                    </a>
                  </li>

                  <li className="aiz-side-nav-item">
                    <a
                      href="#"
                      className="aiz-side-nav-link"
                    >
                      <span className="menu-dot purple"></span>
                      <span className="aiz-side-nav-text">Support Ticket</span>
                    </a>
                  </li>
                </ul>
              )}
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
export default AdminSidebar;