"use client";

import React, { useState, useEffect, useCallback } from "react";
import Footer from "../../components/layout/Footer";
import Header from "../../components/layout/Header";
import ProductCard from "../../components/ui/ProductCard";
import SidebarFilters from "../../components/ui/SidebarFilters";
import { useTheme } from "../../hooks/useTheme";
import { getCookie } from "cookies-next";
import { useParams } from "next/navigation";
import "./../../../tailwind.css";
import Skeleton, { SkeletonTheme } from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { useIsDark } from "../../hooks/useIsDark";

export default function Home() {
  const params = useParams();
  const slug = params.slug;
  const readable = slug?.replace(/-/g, " ") ?? "";

  const [allCategories, setAllCategories] = useState([]);
  const [allBrands, setAllBrands] = useState([]);
  const [categoryProduct, setCategoryProduct] = useState([]);
  const [categoryName, setCategoryName] = useState("");
  const [totalProducts, setTotalProducts] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);
  const productsPerPage = 12;

  // Controlled states for filters
  const [selectedCategory, setSelectedCategory] = useState(slug ?? null);
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 150000]);


  // const { darkMode, toggleDarkMode, isLoaded } = useTheme();
  const darkMode = useIsDark();
  const [isLoaded, setIsLoaded] = useState(true);
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoaded(false);
    }, 500); 

    return () => clearTimeout(timer);
  }, []);

  const themeClasses = darkMode ? "bg-theme-dark text-primary-100" : "bg-gray-50 text-gray-900";
  const borderColor = darkMode ? "border-primary/25" : "border-gray-200";
  const textColor = darkMode ? "text-primary-100" : "text-gray-900";
  const textMuted = darkMode ? "text-white/40" : "text-gray-500";
  const paginationButton = (isActive: boolean) =>
    isActive
      ? "bg-primary border-primary text-white"
      : darkMode
        ? "border-primary/20 text-white/50 hover:border-primary hover:text-primary-100"
        : "border-gray-300 text-gray-600 hover:border-primary hover:text-primary";

  // Fetch brands
  useEffect(() => {
    const controller = new AbortController();
    const fetchBrands = async () => {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/common/get-brand`, {
          headers: { Authorization: `Bearer ${getCookie("token")}` },
          signal: controller.signal,
        });
        if (!res.ok) throw new Error(res.statusText);
        const json = await res.json();
        setAllBrands(Array.isArray(json.data) ? json.data : []);
      } catch (err) {
        if (err.name !== "AbortError") console.error(err);
      }
    };
    fetchBrands();
    return () => controller.abort();
  }, []);

  // Fetch categories
  useEffect(() => {
    const controller = new AbortController();
    const fetchCategories = async () => {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/common/get-category`, {
          headers: { Authorization: `Bearer ${getCookie("token")}` },
          signal: controller.signal,
        });
        if (!res.ok) throw new Error(res.statusText);
        const json = await res.json();
        setAllCategories(json);
      } catch (err) {
        if (err.name !== "AbortError") console.error(err);
      }
    };
    fetchCategories();
    return () => controller.abort();
  }, []);

  // Fetch products on filter/page change
  useEffect(() => {
    const controller = new AbortController();
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const payload = {
          page,
          per_page: productsPerPage,
          category_slug: selectedCategory,
          brands: selectedBrands,
          price_range: priceRange
        };
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/common/get-category-product`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
          signal: controller.signal,
        });
        if (!res.ok) throw new Error(res.statusText);
        const json = await res.json();
        console.log('ssaas json', json);

        setCategoryProduct(json?.data?.mainProduct || []);
        setCategoryName(json?.data?.category?.name || readable);
        setTotalProducts(json?.data?.total || json?.data?.mainProduct?.length || 0);
      } catch (err) {
        if (err.name !== "AbortError") console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
    return () => controller.abort();
  }, [page, selectedCategory, selectedBrands, priceRange]);

  const totalPages = Math.ceil(totalProducts / productsPerPage);

  // Handle brand change
  const handleBrandChange = useCallback((brandId: string) => {
    setSelectedBrands(prev => {
      if (prev.includes(brandId)) {
        return prev.filter(b => b !== brandId);
      } else {
        return [...prev, brandId];
      }
    });
    setPage(1);
  }, []);

  // Handle category change
  const handleCategoryChange = useCallback((categorySlug: string) => {
    setSelectedCategory(categorySlug);
    setPage(1);
  }, []);

  // Handle price range change
  const handlePriceRangeChange = useCallback((min: number, max: number) => {
    setPriceRange([min, max]);
    setPage(1);
  }, []);

  return (
    <SkeletonTheme
      baseColor={darkMode ? "#2C1020" : "#e5e7eb"}
      highlightColor={darkMode ? "#3d1628" : "#f3f4f6"}
    >
      <div className={`min-h-screen transition-colors duration-300 ${themeClasses}`}>
        <Header darkMode={darkMode} toggleDarkMode={""} />

        {/* Initial Load Spinner */}
        {isLoaded ? (
          <div className="min-h-screen flex items-center justify-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          </div>
        ) : (
          <>
            {/* Page Title */}
            <div className={`px-4 md:px-6 lg:pl-74 mx-auto max-w-7xl border-b pb-4 pt-6 ${borderColor}`}>
              {loading ? (
                <>
                  <Skeleton width={300} height={32} className="mb-2" />
                  <Skeleton width={200} height={20} />
                </>
              ) : (
                <>
                  <h1 className={`text-2xl md:text-3xl font-bold mb-2 ${textColor}`}>{categoryName}</h1>
                  <p className={textMuted}>
                    {totalProducts} items found for "{categoryName}"
                  </p>
                </>
              )}
            </div>

            {/* Main Content */}
            <section className="px-4 md:px-6">
              <div className="mx-auto max-w-7xl">
                <div className="flex flex-col lg:flex-row">
                  {/* Mobile Filters */}
                  <div className="lg:hidden mb-4">
                    <div className="group">
                      <div
                        onClick={() => setIsMobileFiltersOpen(!isMobileFiltersOpen)}
                        className={`cursor-pointer list-none p-4 rounded-xl ${darkMode ? "bg-theme-card" : "bg-white"} border ${borderColor} transition-colors`}
                      >
                        <div className="flex justify-between items-center">
                          <span className={`font-semibold ${textColor}`}>Filters</span>
                          <svg
                            className={`w-5 h-5 transition-transform ${isMobileFiltersOpen ? "rotate-180" : ""}`}
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                          </svg>
                        </div>
                      </div>
                      {isMobileFiltersOpen && (
                        <div className={`mt-2 p-4 border rounded-xl ${borderColor} ${darkMode ? "bg-theme-dark" : "bg-white"}`}>
                          <SidebarFilters
                            categories={allCategories}
                            brands={allBrands}
                            darkMode={darkMode}
                            selectedCategory={selectedCategory}
                            selectedBrands={selectedBrands}
                            priceRange={priceRange}
                            onCategoryChange={handleCategoryChange}
                            onBrandChange={handleBrandChange}
                            onPriceRangeChange={handlePriceRangeChange}
                          />
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Desktop Sidebar */}
                  <div className="hidden lg:block w-64 xl:w-72 pr-6 mt-4">
                    <SidebarFilters
                      categories={allCategories}
                      brands={allBrands}
                      darkMode={darkMode}
                      selectedCategory={selectedCategory}
                      selectedBrands={selectedBrands}
                      priceRange={priceRange}
                      onCategoryChange={handleCategoryChange}
                      onBrandChange={handleBrandChange}
                      onPriceRangeChange={handlePriceRangeChange}
                    />
                  </div>

                  {/* Products Section */}
                  <div className={`flex-1 border-l lg:border-l p-4 md:p-6 ${borderColor}`}>
                    {loading ? (
                      // Skeleton loading state
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-4 md:gap-6">
                        {Array.from({ length: productsPerPage }).map((_, index) => (
                          <div key={index} className="space-y-3">
                            <Skeleton height={200} className="rounded-lg" />
                            <Skeleton height={20} width="80%" />
                            <Skeleton height={20} width="60%" />
                            <div className="flex justify-between items-center">
                              <Skeleton height={24} width={80} />
                              <Skeleton height={40} width={100} className="rounded-md" />
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : categoryProduct.length === 0 ? (
                      // Product Not Found state
                      <div className="flex flex-col items-center justify-center py-16 text-center">
                        <div className={`w-24 h-24 rounded-full ${darkMode ? 'bg-theme-card' : 'bg-gray-100'} flex items-center justify-center mb-4`}>
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="w-10 h-10 text-gray-400"
                          >
                            <circle cx="11" cy="11" r="8" />
                            <line x1="21" y1="21" x2="16.65" y2="16.65" />
                          </svg>
                        </div>

                        <h2 className={`text-xl font-semibold ${textColor} mb-2`}>
                          Product Not Found
                        </h2>

                        <p className={`${textMuted} text-sm max-w-sm mb-6`}>
                          We couldn't find the product you're looking for. Please try searching
                          again or browse other categories.
                        </p>

                        {/* <button
                          onClick={() => {
                            setSelectedCategory(slug ?? null);
                            setSelectedBrands([]);
                            setPriceRange([0, 500]);
                            setPage(1);
                          }}
                          className="px-6 py-2 bg-[#07B6CD] text-white rounded-lg hover:bg-[#0695a9] transition-colors"
                        >
                          Clear All Filters
                        </button> */}
                      </div>
                    ) : (
                      // Products grid
                      <>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-4 md:gap-6">
                          {categoryProduct.map((product) => (
                            <ProductCard key={product.id} product={product} darkMode={darkMode} />
                          ))}
                        </div>

                        {/* Pagination */}
                        {totalPages > 1 && (
                          <div className="mt-8 md:mt-12 flex flex-wrap justify-center gap-2">
                            <button
                              onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
                              disabled={page === 1}
                              className={`px-3 py-2 md:px-4 md:py-2 rounded-lg border transition-colors duration-300 ${paginationButton(false)} disabled:opacity-50 disabled:cursor-not-allowed`}
                            >
                              Prev
                            </button>

                            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                              <button
                                key={p}
                                onClick={() => setPage(p)}
                                className={`px-3 py-2 md:px-4 md:py-2 rounded-lg border transition-colors duration-300 ${paginationButton(p === page)}`}
                              >
                                {p}
                              </button>
                            ))}

                            <button
                              onClick={() => setPage((prev) => Math.min(prev + 1, totalPages))}
                              disabled={page === totalPages}
                              className={`px-3 py-2 md:px-4 md:py-2 rounded-lg border transition-colors duration-300 ${paginationButton(false)} disabled:opacity-50 disabled:cursor-not-allowed`}
                            >
                              Next
                            </button>
                          </div>
                        )}
                      </>
                    )}
                  </div>

                </div>
              </div>
            </section>
          </>
        )}

        <Footer darkMode={darkMode} />
      </div>
    </SkeletonTheme>
  );
}