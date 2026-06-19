import React, { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { motion } from "framer-motion";
import { 
  Search, Sliders, LayoutGrid, X, Info
} from "lucide-react";
import { cartActions, wishlistActions, compareActions } from "../redux/slices";
import { ProductCard } from "../components/ProductCard";
import { ProductSearch } from "../components/ProductSearch";
import axios from "axios";

export default function Shop({ initialParams, onNavigate, triggerToast }) {
  const dispatch = useDispatch();
  const wishlistItems = useSelector((state) => state.wishlist.items);
  const compareProducts = useSelector((state) => state.compare.products);

  // Filter States
  const [searchQuery, setSearchQuery] = useState(initialParams?.search || "");
  const [selectedBrand, setSelectedBrand] = useState(initialParams?.brandId || "");
  const [selectedCategory, setSelectedCategory] = useState(initialParams?.categoryId || "");
  const [priceMax, setPriceMax] = useState(2500);
  const [sortOption, setSortOption] = useState("newest");

  // Core Data
  const [products, setProducts] = useState([]);
  const [brands, setBrands] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Mobile Filters toggle
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    // Sync initial params if they change
    if (initialParams?.search !== undefined) setSearchQuery(initialParams.search);
    if (initialParams?.brandId !== undefined) setSelectedBrand(initialParams.brandId);
    if (initialParams?.categoryId !== undefined) setSelectedCategory(initialParams.categoryId);
  }, [initialParams]);

  useEffect(() => {
    setLoading(true);
    let queryUrl = `/api/products?sort=${sortOption}&priceMax=${priceMax}`;
    if (selectedBrand) queryUrl += `&brandId=${selectedBrand}`;
    if (selectedCategory) queryUrl += `&categoryId=${selectedCategory}`;
    if (searchQuery) queryUrl += `&search=${encodeURIComponent(searchQuery)}`;

    Promise.all([
      axios.get(queryUrl).then(res => res.data),
      axios.get("/api/brands").then(res => res.data),
      axios.get("/api/categories").then(res => res.data)
    ])
      .then(([productsData, brandsData, categoriesData]) => {
        if (Array.isArray(productsData)) setProducts(productsData);
        if (Array.isArray(brandsData)) setBrands(brandsData);
        if (Array.isArray(categoriesData)) setCategories(categoriesData);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, [selectedBrand, selectedCategory, searchQuery, priceMax, sortOption]);

  const handleClearFilters = () => {
    setSearchQuery("");
    setSelectedBrand("");
    setSelectedCategory("");
    setPriceMax(2500);
    setSortOption("newest");
    triggerToast("Filters cleared to defaults", "info");
  };

  const handleAddToCart = (product, event) => {
    event.stopPropagation();
    const color = product.specs?.colors?.[0] || "Default Color";
    const storage = product.specs?.storageOptions?.[0] || "256GB";
    
    dispatch(cartActions.addToCart({
      product,
      quantity: 1,
      selectedColor: color,
      selectedStorage: storage
    }));
    triggerToast(`${product.name} added to cart!`, "success");
  };

  const handleToggleWishlist = (product, event) => {
    event.stopPropagation();
    dispatch(wishlistActions.toggleWishlist(product));
    const isWished = wishlistItems.some(i => i.id === product.id);
    triggerToast(
      isWished ? `${product.name} removed from wishlist` : `${product.name} saved in wishlist!`,
      isWished ? "info" : "success"
    );
  };

  const handleToggleCompare = (product, event) => {
    event.stopPropagation();
    const isCompared = compareProducts.some(p => p.id === product.id);
    if (isCompared) {
      dispatch(compareActions.removeFromCompare(product.id));
      triggerToast(`Removed ${product.name} from comparison list`, "info");
    } else {
      if (compareProducts.length >= 3) {
        triggerToast("Maximum of 3 smartphones can be compared concurrently", "error");
        return;
      }
      dispatch(compareActions.addToCompare(product));
      triggerToast(`${product.name} ready for comparison!`, "success");
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 lg:px-10 py-10 py-16 bg-[#F8FAFC] min-h-screen text-left">
      
      {/* SECTION 1: LUXURY HEADER COVER */}
      <div className="relative bg-white border border-[#0F172A]/5 p-8 sm:p-12 rounded-[2rem] shadow-sm mb-12 overflow-hidden luxury-grid">
        <div className="absolute top-0 right-0 w-64 h-64 bg-[#3B82F6]/5 rounded-bl-full pointer-events-none" />
        <div className="max-w-2xl relative z-10">
          <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#3B82F6] font-mono">The Premium Catalog</span>
          <h1 className="text-3xl sm:text-5xl font-black text-[#0F172A] mt-2 tracking-tight font-heading leading-tight">
            Sealed Global Flagships.
          </h1>
          <p className="text-xs sm:text-sm text-[#0F172A]/50 mt-2 leading-relaxed font-semibold">
            Browse our completely unlocked inventory co-engineered alongside pristine technology brands. Protected by a direct 2-Year MobileHub Sealed Warranty.
          </p>
        </div>
      </div>

      {/* SECTION 1.5: MODULE SEARCH COMPONENT */}
      <div className="mb-12">
        <ProductSearch 
          onSearch={(val) => setSearchQuery(val || "")} 
          onNavigate={onNavigate} 
          initialValue={searchQuery}
        />
      </div>

      {/* TWO COLUMN GRID SETUP */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-10 items-start">
        
        {/* LEFT COLUMN: FILTERS (Desktop) */}
        <aside className="hidden lg:flex flex-col gap-8 bg-white border border-[#0F172A]/5 p-7 rounded-[2rem] shadow-sm sticky top-28">
          <div className="flex items-center justify-between border-b border-[#0F172A]/5 pb-4.5">
            <h3 className="text-sm font-extrabold text-[#0F172A] uppercase tracking-wider font-heading flex items-center gap-2">
              <Sliders className="w-4 h-4 text-[#3B82F6]" />
              <span>Catalog Filters</span>
            </h3>
            {(selectedBrand || selectedCategory || searchQuery || priceMax !== 2500) && (
              <button 
                onClick={handleClearFilters}
                className="text-[10px] font-bold text-rose-500 hover:text-rose-600 transition-colors uppercase font-mono"
              >
                Reset
              </button>
            )}
          </div>

          {/* Search Sub-field */}
          <div className="flex flex-col gap-2">
            <label className="text-[10px] uppercase font-mono font-bold text-[#0F172A]/40">Search Keywords</label>
            <div className="relative">
              <input 
                type="text" 
                placeholder="Model, brand or specs..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#F8FAFC] border border-[#0F172A]/10 text-xs px-4 py-3 pl-10 rounded-xl focus:outline-none focus:border-[#3B82F6]"
              />
              <Search className="w-3.5 h-3.5 text-[#0F172A]/40 absolute left-3.5 top-3.5" />
            </div>
          </div>

          {/* Brands Filter */}
          <div className="flex flex-col gap-2.5">
            <label className="text-[10px] uppercase font-mono font-bold text-[#0F172A]/40">Corporate Brand</label>
            <div className="flex flex-col gap-1.5 max-h-40 overflow-y-auto pr-1">
              <button 
                onClick={() => setSelectedBrand("")}
                className={`text-xs py-2 px-3 rounded-lg text-left transition-colors font-bold ${
                  !selectedBrand 
                    ? "bg-[#3B82F6]/10 text-[#3B82F6]" 
                    : "hover:bg-[#F8FAFC] text-[#0F172A]/70"
                }`}
              >
                All Brands catalog
              </button>
              {brands.map((b) => (
                <button 
                  key={b.id}
                  onClick={() => setSelectedBrand(b.id)}
                  className={`text-xs py-2 px-3 rounded-lg text-left transition-colors font-bold ${
                    selectedBrand === b.id 
                      ? "bg-[#3B82F6]/10 text-[#3B82F6]" 
                      : "hover:bg-[#F8FAFC] text-[#0F172A]/70"
                  }`}
                >
                  {b.name} ({b.count})
                </button>
              ))}
            </div>
          </div>

          {/* Categories Filter */}
          <div className="flex flex-col gap-2.5">
            <label className="text-[10px] uppercase font-mono font-bold text-[#0F172A]/40">Physical Tier</label>
            <div className="flex flex-col gap-1.5 max-h-40 overflow-y-auto pr-1">
              <button 
                onClick={() => setSelectedCategory("")}
                className={`text-xs py-2 px-3 rounded-lg text-left transition-colors font-bold ${
                  !selectedCategory 
                    ? "bg-[#06B6D4]/10 text-[#06B6D4]" 
                    : "hover:bg-[#F8FAFC] text-[#0F172A]/70"
                }`}
              >
                All configurations
              </button>
              {categories.map((c) => (
                <button 
                  key={c.id}
                  onClick={() => setSelectedCategory(c.id)}
                  className={`text-xs py-2 px-3 rounded-lg text-left transition-colors font-bold ${
                    selectedCategory === c.id 
                      ? "bg-[#06B6D4]/10 text-[#06B6D4]" 
                      : "hover:bg-[#F8FAFC] text-[#0F172A]/70"
                  }`}
                >
                  {c.name} ({c.count})
                </button>
              ))}
            </div>
          </div>

          {/* Maximum Price Constraint */}
          <div className="flex flex-col gap-2">
            <div className="flex justify-between items-center text-[10px] uppercase font-mono font-bold text-[#0F172A]/40">
              <span>Budget Limits</span>
              <span className="text-[#3B82F6] font-extrabold">${priceMax} Max</span>
            </div>
            <input 
              type="range" 
              min="200" 
              max="2500" 
              step="50"
              value={priceMax}
              onChange={(e) => setPriceMax(Number(e.target.value))}
              className="w-full accent-[#3B82F6]"
            />
            <div className="flex justify-between text-[9px] font-mono font-bold text-[#0F172A]/30">
              <span>$200</span>
              <span>$2500</span>
            </div>
          </div>

        </aside>

        {/* RIGHT COLUMN: LISTINGS GRID */}
        <section className="lg:col-span-3 flex flex-col gap-8">
          
          {/* Sorting Bar */}
          <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center bg-white border border-[#0F172A]/5 px-6 py-4 rounded-[1.25rem] shadow-sm">
            <div className="text-xs font-bold text-[#0F172A]/60 font-mono">
              Displaying <span className="text-[#3B82F6] text-sm font-extrabold">{products.length}</span> luxury matches
            </div>

            <div className="flex items-center gap-2 self-stretch sm:self-auto justify-between w-full sm:w-auto">
              <button 
                onClick={() => setMobileFiltersOpen(true)}
                className="lg:hidden flex items-center gap-1.5 text-xs font-bold px-4 py-2.5 rounded-full border border-[#0F172A]/10 text-[#0F172A] bg-[#F8FAFC]"
              >
                <Sliders className="w-4 h-4" />
                <span>Filters</span>
              </button>

              <div className="flex items-center gap-2 text-xs font-semibold">
                <span className="text-[#0F172A]/40 font-mono text-[10px] uppercase">Sorted By</span>
                <select 
                  value={sortOption}
                  onChange={(e) => setSortOption(e.target.value)}
                  className="bg-[#F8FAFC] border border-[#0F172A]/5 text-xs text-[#0F172A] rounded-xl px-3 py-2 font-bold focus:outline-none focus:border-[#3B82F6]"
                >
                  <option value="newest">Latest Releases</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="rating">Top Customer Ratings</option>
                </select>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} className="h-96 rounded-[2rem] border border-[#0F172A]/5 shimmer-bg" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="bg-white border border-[#0F172A]/5 p-12 text-center rounded-[2.5rem] flex flex-col items-center justify-center">
              <div className="w-16 h-16 rounded-full bg-[#F8FAFC] flex items-center justify-center text-[#3B82F6]/60 mb-4 border border-[#0F172A]/5">
                <Info className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-black text-[#0F172A] font-heading font-bold">Zero Handsets Matched</h3>
              <p className="text-xs text-[#0F172A]/50 mt-1 max-w-xs leading-relaxed font-semibold">
                Adjust maximum prices or keyword search strings to isolate valid laboratory units.
              </p>
              <button 
                onClick={handleClearFilters}
                className="mt-6 bg-[#0F172A] hover:bg-[#3B82F6] text-white px-6 py-3 rounded-full text-xs font-bold tracking-widest uppercase transition-all duration-300"
              >
                Reset catalog defaults
              </button>
            </div>
          ) : (
            <motion.div 
              layout 
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {products.map((p) => {
                const isWished = wishlistItems.some(i => i.id === p.id);
                const isCompared = compareProducts.some(i => i.id === p.id);
                return (
                  <ProductCard
                    key={p.id}
                    product={p}
                    isWished={isWished}
                    isCompared={isCompared}
                    onToggleWishlist={handleToggleWishlist}
                    onToggleCompare={handleToggleCompare}
                    onAddToCart={handleAddToCart}
                    onClick={() => onNavigate("product-details", { id: p.id })}
                  />
                );
              })}
            </motion.div>
          )}

        </section>

      </div>

      {/* MOBILE FILTER SIDEBAR DRAWER */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 bg-[#0F172A]/40 backdrop-blur-sm flex justify-end">
          <div className="bg-white w-full max-w-sm h-full p-6 flex flex-col justify-between animate-premium-fade">
            <div>
              <div className="flex items-center justify-between border-b pb-4 mb-6">
                <h4 className="font-black text-sm text-[#0F172A] font-heading uppercase tracking-wide">Adjust Parameters</h4>
                <button 
                  onClick={() => setMobileFiltersOpen(false)}
                  className="p-1 rounded-lg hover:bg-[#F8FAFC]"
                >
                  <X className="w-5 h-5 text-[#0F172A]/50" />
                </button>
              </div>

              <div className="flex flex-col gap-6 text-left">
                {/* Search */}
                <div className="flex flex-col gap-1.5">
                  <span className="text-[9px] font-mono font-bold uppercase text-[#0F172A]/40">Search Keywords</span>
                  <input 
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search smart devices..."
                    className="bg-[#F8FAFC] border border-[#0F172A]/10 text-xs px-4 py-3 rounded-xl w-full"
                  />
                </div>

                {/* Brand */}
                <div className="flex flex-col gap-1.5">
                  <span className="text-[9px] font-mono font-bold uppercase text-[#0F172A]/40">Corporate Brand</span>
                  <select
                    value={selectedBrand}
                    onChange={(e) => setSelectedBrand(e.target.value)}
                    className="bg-[#F8FAFC] border border-[#0F172A]/10 text-xs px-4 py-3 rounded-xl w-full"
                  >
                    <option value="">All active brands</option>
                    {brands.map(b => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                </div>

                {/* Budget */}
                <div className="flex flex-col gap-1.5">
                  <div className="flex justify-between font-mono text-[9px] font-bold text-[#0F172A]/40">
                    <span>Budget Constraint</span>
                    <span className="text-[#3B82F6] font-extrabold">${priceMax}</span>
                  </div>
                  <input 
                    type="range" 
                    min="200" 
                    max="2500" 
                    step="50"
                    value={priceMax}
                    onChange={(e) => setPriceMax(Number(e.target.value))}
                    className="w-full"
                  />
                </div>
              </div>
            </div>

            <button
              onClick={() => setMobileFiltersOpen(false)}
              className="w-full bg-[#0F172A] text-white py-3.5 rounded-full text-xs font-bold tracking-widest uppercase"
            >
              Apply Filter State
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
