"use client";
import React, { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { Home, ShoppingBag, Heart, User, X ,HelpCircle} from "lucide-react";
import { getCookie, deleteCookie } from "cookies-next";
import Skeleton, { SkeletonTheme } from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import AvatarImage from "../../../../components/AvatarImage";
import { useRouter } from "next/navigation";
import { toast } from "react-hot-toast";

export default function Sidebar({ darkMode }) {
  const router = useRouter();
  const pathname = usePathname();

  const [userData, setUserData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const containerBg = darkMode
    ? "bg-[#011F23] border-[#07B6CD] text-gray-200"
    : "bg-white border-[#07B6CD] text-gray-800";

  useEffect(() => {
    setLoading(true);
    const login_user = getCookie("loginUser");
    let parsedUser = null;
    try {
      parsedUser = login_user ? JSON.parse(login_user) : null;
    } catch (e) {
      parsedUser = null;
    }
    setTimeout(() => {
      setUserData(parsedUser);
      setLoading(false);
    }, 1000);
  }, []);

  const menuItems = [
    { key: "dashboard", label: "Dashboard", icon: <Home size={18} />, href: "/user-account/dashboard" },
    { key: "orders", label: "Orders", icon: <ShoppingBag size={18} />, href: "/user-account/orders" },
    { key: "wishlist", label: "Wishlist", icon: <Heart size={18} />, href: "/user-account/wishlist" },
    { key: "manage-profile", label: "Manage Profile", icon: <User size={18} />, href: "/user-account/manage-profile" },
    { key: "support", label: "Support", icon: <HelpCircle size={18} />, href: "/user-account/support" },
  ];

  const logout = () => {
    ["token", "loginUser"].forEach((name) => deleteCookie(name));
    toast.success("Logout successfully");
    router.replace("/");
    setTimeout(() => window.location.reload(), 3000);
  };

  const linkClasses = (isActive: boolean) =>
    `w-full flex items-center gap-2 text-left px-4 py-3 rounded-lg transition capitalize ${
      isActive
        ? "bg-cyan-500 text-white"
        : darkMode
        ? "hover:bg-teal-800 hover:bg-opacity-50"
        : "hover:bg-gray-100"
    }`;

  return loading ? (
    <SkeletonTheme baseColor={darkMode ? "#022c33" : "#e4e4e4"} highlightColor={darkMode ? "#04444d" : "#f7f7f7"}>
      <div className="w-20 h-20 mx-auto rounded-full overflow-hidden">
        <Skeleton circle width={80} height={80} />
      </div>
      <div className="mt-3">
        <Skeleton width={120} height={18} className="mx-auto" />
        <Skeleton width={160} height={14} className="mx-auto mt-2" />
      </div>
    </SkeletonTheme>
  ) : (
    <>
      {/* Desktop */}
      <div className="hidden md:block w-full md:w-80">
        <div className={`${containerBg} border rounded-tl-lg rounded-bl-lg p-6`}>
          <div className="mb-8 pb-6 border-b border-[#07B6CD]">
            <AvatarImage
              src={userData?.photo ? `${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${userData?.photo}` : "/assets/img/placeholder.jpg"}
              fallbackSrc="/assets/img/placeholder.jpg"
              width={50}
              height={50}
              alt={userData?.name}
              className="w-20 h-20 mx-auto rounded-full bg-gray-200 flex items-center justify-center"
            />
            <p className="text-2xl font-bold text-center">{userData?.name}</p>
            <p className={`text-center text-sm mt-1 ${darkMode ? "text-gray-400" : "text-gray-600"}`}>{userData?.email}</p>
          </div>

          <nav className="space-y-2">
            {menuItems.map((item) => (
              <Link key={item.key} href={item.href} className={linkClasses(pathname === item.href)}>
                {item.icon}
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="mt-8 pt-6 border-t border-[#07B6CD]">
            <button
              onClick={logout}
              className={`w-full text-left px-4 py-3 rounded-lg transition ${
                darkMode ? "hover:bg-red-700 text-red-400" : "hover:bg-red-50 text-red-600"
              }`}
            >
              Log Out
            </button>
          </div>
        </div>
      </div>

      {/* Mobile */}
      <div className={`fixed inset-0 z-50 md:hidden ${darkMode ? "bg-black bg-opacity-50" : "bg-gray-900 bg-opacity-50"}`}>
        <div
          className={`absolute top-0 left-0 h-full w-64 ${containerBg} p-6 transform transition-transform duration-300 ${
            mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="flex items-center justify-between mb-8">
            <p className="text-xl font-bold">Tasif Zabed</p>
            <button onClick={() => setMobileMenuOpen(false)} className="p-2">
              <X className="w-6 h-6" />
            </button>
          </div>

          <nav className="space-y-2">
            {menuItems.map((item) => (
              <Link key={item.key} href={item.href} className={linkClasses(pathname === item.href)}>
                {item.icon}
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="mt-8 pt-6 border-t border-gray-200">
            <button
              onClick={logout}
              className={`w-full text-left px-4 py-3 rounded-lg transition ${
                darkMode ? "hover:bg-red-700 text-red-400" : "hover:bg-red-50 text-red-600"
              }`}
            >
              Log Out
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
