"use client";
import React, { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { Home, ShoppingBag, Heart, HelpCircle, User, LogOut } from "lucide-react";
import { getCookie,deleteCookie } from "cookies-next";
import Skeleton, { SkeletonTheme } from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import AvatarImage from "@/components/AvatarImage";
import { useRouter } from "next/navigation";
import { toast } from "react-hot-toast";
export default function Sidebar() {
    const router = useRouter();

  const [userData, setUserData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const pathname = usePathname();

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
    }, 1000); // simulate loading delay
  }, []);


  const menuItems = [
    { key: "dashboard", label: "Dashboard", icon: <Home size={18} />, href: "/user-account/dashboard" },
    { key: "purchase-history", label: "Purchase History", icon: <ShoppingBag size={18} />, href: "/user-account/purchase-history" },
    { key: "wishlist", label: "Wishlist", icon: <Heart size={18} />, href: "/user-account/wishlist" },
    { key: "support", label: "Support Ticket", icon: <HelpCircle size={18} />, href: "/user-account/support" },
    { key: "profile", label: "Manage Profile", icon: <User size={18} />, href: "/user-account/manage-profile" },
  ];

    const logout = () => {
      ["token", "loginUser"].forEach((name) => deleteCookie(name));

      toast.success("Logout successfully");

      router.replace("/");
      setTimeout(() => {
        window.location.reload();
      }, 3000);
    };


  return (
    <aside className="w-64 bg-white border-r p-6">
      <div className="text-center mb-6">
        {loading ? (
          <SkeletonTheme baseColor="#e4e4e4" highlightColor="#f7f7f7">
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
            <div className="">
             
              <AvatarImage
              src={
                userData.photo
                  ? `${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${userData.photo}`
                  : "/assets/img/placeholder.jpg"
              }
              fallbackSrc='/assets/img/placeholder.jpg'
              width={50}
              height={50}
              alt={userData?.name}
              className='w-20 h-20 mx-auto rounded-full bg-gray-200 flex items-center justify-center'
            />
            </div>
            <h3 className="mt-3 text-lg font-semibold">
              {userData?.name || "Guest User"}
            </h3>
            <p className="text-sm text-gray-500">
              {userData?.email || "guest@example.com"}
            </p>
          </>
        )}
      </div>

      <nav className="space-y-2">
        {loading
          ? Array(5)
              .fill(0)
              .map((_, i) => (
                <Skeleton key={i} height={36} borderRadius={8} />
              ))
          : menuItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.key}
                  href={item.href}
                  className={`flex items-center gap-3 w-full p-2 rounded-lg transition ${
                    isActive
                      ? "bg-[#ff9900] text-white font-medium"
                      : "hover:bg-gray-100 text-gray-700"
                  }`}
                >
                  {item.icon}
                  {item.label}
                </Link>
              );
            })}
      </nav>

      {loading ? (
        <Skeleton height={40} borderRadius={8} className="mt-6" />
      ) : (
        <button onClick={()=> logout()} className="mt-6 w-full bg-[#e63c0b] hover:bg-[#c62f00] text-white py-2 rounded-lg font-semibold flex items-center justify-center gap-2">
          <LogOut size={18} /> Sign Out
        </button>
      )}
    </aside>
  );
}
