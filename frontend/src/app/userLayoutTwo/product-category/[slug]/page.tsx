"use client";
import React, { useState, useEffect } from "react";
import Header from "../../../../home_components/Header";
import CategoryBaseProduct from "../../../../home_components/CategoryBaseProduct";
import Footer from "../../../../home_components/Footer";
import "./../../../tailwind.css";
import { ChevronDown, ChevronUp } from "lucide-react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { getCookie } from "cookies-next";
import Skeleton, { SkeletonTheme } from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

const ProductCategoryPage = () => {
  const params = useParams();
  const slug = params.slug;
  const readable = slug.replace(/-/g, " ");

  const router = useRouter();
  const searchParams = useSearchParams();

  const [price, setPrice] = useState<[number, number]>([1,300000]);
  const [minMaxPrice, setMinMaxPrice] = useState<[number, number]>([1, 3000000]);

  const [showSidebar, setShowSidebar] = useState(false);
  const [loading, setLoading] = useState(true);
  const [categoryProduct, setCategoryProduct] = useState();
  const [shortBy , setShortBy] = useState();
  const [page, setPage] = useState(12);
    const [categoryName, setCategoryName] = useState();
  const [allCategories, setAllCategories] = useState<any[]>([]);
  const [priceFilter, setPriceFilter] = useState(1);
  const [openSection, setOpenSection] = useState({
    categories: true,
    price: true,
    brands: true,
  });

  const [selectedCategory, setSelectedCategory] = useState(slug);
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [allBrands, setAllBrands] = useState<any[]>([]);

  const toggleSection = (section) => {
    setOpenSection((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };


  useEffect(() => {
    const controller = new AbortController();

    const fetchData = async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/common/get-brand`,
          {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${getCookie("token")}`,
            },
            signal: controller.signal,
          }
        );

        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
        const json = await res.json();

        setAllBrands(Array.isArray(json.data) ? json.data : []);
      } catch (err: any) {
        if (err.name !== "AbortError") {
          console.error("Failed to fetch categories:", err);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    const fetchData = async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/common/get-category`,
          {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${getCookie("token")}`,
            },
            signal: controller.signal,
          }
        );

        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);

        const json = await res.json();
        setAllCategories(json);
      } catch (err: any) {
        if (err.name !== "AbortError") {
          console.error("Failed to fetch categories:", err);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    return () => controller.abort();
  }, []);

  useEffect(() => {
  const controller = new AbortController();

  const fetchData = async () => {
    setLoading(true);

    const payload = {
      page: page,
      sort_by: shortBy,
      brands: selectedBrands,
      category_slug: selectedCategory, 
      price_range: price,            
    };

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/common/get-category-product`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
          signal: controller.signal,
        }
      );

      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);

      const json = await res.json();
        setCategoryProduct(json?.data?.mainProduct)
    } catch (err: any) {
      if (err.name !== "AbortError") console.error(err);
    } finally {
      setLoading(false);
    }
  };

  fetchData();
  return () => controller.abort();
}, [shortBy,page, priceFilter,selectedBrands, selectedCategory]);


  return (
    <div className="min-h-screen bg-background font-amazon">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center mt-4 md:hidden">
          <h2 className="text-lg font-semibold text-gray-800">Products</h2>
          <button
            onClick={() => setShowSidebar(true)}
            className="bg-black text-white px-4 py-2 rounded-md text-sm font-medium"
          >
            Filter
          </button>
        </div>

        <div className="grid grid-cols-12 gap-6 mt-6 relative">
          {/* ===== Left Sidebar ===== */}
          <div
            className={`fixed top-20 left-0 h-[calc(100%-5rem)] w-72 bg-white z-20 shadow-lg transform transition-transform duration-300 ease-in-out
              ${showSidebar ? "translate-x-0" : "-translate-x-full"} 
              md:translate-x-0 md:static md:block md:col-span-3`}
          >
            <div className="p-5 space-y-6 overflow-y-auto h-full">
              <div className="flex justify-between items-center md:hidden mb-4">
                <h3 className="text-lg font-semibold text-gray-800">Filters</h3>
                <button
                  onClick={() => setShowSidebar(false)}
                  className="text-gray-600 hover:text-black text-2xl"
                >
                  ✕
                </button>
              </div>

              {/* ==== Filter Sections ==== */}
              <div className="w-full bg-white">
                {/* === Categories === */}
                <div>
                  <button
                    onClick={() => toggleSection("categories")}
                    className="w-full flex justify-between items-center"
                  >
                    <h5 className="text-md font-semibold text-gray-800 mb-0">
                      CATEGORIES
                    </h5>
                    <span className="text-gray-600">
                      {openSection.categories ? (
                        <ChevronUp size={18} />
                      ) : (
                        <ChevronDown size={18} />
                      )}
                    </span>
                  </button>

                  <ul
                    className={`space-y-2 text-gray-700 mt-3 transition-all duration-300 ${
                      openSection.categories ? "block" : "hidden"
                    }`}
                  >
                    {allCategories?.map((item, i) => (
                      <li
                        key={item.id}
                        onClick={() => setSelectedCategory(item.slug)}
                        className={`cursor-pointer hover:text-[#ff9900] transition ${
                          selectedCategory === item.slug ? "text-[#ff9900]" : ""
                        }`}
                      >
                        {item.name}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* === Price Range === */}
                  
				  <div>
  {/* Header */}
  <button
    onClick={() => toggleSection("price")}
    className="w-full flex justify-between items-center"
  >
    <h5 className="text-md font-semibold text-gray-800 mb-0">PRICE</h5>
    <span className="text-gray-600">
      {openSection.price ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
    </span>
  </button>

  {/* Content */}
  <div
    className={`space-y-3 mt-3 transition-all duration-300 ${
      openSection.price ? "block" : "hidden"
    }`}
  >
    {/* Range Slider */}
    <input
      type="range"
      min={minMaxPrice[0] || 0}
      max={minMaxPrice[1] || 1000}
      value={price[1] || minMaxPrice[1] || 1000}
      onChange={(e) =>
        setPrice([price[0] || minMaxPrice[0], Number(e.target.value)])
      }
      className="w-full accent-[#ff9900]"
    />

    {/* Min-Max Number Inputs */}
    <div className="flex items-center gap-4 text-sm text-gray-600">
      <input
        type="number"
        min={minMaxPrice[0] || 0}
        max={price[1] || minMaxPrice[1]}
        value={price[0] || minMaxPrice[0]}
        onChange={(e) => {
          const newMin = Number(e.target.value);
          setPrice([Math.min(newMin, price[1] || minMaxPrice[1]), price[1] || minMaxPrice[1]]);
        }}
        className="w-20 border rounded px-1 py-2 text-center"
      />
      <span>-</span>
      <input
        type="number"
        min={price[0] || minMaxPrice[0]}
        max={minMaxPrice[1] || 1000}
        value={price[1] || minMaxPrice[1]}
        onChange={(e) => {
          const newMax = Number(e.target.value);
          setPrice([price[0] || minMaxPrice[0], Math.max(newMax, price[0] || minMaxPrice[0])]);
        }}
        className="w-20 border rounded px-1 py-2 text-center"
      />
    </div>

    {/* Filter Button */}
    <button
      onClick={() => setPriceFilter((prev) => prev + 1)}
      className="w-full bg-black text-white rounded-md py-2 hover:bg-gray-800 transition"
    >
      FILTER
    </button>
  </div>
</div>



                {/* === Brands === */}
                <div>
                  <button
                    onClick={() => toggleSection("brands")}
                    className="w-full flex justify-between items-center"
                  >
                    <h5 className="text-md font-semibold text-gray-800 mb-0">
                      BRANDS
                    </h5>
                    <span className="text-gray-600">
                      {openSection.brands ? (
                        <ChevronUp size={18} />
                      ) : (
                        <ChevronDown size={18} />
                      )}
                    </span>
                  </button>

                  <div
                    className={`space-y-2 mt-3 transition-all duration-300 ${
                      openSection.brands ? "block" : "hidden"
                    }`}
                  >
                    {allBrands?.map((brand, i) => {
                      const brandName = `Brand ${i + 1}`;
                      return (
                        <label
                          key={brand.id}
                          className="flex items-center gap-2 text-gray-700 cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={selectedBrands.includes(brand.slug)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSelectedBrands((prev) => [...prev, brand.slug]);
                              } else {
                                setSelectedBrands((prev) =>
                                  prev.filter((b) => b !== brand.slug)
                                );
                              }
                            }}
                            className="accent-[#ff9900]"
                          />
                          {brand.name}
                        </label>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Overlay for Mobile */}
          {showSidebar && (
            <div
              className="fixed inset-0 bg-black/50 z-10 md:hidden"
              onClick={() => setShowSidebar(false)}
            />
          )}

          {/* ====== Product Section ====== */}
          <div className="col-span-12 md:col-span-9 bg-white">
            {loading ? (
              <SkeletonTheme baseColor="#f3f3f3" highlightColor="#e6e6e6">
                <Skeleton count={12} height={250} />
              </SkeletonTheme>
            ) : (
              <div className="space-y-10 sm:space-y-16 md:space-y-20">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4 p-2">
                  {/* <h2 className="font-bold text-base sm:text-lg uppercase text-gray-800 text-center sm:text-left">
                    {readable}
                  </h2> */}

                  <div className="flex flex-wrap justify-center sm:justify-end items-center gap-3 sm:gap-4">
                    <div className="flex items-center gap-1 sm:gap-2">
                      <span className="text-sm sm:text-base text-gray-700">
                        Show:
                      </span>
                      <select  
					  value={page}
							onChange={(e) => setPage(e.target.value)}
					  className="h-9 w-20 sm:w-auto border border-gray-300 rounded-md px-2 sm:px-3 py-1 text-gray-800 focus:outline-none focus:ring-1 focus:ring-gray-400">
                        <option value="12">12</option>
                        <option  value="24">24</option>
                        <option  value="36">36</option>
                        <option  value="48">48</option>
                      </select>
                    </div>

                     <div className="relative flex items-center gap-1 sm:gap-2">
						<span className="text-sm sm:text-base text-gray-700">Sort by</span>

						<select
							value={shortBy}
							onChange={(e) => setShortBy(e.target.value)}
							className="h-9 border border-gray-300 rounded-md px-3 py-1 text-gray-800 focus:outline-none focus:ring-1 focus:ring-gray-400 appearance-none bg-white pr-8"
						>
							<option value="">Please Select</option>
							<option value="1">Price: Low to High</option>
							<option value="2">Price: High to Low</option>
						</select>

						<span className="absolute right-2 pointer-events-none text-gray-500">
							<ChevronDown size={18} />
						</span>
						</div>

                  </div>
                </div>

                {categoryProduct && categoryProduct.length > 0 ? (
						<CategoryBaseProduct products={categoryProduct} loading={loading} />
						) : (
						<div className="flex flex-col items-center justify-center py-16 text-center">
							<div className="w-24 h-24 rounded-full bg-gray-100 flex items-center justify-center mb-4">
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

							<h2 className="text-xl font-semibold text-gray-800 mb-2">
							Product Not Found
							</h2>

							<p className="text-gray-500 text-sm max-w-sm">
							We couldn’t find the product you’re looking for. Please try searching
							again or browse other categories.
							</p>
						</div>
						)}
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default ProductCategoryPage;