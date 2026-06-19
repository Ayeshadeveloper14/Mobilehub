import React, { useState, useEffect, useRef } from "react";
import { Search, Loader, X, Sparkles } from "lucide-react";

export const ProductSearch = ({
  onSearch,
  onNavigate,
  initialValue = "",
  placeholder = "Search flagships, titanium finishes, foldables, or hardware specs...",
}) => {
  const [query, setQuery] = useState(initialValue);
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    setQuery(initialValue);
  }, [initialValue]);

  // Handle outside click to close dropdown
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  // Fetch suggestions
  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setSuggestions([]);
      return;
    }

    setLoading(true);
    const delayDebounce = setTimeout(() => {
      fetch(`/api/search-suggestions?q=${encodeURIComponent(trimmed)}`)
        .then((res) => res.json())
        .then((data) => {
          if (Array.isArray(data)) {
            setSuggestions(data);
          }
          setLoading(false);
        })
        .catch((err) => {
          console.error("Suggestions retrieval error", err);
          setLoading(false);
        });
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [query]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSearch(query);
    setShowDropdown(false);
  };

  const handleClear = () => {
    setQuery("");
    onSearch("");
    setShowDropdown(false);
  };

  const handleSelectSuggestion = (p) => {
    onNavigate("product-details", { id: p.id });
    setShowDropdown(false);
  };

  return (
    <div ref={containerRef} className="relative w-full max-w-3xl mx-auto z-30 select-none">
      <form onSubmit={handleSubmit} className="w-full">
        {/* Luxury Search Bar Container */}
        <div className="relative group/search bg-[#FFFFFF] rounded-2xl border border-gray-200/80 p-1.5 flex items-center shadow-[0_4px_20px_-4px_rgba(17,24,39,0.02),0_10px_30px_-10px_rgba(17,24,39,0.04)] focus-within:shadow-[0_8px_30px_rgb(0,0,0,0.06)] focus-within:border-[#2563EB]/40 transition-all duration-300">
          <div className="pl-4 py-2.5 text-gray-400 group-focus-within/search:text-[#2563EB] transition-colors">
            <Search className="w-4.5 h-4.5 stroke-[1.8]" />
          </div>

          <input
            type="text"
            value={query}
            onFocus={() => setShowDropdown(true)}
            onChange={(e) => {
              setQuery(e.target.value);
              setShowDropdown(true);
            }}
            placeholder={placeholder}
            className="w-full bg-transparent text-xs font-bold text-gray-900 placeholder-gray-400/80 focus:outline-none px-3.5 py-2 font-sans tracking-wide"
          />

          {loading && (
            <div className="pr-2">
              <Loader className="w-4 h-4 text-[#2563EB] animate-spin" />
            </div>
          )}

          {query && (
            <button
              type="button"
              onClick={handleClear}
              className="p-2 text-gray-400 hover:text-gray-900 rounded-full hover:bg-gray-50 transition-colors mr-1 focus:outline-none"
            >
              <X className="w-3.5 h-3.5 stroke-[2]" />
            </button>
          )}

          <button
            type="submit"
            className="bg-[#111827] hover:bg-[#2563EB] text-white text-[10px] uppercase tracking-widest font-extrabold px-6 py-3 rounded-xl transition-all duration-300 transform active:scale-97 select-none"
          >
            Search
          </button>
        </div>
      </form>

      {/* Dropdown Suggestions Panel */}
      {showDropdown && (query.trim() !== "") && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-100 rounded-2xl shadow-[0_20px_50px_-12px_rgba(17,24,39,0.12)] p-4 text-left z-40 animate-slide-up">
          <div className="flex items-center justify-between border-b border-gray-50 pb-2 mb-2">
            <span className="text-[9px] font-mono font-extrabold text-gray-400 uppercase tracking-widest flex items-center gap-1.5">
              <Sparkles className="w-3 h-3 text-[#2563EB]" /> Matches In Curated Store
            </span>
            <button
              onClick={() => setShowDropdown(false)}
              className="text-[9px] text-gray-400 font-mono font-bold hover:text-gray-900"
            >
              Hide Panel
            </button>
          </div>

          {suggestions.length === 0 ? (
            <p className="text-gray-400 italic text-xs py-4 text-center font-semibold">
              No smartphone configuration matches your search query.
            </p>
          ) : (
            <div className="flex flex-col gap-1 max-h-[280px] overflow-y-auto pr-1">
              {suggestions.map((p) => (
                <div
                  key={p.id}
                  onClick={() => handleSelectSuggestion(p)}
                  className="p-2.5 hover:bg-gray-50 rounded-xl cursor-pointer flex items-center justify-between gap-3 font-semibold group transition-colors duration-200"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-lg bg-gray-50 border border-gray-100 flex items-center justify-center p-1.5 flex-shrink-0">
                      <img src={p.images[0]} className="max-h-full max-w-full object-contain" />
                    </div>
                    <div className="min-w-0">
                      <span className="text-xs font-bold text-gray-900 group-hover:text-[#2563EB] transition-colors line-clamp-1">
                        {p.name}
                      </span>
                      <span className="text-[10px] text-gray-400 font-semibold block mt-0.5">
                        {p.brandName} • {p.categoryName}
                      </span>
                    </div>
                  </div>
                  <span className="font-sans text-xs text-[#2563EB] bg-[#2563EB]/5 font-extrabold px-2.5 py-1 rounded-lg">
                    ${(p.discountPrice || p.price).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
