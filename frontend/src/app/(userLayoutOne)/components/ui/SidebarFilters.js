"use client";
import React, { useState, useEffect, useRef } from "react";

const SidebarFilters = ({
  categories,
  brands,
  darkMode,
  selectedCategory,
  selectedBrands,
  priceRange,
  onCategoryChange,
  onBrandChange,
  onPriceRangeChange,
}) => {
  const [showAllBrands, setShowAllBrands] = useState(false);
  const [showAllCategory, setShowAllCategory] = useState(false);
  const [minPrice, setMinPrice] = useState(priceRange[0]);
  const [maxPrice, setMaxPrice] = useState(priceRange[1]);
  const [expandedCategoryId, setExpandedCategoryId] = useState(null);
  const debounceRef = useRef(null);
  const MAX = 150000;

  // Find if selected category is a subcategory and expand its parent
  useEffect(() => {
    if (selectedCategory) {
      // Find if selected category is a parent category
      const parentCategory = categories.find(cat => 
        cat.slug === selectedCategory && cat.sub_categories?.length > 0
      );
      
      if (parentCategory) {
        setExpandedCategoryId(parentCategory.id);
        return;
      }
      
      // Find if selected category is a subcategory
      const parentOfSelected = categories.find(cat => 
        cat.sub_categories?.some(sub => sub.slug === selectedCategory)
      );
      
      if (parentOfSelected) {
        setExpandedCategoryId(parentOfSelected.id);
      } else {
        setExpandedCategoryId(null);
      }
    }
  }, [selectedCategory, categories]);

  // Get visible categories
  const getVisibleCategories = () => {
    const parentCategories = categories.filter(cat => !cat.parent_id || cat.parent_id === false);
    return showAllCategory ? parentCategories : parentCategories.slice(0, 6);
  };

  const visibleBrands = showAllBrands ? brands : brands.slice(0, 5);
  const visibleCategory = getVisibleCategories();

  const textColor = darkMode ? "text-primary-100" : "text-gray-900";
  const checkboxText = darkMode ? "text-white/50" : "text-gray-600";
  const inputBg = darkMode ? "bg-theme-card" : "bg-white";
  const inputBorder = darkMode ? "border-primary/25" : "border-gray-300";
  const inputText = darkMode ? "text-primary-100" : "text-gray-900";
  const rangeTrackBg = darkMode ? "bg-theme-card" : "bg-gray-200";

  // Update local state when parent priceRange changes
  useEffect(() => {
    setMinPrice(priceRange[0]);
    setMaxPrice(priceRange[1]);
  }, [priceRange]);

  // Handle brand change with event prevention
  const handleBrandChange = (e, brandId) => {
    e.preventDefault();
    e.stopPropagation();
    onBrandChange(brandId);
  };

  // Handle category change with event prevention
  const handleCategoryChange = (e, category, isSubcategory = false) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (isSubcategory) {
      // For subcategories
      onCategoryChange(category.slug);
    } else {
      // For parent categories
      if (category.sub_categories?.length > 0) {
        // Toggle expansion
        if (expandedCategoryId === category.id) {
          setExpandedCategoryId(null);
          // If this category was selected, deselect it when collapsing
          if (selectedCategory === category.slug) {
            onCategoryChange(null);
          }
        } else {
          setExpandedCategoryId(category.id);
          // Select the parent category when expanding
          onCategoryChange(category.slug);
        }
      } else {
        // For categories without subcategories
        setExpandedCategoryId(null);
        onCategoryChange(category.slug);
      }
    }
  };

  // Debounced price notify
  const notifyPrice = (min, max) => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      onPriceRangeChange(min, max);
    }, 500);
  };

  // Dual-thumb slider handlers
  const handleMinSlider = (e) => {
    const value = Math.min(parseInt(e.target.value), maxPrice - 1);
    setMinPrice(value);
    notifyPrice(value, maxPrice);
  };

  const handleMaxSlider = (e) => {
    const value = Math.max(parseInt(e.target.value), minPrice + 1);
    setMaxPrice(value);
    notifyPrice(minPrice, value);
  };

  // Handle min price input change
  const handleMinPriceChange = (e) => {
    const value = parseInt(e.target.value) || 0;
    setMinPrice(value);
    if (value > maxPrice) {
      const newMax = value + 100;
      setMaxPrice(newMax);
      notifyPrice(value, newMax);
    } else {
      notifyPrice(value, maxPrice);
    }
  };

  // Handle max price input change
  const handleMaxPriceChange = (e) => {
    const value = parseInt(e.target.value) || 500;
    setMaxPrice(value);
    if (value < minPrice) {
      const newMin = Math.max(0, value - 100);
      setMinPrice(newMin);
      notifyPrice(newMin, value);
    } else {
      notifyPrice(minPrice, value);
    }
  };

  const sectionCard  = `rounded-2xl border p-4 mb-4 ${darkMode ? "bg-theme-card border-primary/15" : "bg-white border-gray-100 shadow-sm"}`;
  const labelCls     = `text-[10px] font-bold tracking-widest uppercase mb-3 flex items-center gap-2 ${darkMode ? "text-primary-300" : "text-primary"}`;
  const rowActive    = darkMode ? "bg-primary/10 text-primary-100 border-primary/30" : "bg-primary/5 text-primary border-primary/20";
  const rowIdle      = darkMode ? "text-white/55 border-transparent hover:bg-white/5 hover:text-primary-100" : "text-gray-600 border-transparent hover:bg-gray-50 hover:text-gray-900";

  return (
    <aside className="w-full">

      {/* ── PRICE RANGE ── */}
      <div className={sectionCard}>
        <h3 className={labelCls}>
          <span className="w-1 h-4 bg-primary rounded-full inline-block" />
          Price Range
        </h3>

        {/* Current range display */}
        <div className={`flex items-center justify-between mb-3 px-1`}>
          <span className={`text-xs font-semibold ${darkMode ? "text-primary-100" : "text-gray-800"}`}>
            {minPrice.toLocaleString()}
          </span>
          <span className={`text-[10px] ${darkMode ? "text-white/30" : "text-gray-400"}`}>—</span>
          <span className={`text-xs font-semibold ${darkMode ? "text-primary-100" : "text-gray-800"}`}>
            {maxPrice.toLocaleString()}
          </span>
        </div>

        {/* Dual-thumb Slider */}
        <style>{`
          .price-range-input {
            position: absolute;
            inset: 0;
            width: 100%;
            height: 100%;
            background: transparent;
            appearance: none;
            -webkit-appearance: none;
            pointer-events: none;
          }
          .price-range-input::-webkit-slider-thumb {
            -webkit-appearance: none;
            pointer-events: auto;
            width: 16px;
            height: 16px;
            border-radius: 50%;
            background: #5C0632;
            border: 2px solid white;
            box-shadow: 0 2px 6px rgba(92,6,50,0.4);
            cursor: pointer;
          }
          .price-range-input::-moz-range-thumb {
            pointer-events: auto;
            width: 16px;
            height: 16px;
            border-radius: 50%;
            background: #5C0632;
            border: 2px solid white;
            box-shadow: 0 2px 6px rgba(92,6,50,0.4);
            cursor: pointer;
          }
          .price-range-input::-webkit-slider-runnable-track { background: transparent; }
          .price-range-input::-moz-range-track { background: transparent; }
        `}</style>
        <div className="relative mb-5 mt-1 mx-1" style={{ height: 20 }}>
          {/* Track background */}
          <div className={`absolute top-1/2 -translate-y-1/2 w-full h-1.5 rounded-full ${darkMode ? "bg-primary/15" : "bg-gray-100"}`} />
          {/* Active fill */}
          <div
            className="absolute top-1/2 -translate-y-1/2 h-1.5 rounded-full bg-primary"
            style={{ left: `${(minPrice / MAX) * 100}%`, right: `${100 - (maxPrice / MAX) * 100}%` }}
          />
          {/* Min range input */}
          <input
            type="range"
            min="0"
            max={MAX}
            value={minPrice}
            onChange={handleMinSlider}
            className="price-range-input"
          />
          {/* Max range input */}
          <input
            type="range"
            min="0"
            max={MAX}
            value={maxPrice}
            onChange={handleMaxSlider}
            className="price-range-input"
          />
        </div>

        {/* Min / Max inputs */}
        <div className="flex items-center gap-2">
          <div className={`flex-1 rounded-xl border ${inputBorder} ${inputBg} focus-within:border-primary/50 transition-colors overflow-hidden`}>
            <div className={`px-2.5 pt-1.5 text-[9px] font-bold tracking-widest uppercase ${darkMode ? "text-white/25" : "text-gray-400"}`}>Min</div>
            <input
              type="number"
              value={minPrice}
              onChange={handleMinPriceChange}
              className={`w-full bg-transparent pb-1.5 px-2.5 text-xs font-semibold ${inputText} outline-none`}
              min="0"
            />
          </div>
          <span className={`text-[10px] shrink-0 ${darkMode ? "text-white/20" : "text-gray-300"}`}>to</span>
          <div className={`flex-1 rounded-xl border ${inputBorder} ${inputBg} focus-within:border-primary/50 transition-colors overflow-hidden`}>
            <div className={`px-2.5 pt-1.5 text-[9px] font-bold tracking-widest uppercase ${darkMode ? "text-white/25" : "text-gray-400"}`}>Max</div>
            <input
              type="number"
              value={maxPrice}
              onChange={handleMaxPriceChange}
              className={`w-full bg-transparent pb-1.5 px-2.5 text-xs font-semibold ${inputText} outline-none`}
              min="0"
            />
          </div>
        </div>
      </div>

      {/* ── CATEGORIES ── */}
      <div className={sectionCard}>
        <h3 className={labelCls}>
          <span className="w-1 h-4 bg-primary rounded-full inline-block" />
          Categories
        </h3>

        <ul className="space-y-0.5">
          {visibleCategory.map((category) => {
            const isExpanded   = expandedCategoryId === category.id;
            const isActive     = selectedCategory === category.slug;
            const hasSubs      = category.sub_categories?.length > 0;

            return (
              <React.Fragment key={category.id}>
                <li
                  onClick={(e) => handleCategoryChange(e, category, false)}
                  className={`cursor-pointer rounded-xl border text-[13px] transition-all duration-150 select-none ${isActive ? rowActive : rowIdle}`}
                >
                  <div className="flex items-center justify-between px-3 py-2">
                    <div className="flex items-center gap-2.5">
                      {/* Custom checkbox */}
                      <span className={`w-4 h-4 rounded-md border flex items-center justify-center shrink-0 transition-all ${
                        isActive ? "bg-primary border-primary" : darkMode ? "border-primary/25" : "border-gray-300"
                      }`}>
                        {isActive && (
                          <svg className="w-2.5 h-2.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                          </svg>
                        )}
                      </span>
                      <span className="leading-none">{category.name}</span>
                    </div>
                    {hasSubs && (
                      <svg
                        className={`w-3.5 h-3.5 shrink-0 transition-transform duration-200 ${isExpanded ? "rotate-90" : ""} ${darkMode ? "text-white/25" : "text-gray-400"}`}
                        fill="none" stroke="currentColor" viewBox="0 0 24 24"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    )}
                  </div>
                </li>

                {/* Subcategories */}
                {isExpanded && hasSubs && (
                  <li className={`ml-3 pl-3 border-l my-0.5 ${darkMode ? "border-primary/15" : "border-gray-200"}`}>
                    <ul className="space-y-0.5 py-0.5">
                      {category.sub_categories.map((sub) => {
                        const subActive = selectedCategory === sub.slug;
                        return (
                          <li
                            key={sub.id}
                            onClick={(e) => handleCategoryChange(e, sub, true)}
                            className={`cursor-pointer rounded-xl border text-[12px] transition-all duration-150 select-none ${subActive ? rowActive : rowIdle}`}
                          >
                            <div className="flex items-center gap-2.5 px-3 py-2">
                              <span className={`w-3.5 h-3.5 rounded-md border flex items-center justify-center shrink-0 transition-all ${
                                subActive ? "bg-primary border-primary" : darkMode ? "border-primary/25" : "border-gray-300"
                              }`}>
                                {subActive && (
                                  <svg className="w-2 h-2 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                  </svg>
                                )}
                              </span>
                              <span className="leading-none">{sub.name}</span>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  </li>
                )}
              </React.Fragment>
            );
          })}
        </ul>

        {categories.filter(c => !c.parent_id || c.parent_id === false).length > 6 && (
          <button
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); setShowAllCategory(!showAllCategory); }}
            className={`mt-3 w-full text-[11px] font-semibold rounded-xl py-2 border transition-colors duration-150 ${
              darkMode ? "border-primary/20 text-white/40 hover:text-primary-100 hover:border-primary/40" : "border-gray-200 text-gray-400 hover:text-primary hover:border-primary/30"
            }`}
          >
            {showAllCategory ? "↑ Show less" : "↓ Show more"}
          </button>
        )}
      </div>

      {/* ── BRANDS ── */}
      <div className={sectionCard}>
        <h3 className={labelCls}>
          <span className="w-1 h-4 bg-primary rounded-full inline-block" />
          Brands
        </h3>

        <div className="space-y-0.5">
          {visibleBrands.map((brand) => {
            const isSelected = selectedBrands.includes(brand.slug);
            return (
              <div
                key={brand.id}
                onClick={(e) => handleBrandChange(e, brand.slug)}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-xl border cursor-pointer text-[13px] transition-all duration-150 select-none ${isSelected ? rowActive : rowIdle}`}
              >
                <span className={`w-4 h-4 rounded-md border flex items-center justify-center shrink-0 transition-all ${
                  isSelected ? "bg-primary border-primary" : darkMode ? "border-primary/25" : "border-gray-300"
                }`}>
                  {isSelected && (
                    <svg className="w-2.5 h-2.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </span>
                <span className="leading-none">{brand.name}</span>
              </div>
            );
          })}
        </div>

        {brands.length > 5 && (
          <button
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); setShowAllBrands(!showAllBrands); }}
            className={`mt-3 w-full text-[11px] font-semibold rounded-xl py-2 border transition-colors duration-150 ${
              darkMode ? "border-primary/20 text-white/40 hover:text-primary-100 hover:border-primary/40" : "border-gray-200 text-gray-400 hover:text-primary hover:border-primary/30"
            }`}
          >
            {showAllBrands ? "↑ Show less" : `↓ Show all ${brands.length}`}
          </button>
        )}
      </div>
    </aside>
  );
};

export default SidebarFilters;