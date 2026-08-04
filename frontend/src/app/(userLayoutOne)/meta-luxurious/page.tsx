"use client";
import "./../../tailwind.css";
import { useState, useEffect } from "react";
import Header from "../components/layout/Header";
import Footer from "../components/layout/Footer";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { getCookie } from "cookies-next";
import ProductCard from "../components/ui/ProductCard";
import { PackageSearch, ChevronLeft, ChevronRight } from "lucide-react";
import { useIsDark } from "../hooks/useIsDark";

export default function MetaData() {
  const darkMode = useIsDark();
  const [isLoaded, setIsLoaded] = useState(true);
  useEffect(() => {
    const timer = setTimeout(() => setIsLoaded(false), 500);
    return () => clearTimeout(timer);
  }, []);

  const themeClasses = darkMode ? "bg-theme-dark text-primary-100" : "bg-gray-50 text-gray-900";

  const [loading, setLoading] = useState(true);
  const [metaData, setMetaData] = useState<any>({});
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    const controller = new AbortController();
    const fetchData = async () => {
      setLoading(true);
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/common/fetch-meta-luxurious?page=${currentPage}`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${getCookie("token")}`,
          },
          signal: controller.signal,
        });
        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
        const json = await res.json();
        setMetaData(json ?? {});
      } catch (err) {
        if (err.name !== "AbortError") console.error("Failed to fetch MetaData:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
    return () => controller.abort();
  }, [currentPage]);

  const products = metaData?.section_4_products || [];
  const totalPages = Math.ceil((metaData?.total || 0) / (metaData?.per_page || 10));

  const getPageNumbers = (): (number | string)[] => {
    if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);
    const pages: (number | string)[] = [1];
    if (currentPage > 3) pages.push("...");
    for (let i = Math.max(2, currentPage - 1); i <= Math.min(totalPages - 1, currentPage + 1); i++) pages.push(i);
    if (currentPage < totalPages - 2) pages.push("...");
    pages.push(totalPages);
    return pages;
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const skeletonBaseColor = darkMode ? "#2C1020" : "#e5e7eb";
  const skeletonHighlightColor = darkMode ? "#3d1628" : "#f3f4f6";

  if (isLoaded) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${darkMode ? "bg-theme-dark" : "bg-gray-50"}`}>
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen transition-colors duration-300 ${themeClasses}`}>
      <Header darkMode={darkMode} toggleDarkMode={""} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-14">
        {/* Page Header */}
        <div className="mb-8">
          <div className="flex items-center gap-2.5 mb-2">
            <span className="w-1 h-7 rounded-full bg-primary inline-block" />
            <span className={`text-sm font-semibold uppercase tracking-widest ${darkMode ? "text-primary-300" : "text-primary"}`}>
              Exclusive Collection
            </span>
          </div>
          <h1 className={`text-2xl md:text-3xl font-bold ${darkMode ? "text-primary-100" : "text-gray-900"}`}>
            {loading ? <Skeleton width={220} baseColor={skeletonBaseColor} highlightColor={skeletonHighlightColor} /> : (metaData?.title || "Meta Luxurious")}
          </h1>
        </div>

        {/* Products Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
            {Array.from({ length: 8 }).map((_, index) => (
              <div key={index} className={`rounded-2xl border overflow-hidden ${darkMode ? "border-primary/15 bg-theme-card" : "border-gray-100 bg-white shadow-sm"}`}>
                <Skeleton height={200} baseColor={skeletonBaseColor} highlightColor={skeletonHighlightColor} />
                <div className="p-3 space-y-2">
                  <Skeleton height={16} width="80%" baseColor={skeletonBaseColor} highlightColor={skeletonHighlightColor} />
                  <Skeleton height={14} width="55%" baseColor={skeletonBaseColor} highlightColor={skeletonHighlightColor} />
                  <div className="flex justify-between items-center pt-1">
                    <Skeleton height={20} width={70} baseColor={skeletonBaseColor} highlightColor={skeletonHighlightColor} />
                    <Skeleton height={34} width={90} borderRadius={8} baseColor={skeletonBaseColor} highlightColor={skeletonHighlightColor} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className={`w-20 h-20 rounded-2xl flex items-center justify-center mb-5 ${darkMode ? "bg-theme-card border border-primary/15" : "bg-white border border-gray-100 shadow-sm"}`}>
              <PackageSearch className={`w-9 h-9 ${darkMode ? "text-white/30" : "text-gray-300"}`} />
            </div>
            <h2 className={`text-lg font-semibold mb-1.5 ${darkMode ? "text-primary-100" : "text-gray-900"}`}>No Products Found</h2>
            <p className={`text-sm max-w-xs ${darkMode ? "text-white/40" : "text-gray-400"}`}>
              No products are available in this collection right now. Check back soon.
            </p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
              {products.map((product: any, idx: number) => (
                <ProductCard key={product.id} product={product} darkMode={darkMode} idx={idx} />
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center gap-1.5 mt-10 flex-wrap">
                <button
                  onClick={() => handlePageChange(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  className={`flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed ${
                    darkMode ? "bg-theme-card border border-primary/15 text-primary-100 hover:border-primary/40" : "bg-white border border-gray-200 text-gray-700 hover:border-gray-300 shadow-sm"
                  }`}
                >
                  <ChevronLeft size={15} /> Prev
                </button>
                {getPageNumbers().map((page, i) =>
                  page === "..." ? (
                    <span key={`e-${i}`} className={`px-1.5 py-2 text-sm select-none ${darkMode ? "text-white/40" : "text-gray-400"}`}>...</span>
                  ) : (
                    <button
                      key={page}
                      onClick={() => handlePageChange(page as number)}
                      className={`w-9 h-9 rounded-lg text-sm font-medium transition-all duration-200 ${
                        currentPage === page
                          ? "bg-primary text-white shadow-md shadow-primary/25"
                          : darkMode
                          ? "bg-theme-card border border-primary/15 text-primary-100 hover:border-primary/40"
                          : "bg-white border border-gray-200 text-gray-700 hover:border-gray-300 shadow-sm"
                      }`}
                    >
                      {page}
                    </button>
                  )
                )}
                <button
                  onClick={() => handlePageChange(Math.min(totalPages, currentPage + 1))}
                  disabled={currentPage === totalPages}
                  className={`flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed ${
                    darkMode ? "bg-theme-card border border-primary/15 text-primary-100 hover:border-primary/40" : "bg-white border border-gray-200 text-gray-700 hover:border-gray-300 shadow-sm"
                  }`}
                >
                  Next <ChevronRight size={15} />
                </button>
              </div>
            )}
            {products.length > 0 && (
              <p className={`text-center text-xs mt-3 ${darkMode ? "text-white/30" : "text-gray-400"}`}>
                Page {currentPage} of {totalPages} &middot; {metaData?.total || 0} products total
              </p>
            )}
          </>
        )}
      </div>

      <Footer darkMode={darkMode} />
    </div>
  );
}
