import React, { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { 
  Smartphone, Search, ShoppingBag, Heart, User, Sparkles, 
  ChevronRight, Mail, Phone, MapPin, ShieldCheck, RotateCcw, 
  ChevronDown, LayoutDashboard, LogOut, CheckCircle2, Menu, X
} from "lucide-react";
import { authActions } from "../redux/slices";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";

export default function Layout({ children, activePath, onNavigate }) {
  const dispatch = useDispatch();
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const cartItemsResult = useSelector((state) => state.cart.items);
  const wishlistItemsResult = useSelector((state) => state.wishlist.items);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchVal, setSearchVal] = useState("");
  const [matchingSuggestions, setMatchingSuggestions] = useState([]);
  const [productsList, setProductsList] = useState([]);
  
  // Footer Newsletter State
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);

  // Redesigned states
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [categoriesList, setCategoriesList] = useState([]);
  const [brandsList, setBrandsList] = useState([]);

  useEffect(() => {
    axios.get("/api/products")
      .then(res => {
        if (Array.isArray(res.data)) setProductsList(res.data);
      })
      .catch(err => console.error(err));

    axios.get("/api/categories")
      .then(res => {
        if (Array.isArray(res.data)) setCategoriesList(res.data);
      })
      .catch(err => console.error(err));

    axios.get("/api/brands")
      .then(res => {
        if (Array.isArray(res.data)) setBrandsList(res.data);
      })
      .catch(err => console.error(err));
  }, [activePath]);

  useEffect(() => {
    if (searchVal.trim().length > 1) {
      const filtered = productsList.filter(p => 
        p.name.toLowerCase().includes(searchVal.toLowerCase()) || 
        p.brandName.toLowerCase().includes(searchVal.toLowerCase())
      ).slice(0, 5);
      setMatchingSuggestions(filtered);
    } else {
      setMatchingSuggestions([]);
    }
  }, [searchVal, productsList]);

  const handleLogout = () => {
    dispatch(authActions.logout());
    onNavigate("home");
  };

  const cartTotalQty = cartItemsResult.reduce((sum, item) => sum + item.quantity, 0);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (newsletterEmail) {
      setNewsletterSubscribed(true);
      setNewsletterEmail("");
      setTimeout(() => setNewsletterSubscribed(false), 5000);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#1F2937] font-sans antialiased">
      
      {/* 1. PREMIUM STATIC ANNOUNCEMENT BAR (Maximum 40px Height) */}
      <div className="h-10 bg-[#111827] text-[#FFFFFF] text-[10px] sm:text-[11px] font-semibold tracking-[0.16em] uppercase flex items-center justify-center px-4 shadow-sm z-50 select-none relative border-b border-[#111827]/10">
        <div className="max-w-7xl mx-auto flex items-center justify-center gap-2 relative z-10 w-full truncate">
          <Sparkles className="w-3.5 h-3.5 text-[#2563EB] animate-pulse flex-shrink-0" />
          <span className="text-center font-sans tracking-widest truncate">
            WORLDWIDE SECURED DELIVERY • COMPLIMENTARY 2Y WARRANTY • USE CODE: <span className="text-[#2563EB] font-bold">NEXTDECADE</span> FOR 15% OFF
          </span>
        </div>
      </div>

      {/* 2. STICKY MODERN NAVBAR (80px Height, Pure White, Soft Shadow) */}
      <header className="sticky top-0 z-40 bg-[#FFFFFF] border-b border-gray-100/80 shadow-[0_2px_15px_-3px_rgba(0,0,0,0.03),0_4px_6px_-2px_rgba(0,0,0,0.01)] transition-all duration-300">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 h-20 flex items-center justify-between relative">
          
          {/* A. LEFT SIDE: Custom Luxury Logo */}
          <div className="flex items-center">
            <button 
              onClick={() => onNavigate("home")} 
              className="flex items-center gap-3 text-left group focus:outline-none"
            >
              <div className="w-10 h-10 rounded-xl bg-[#111827] flex items-center justify-center text-white relative overflow-hidden transition-all duration-350 group-hover:bg-[#2563EB] group-hover:scale-[1.03]">
                <span className="font-mono text-xs font-bold tracking-widest">MH</span>
              </div>
              <div className="flex flex-col">
                <span className="text-base font-extrabold tracking-tight text-[#111827] block uppercase font-sans">
                  Mobile<span className="text-[#2563EB]">Hub</span>.
                </span>
                <span className="text-[8px] text-[#1F2937]/45 tracking-[0.25em] font-mono font-bold uppercase block -mt-1">
                  EST. 2026
                </span>
              </div>
            </button>
          </div>

          {/* B. CENTER SIDE: Strict Navigation Links */}
          <nav className="hidden lg:flex items-center gap-10">
            
            {/* 1. Home */}
            <button 
              onClick={() => onNavigate("home")}
              className={`text-[13px] font-semibold transition-colors relative py-1 focus:outline-none ${
                activePath === "home" 
                  ? "text-[#2563EB]" 
                  : "text-[#1F2937]/75 hover:text-[#111827]"
              }`}
            >
              <span>Home</span>
              {activePath === "home" && (
                <span className="absolute -bottom-1.5 left-0 w-full h-[2px] bg-[#2563EB] rounded-full" />
              )}
            </button>

            {/* 2. Shop */}
            <button 
              onClick={() => onNavigate("shop")}
              className={`text-[13px] font-semibold transition-colors relative py-1 focus:outline-none ${
                activePath === "shop" && !activeDropdown
                  ? "text-[#2563EB]" 
                  : "text-[#1F2937]/75 hover:text-[#111827]"
              }`}
            >
              <span>Shop</span>
              {activePath === "shop" && !activeDropdown && (
                <span className="absolute -bottom-1.5 left-0 w-full h-[2px] bg-[#2563EB] rounded-full" />
              )}
            </button>

            {/* 3. Categories Mega-Dropdown */}
            <div 
              className="relative py-1 group"
              onMouseEnter={() => setActiveDropdown("categories")}
              onMouseLeave={() => setActiveDropdown(null)}
            >
              <button 
                className={`text-[13px] font-semibold transition-colors flex items-center gap-1.5 focus:outline-none ${
                  activeDropdown === "categories" ? "text-[#2563EB]" : "text-[#1F2937]/75 hover:text-[#111827]"
                }`}
              >
                <span>Categories</span>
                <ChevronDown className={`w-3 h-3 transition-transform duration-300 ${activeDropdown === "categories" ? "rotate-180 text-[#2563EB]" : "text-[#1F2937]/40"}`} />
              </button>
              
              <AnimatePresence>
                {activeDropdown === "categories" && (
                  <motion.div 
                    initial={{ opacity: 0, y: 12, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 12, scale: 0.98 }}
                    transition={{ duration: 0.18, ease: "easeOut" }}
                    className="absolute top-[35px] left-1/2 -translate-x-1/2 w-[340px] bg-[#FFFFFF] border border-gray-100 rounded-2xl shadow-[0_12px_45px_-8px_rgba(17,24,39,0.08)] p-3 z-50 text-left grid grid-cols-1 gap-0.5"
                  >
                    <p className="text-[9px] text-[#1F2937]/40 font-mono font-bold tracking-widest uppercase px-2.5 pb-1.5 mb-1 border-b border-gray-100/50">Device Classifications</p>
                    {categoriesList.map(cat => (
                      <button
                        key={cat.id}
                        onClick={() => {
                          onNavigate("shop", { categoryId: cat.id });
                          setActiveDropdown(null);
                        }}
                        className="w-full flex items-start gap-3 p-2 rounded-xl hover:bg-[#2563EB]/5 group transition-all text-left focus:outline-none"
                      >
                        <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center text-gray-500 group-hover:bg-[#2563EB]/10 group-hover:text-[#2563EB] transition-colors flex-shrink-0">
                          <Smartphone className="w-4 h-4 stroke-[1.5]" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-bold text-[#111827] group-hover:text-[#2563EB] transition-colors">{cat.name}</p>
                          <p className="text-[10px] text-[#1F2937]/50 mt-0.5 truncate">{cat.description || "Premium smart devices catalog"}</p>
                        </div>
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* 4. Brands Mega-Dropdown */}
            <div 
              className="relative py-1 group"
              onMouseEnter={() => setActiveDropdown("brands")}
              onMouseLeave={() => setActiveDropdown(null)}
            >
              <button 
                className={`text-[13px] font-semibold transition-colors flex items-center gap-1.5 focus:outline-none ${
                  activeDropdown === "brands" ? "text-[#2563EB]" : "text-[#1F2937]/75 hover:text-[#111827]"
                }`}
              >
                <span>Brands</span>
                <ChevronDown className={`w-3 h-3 transition-transform duration-300 ${activeDropdown === "brands" ? "rotate-180 text-[#2563EB]" : "text-[#1F2937]/40"}`} />
              </button>

              <AnimatePresence>
                {activeDropdown === "brands" && (
                  <motion.div 
                    initial={{ opacity: 0, y: 12, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 12, scale: 0.98 }}
                    transition={{ duration: 0.18, ease: "easeOut" }}
                    className="absolute top-[35px] left-1/2 -translate-x-1/2 w-[345px] bg-[#FFFFFF] border border-gray-100 rounded-2xl shadow-[0_12px_45px_-8px_rgba(17,24,39,0.08)] p-3 z-50 text-left grid grid-cols-1 gap-0.5"
                  >
                    <p className="text-[9px] text-[#1F2937]/40 font-mono font-bold tracking-widest uppercase px-2.5 pb-1.5 mb-1 border-b border-gray-100/50">Curated Constructors</p>
                    {brandsList.map(brand => (
                      <button
                        key={brand.id}
                        onClick={() => {
                          onNavigate("shop", { brandId: brand.id });
                          setActiveDropdown(null);
                        }}
                        className="w-full flex items-start gap-3 p-2 rounded-xl hover:bg-[#2563EB]/5 group transition-all text-left focus:outline-none"
                      >
                        <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center text-gray-500 group-hover:bg-[#2563EB]/10 group-hover:text-[#2563EB] transition-colors flex-shrink-0">
                          <span className="font-mono text-[9px] font-bold tracking-tighter">{brand.name.slice(0, 3).toUpperCase()}</span>
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-bold text-[#111827] group-hover:text-[#2563EB] transition-colors">{brand.name}</p>
                          <p className="text-[10px] text-[#1F2937]/50 mt-0.5 truncate">{brand.description || "Flagship engineers"}</p>
                        </div>
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* 5. Contact */}
            <button 
              onClick={() => onNavigate("contact")}
              className={`text-[13px] font-semibold transition-colors relative py-1 focus:outline-none ${
                activePath === "contact" 
                  ? "text-[#2563EB]" 
                  : "text-[#1F2937]/75 hover:text-[#111827]"
              }`}
            >
              <span>Contact</span>
              {activePath === "contact" && (
                <span className="absolute -bottom-1.5 left-0 w-full h-[2px] bg-[#2563EB] rounded-full" />
              )}
            </button>

          </nav>

          {/* C. RIGHT SIDE: Action Icons */}
          <div className="flex items-center gap-2">

            {/* Wishlist Tracking Icon */}
            <button 
              onClick={() => onNavigate("dashboard", { tab: "wishlist" })}
              className="p-2.5 text-[#1F2937]/70 hover:text-[#2563EB] hover:bg-gray-50 rounded-full relative transition-all focus:outline-none"
              title="Wishlist"
            >
              <Heart className="w-[19px] h-[19px] stroke-[1.5]" />
              {wishlistItemsResult.length > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[#2563EB] rounded-full ring-2 ring-white animate-pulse" />
              )}
            </button>

            {/* Cart Bag Tracking Icon */}
            <button 
              onClick={() => onNavigate("cart")}
              className="p-2.5 text-[#1F2937]/70 hover:text-[#2563EB] hover:bg-gray-50 rounded-full relative transition-all focus:outline-none"
              title="Shopping Cart"
            >
              <ShoppingBag className="w-[19px] h-[19px] stroke-[1.5]" />
              {cartTotalQty > 0 && (
                <span className="absolute top-1 right-1 min-w-4.5 h-4.5 px-1 bg-[#111827] text-white font-mono font-bold text-[8.5px] rounded-full flex items-center justify-center border border-[#FFFFFF]">
                  {cartTotalQty}
                </span>
              )}
            </button>

            {/* User Identity Profile Dropdown */}
            <div className="border-l border-gray-100 pl-3 ml-1 flex items-center">
              {isAuthenticated && user ? (
                <div className="relative group">
                  <button 
                    onClick={() => onNavigate(user.role === "admin" ? "admin" : "dashboard")}
                    className="flex items-center gap-1.5 p-0.5 rounded-full hover:bg-gray-50 transition-all focus:outline-none"
                  >
                    <img 
                      src={user.avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop"} 
                      alt="avatar" 
                      className="w-8 h-8 rounded-full border border-gray-100 object-cover"
                    />
                    <ChevronDown className="w-3 h-3 text-gray-400 group-hover:text-gray-950 transition-colors" />
                  </button>
                  
                  {/* Luxury Profile Menu */}
                  <div className="absolute right-0 top-full mt-2 w-52 bg-white border border-gray-100 rounded-2xl shadow-[0_12px_45px_-8px_rgba(17,24,39,0.12)] p-2 opacity-0 scale-95 pointer-events-none group-hover:opacity-100 group-hover:scale-100 group-hover:pointer-events-auto transition-all duration-200 origin-top-right z-50 text-left">
                    <div className="px-3 py-2 border-b border-gray-50 mb-1.5">
                      <p className="text-xs font-bold text-gray-900 truncate">{user.name}</p>
                      <p className="text-[10px] text-gray-400 truncate mt-0.5">{user.email}</p>
                    </div>
                    <button 
                      onClick={() => onNavigate(user.role === "admin" ? "admin" : "dashboard")}
                      className="w-full flex items-center gap-2.5 p-2 hover:bg-[#2563EB]/5 hover:text-[#2563EB] text-gray-900 text-xs font-bold rounded-xl transition-all text-left focus:outline-none"
                    >
                      <LayoutDashboard className="w-4 h-4 text-gray-400 group-hover:text-[#2563EB]" />
                      <span>Command Center</span>
                    </button>
                    <button 
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 p-2 hover:bg-rose-50 text-rose-600 text-xs font-bold rounded-xl transition-all text-left focus:outline-none"
                    >
                      <LogOut className="w-4 h-4 text-rose-450" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              ) : (
                <button 
                  onClick={() => onNavigate("login")}
                  className="flex items-center gap-1.5 text-xs font-bold text-[#111827] hover:text-[#2563EB] px-4 py-2 border border-[#111827]/10 hover:border-[#2563EB] rounded-full transition-all duration-300 font-sans focus:outline-none"
                >
                  <User className="w-3.5 h-3.5 stroke-[1.5]" />
                  <span>Access</span>
                </button>
              )}
            </div>

            {/* Mobile Hamburger Button */}
            <button 
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2.5 text-[#1F2937]/70 hover:text-[#2563EB] hover:bg-[#F8FAFC] rounded-full focus:outline-none ml-1"
              title="Menu"
            >
              <Menu className="w-5 h-5 stroke-[1.5]" />
            </button>

          </div>

        </div>
      </header>

      {/* 3. MOBILE MENU CABINET DRAWER OVERLAY */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.4 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-[#111827] z-50 lg:hidden"
            />

            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 220 }}
              className="fixed right-0 top-0 bottom-0 w-full max-w-sm bg-[#FFFFFF] shadow-2xl z-50 flex flex-col p-6 text-left lg:hidden"
            >
              <div className="flex items-center justify-between pb-5 border-b border-gray-100">
                <span className="text-base font-extrabold text-[#111827] uppercase">Mobile<span className="text-[#2563EB]">Hub</span>.</span>
                <button 
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-2 text-gray-400 hover:text-gray-900 rounded-full hover:bg-gray-50 transition-colors focus:outline-none"
                >
                  <X className="w-5 h-5 stroke-[1.5]" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto py-5 flex flex-col gap-1">
                <p className="text-[10px] text-gray-400 font-mono font-bold uppercase tracking-widest mb-2 pl-2">Navigation Matrix</p>
                
                {[
                  { id: "home", label: "Home Base" },
                  { id: "shop", label: "Shop Store" },
                  { id: "contact", label: "Contact Us" }
                ].map(link => (
                  <button
                    key={link.id}
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onNavigate(link.id);
                    }}
                    className={`w-full text-sm font-bold p-3 rounded-xl text-left transition-all flex items-center justify-between focus:outline-none ${
                      activePath === link.id 
                        ? "bg-[#2563EB]/5 text-[#2563EB]" 
                        : "text-gray-900 hover:bg-gray-50"
                    }`}
                  >
                    <span>{link.label}</span>
                    <ChevronRight className="w-4 h-4 opacity-50 stroke-[1.5]" />
                  </button>
                ))}

                {/* Categories inside drawer */}
                <p className="text-[10px] text-gray-450 font-mono font-bold uppercase tracking-widest mt-6 mb-2 pl-2">Device Categories</p>
                <div className="grid grid-cols-1 gap-1 pl-2">
                  {categoriesList.map(cat => (
                    <button
                      key={cat.id}
                      onClick={() => {
                        setMobileMenuOpen(false);
                        onNavigate("shop", { categoryId: cat.id });
                      }}
                      className="w-full text-xs font-semibold text-gray-600 hover:text-[#2563EB] py-2.5 text-left rounded-lg hover:bg-gray-50 flex items-center gap-2 focus:outline-none"
                    >
                      <span className="w-1.5 h-1.5 bg-[#2563EB]/40 rounded-full" />
                      <span>{cat.name}</span>
                    </button>
                  ))}
                </div>

                {/* Brands inside drawer */}
                <p className="text-[10px] text-gray-450 font-mono font-bold uppercase tracking-widest mt-6 mb-2 pl-2">Device Brands</p>
                <div className="grid grid-cols-1 gap-1 pl-2">
                  {brandsList.map(b => (
                    <button
                      key={b.id}
                      onClick={() => {
                        setMobileMenuOpen(false);
                        onNavigate("shop", { brandId: b.id });
                      }}
                      className="w-full text-xs font-semibold text-gray-600 hover:text-[#2563EB] py-2.5 text-left rounded-lg hover:bg-gray-50 flex items-center gap-2 focus:outline-none"
                    >
                      <span className="w-1.5 h-1.5 bg-gray-300 rounded-full" />
                      <span>{b.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Drawer bottoms */}
              <div className="pt-6 border-t border-gray-100 flex flex-col gap-3">
                <button 
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onNavigate("dashboard", { tab: "wishlist" });
                  }}
                  className="flex items-center gap-3 text-xs font-bold text-gray-900 p-3 bg-gray-50 rounded-xl focus:outline-none"
                >
                  <Heart className="w-4.5 h-4.5 stroke-[1.5] text-[#2563EB]" />
                  <span>Saved Items ({wishlistItemsResult.length})</span>
                </button>
                <button 
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onNavigate("cart");
                  }}
                  className="flex items-center gap-3 text-xs font-bold text-gray-900 p-3 bg-gray-50 rounded-xl focus:outline-none"
                >
                  <ShoppingBag className="w-4.5 h-4.5 stroke-[1.5] text-[#2563EB]" />
                  <span>Your Shopping Cart ({cartTotalQty})</span>
                </button>

                {isAuthenticated && user ? (
                  <div className="flex items-center justify-between p-3 border border-gray-100 rounded-xl">
                    <div className="flex items-center gap-3">
                      <img src={user.avatar} className="w-9 h-9 rounded-full object-cover" />
                      <div className="min-w-0">
                        <p className="text-xs font-extrabold text-[#111827] truncate">{user.name}</p>
                        <p className="text-[10px] text-gray-400 font-medium truncate">{user.email}</p>
                      </div>
                    </div>
                    <button 
                      onClick={() => {
                        setMobileMenuOpen(false);
                        handleLogout();
                      }}
                      className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg transition-colors focus:outline-none"
                      title="Sign Out"
                    >
                      <LogOut className="w-4.5 h-4.5 stroke-[1.5]" />
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onNavigate("login");
                    }}
                    className="w-full bg-[#111827] hover:bg-[#2563EB] text-white py-3.5 rounded-full text-xs font-extrabold tracking-wider uppercase transition-all flex items-center justify-center gap-2 focus:outline-none"
                  >
                    <User className="w-4.5 h-4.5 stroke-[1.5]" />
                    <span>Identity Access</span>
                  </button>
                )}
              </div>

            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* MAIN VIEW-PORT STAGE */}
      <main className="flex-1">
        {children}
      </main>

      {/* PREMIUM HIGH-DENSITY FOOTER */}
      <footer className="bg-[#0F172A] text-white border-t border-slate-900 pt-20 pb-12 relative overflow-hidden dotted-pattern" style={{ backgroundBlendMode: 'overlay', opacity: 0.99 }}>
        <div className="max-w-7xl mx-auto px-6 lg:px-10">
          
          {/* Top Newsletter Strip */}
          <div id="newsletter-footer-box" className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-16 border-b border-white/5 mb-16 items-center">
            <div className="lg:col-span-5">
              <span className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.25em] text-[#06B6D4] font-mono block">Newsletter Dispatch</span>
              <h4 className="text-2xl sm:text-3xl font-extrabold text-white mt-1.5 tracking-tight font-heading leading-tight">
                Never miss critical premium drops.
              </h4>
              <p className="text-xs sm:text-sm mt-2 text-white/50 leading-relaxed font-normal">
                Receive specifications, release logs, pricing drops, and luxury warranty promotions straight to your terminal.
              </p>
            </div>
            <div className="lg:col-span-7 flex flex-col justify-center">
              <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-2.5 max-w-lg w-full">
                <input
                  type="email"
                  required
                  placeholder="Insert your luxury address email..."
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  className="bg-white/10 border border-white/15 px-5 py-4 rounded-full text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#06B6D4] focus:ring-1 focus:ring-[#06B6D4]/30 flex-1 min-w-0 font-medium"
                />
                <button
                  type="submit"
                  className="bg-white hover:bg-[#06B6D4] hover:text-white text-[#0F172A] px-7 py-4 rounded-full text-xs font-bold tracking-widest uppercase transition-all duration-300 flex items-center justify-center gap-2 active:scale-95"
                >
                  <Mail className="w-4 h-4" />
                  <span>Subscribe</span>
                </button>
              </form>
              {newsletterSubscribed && (
                <div className="flex items-center gap-2 mt-3 text-xs text-[#10B981] font-bold animate-premium-fade">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Your newsletter signature is logged successfully. Welcome to MobileHub Elite.</span>
                </div>
              )}
            </div>
          </div>

          {/* Links Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-10 pb-16 border-b border-white/5">
            
            {/* Column 1: Brand Info */}
            <div className="flex flex-col gap-5">
              <div className="flex items-center gap-3 text-left">
                <div className="w-9 h-9 rounded-full bg-white flex items-center justify-center text-[#0F172A] font-bold">
                  <Smartphone className="w-4.5 h-4.5" />
                </div>
                <span className="text-base font-extrabold tracking-tight text-white block uppercase font-heading">MobileHub</span>
              </div>
              <p className="text-xs text-white/50 leading-relaxed font-semibold">
                State-of-the-art mobile concierge serving premium unlocked flagships, architectural telemetry, and guaranteed warranties since 2026.
              </p>
              
              <div className="flex flex-col gap-3 text-xs font-bold mt-2 text-white/70">
                <div className="flex items-center gap-2.5">
                  <Phone className="w-3.5 h-3.5 text-[#3B82F6] flex-shrink-0" />
                  <span>+1 (800) MOBILE-HUB</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Mail className="w-3.5 h-3.5 text-[#06B6D4] flex-shrink-0" />
                  <span>sales@mobilehub.luxury</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <MapPin className="w-3.5 h-3.5 text-[#10B981] flex-shrink-0" />
                  <span>5th Av, Manhattan, NY</span>
                </div>
              </div>
            </div>

            {/* Column 2: Premium Lines */}
            <div>
              <h5 className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/30 font-mono mb-5">Premium Lines</h5>
              <ul className="flex flex-col gap-3 text-xs font-semibold text-white/60">
                <li><button onClick={() => onNavigate("shop", { brandId: "brand-apple" })} className="hover:text-[#3B82F6] transition-colors">Apple iPhone</button></li>
                <li><button onClick={() => onNavigate("shop", { brandId: "brand-samsung" })} className="hover:text-[#3B82F6] transition-colors">Samsung Galaxy</button></li>
                <li><button onClick={() => onNavigate("shop", { brandId: "brand-xiaomi" })} className="hover:text-[#3B82F6] transition-colors">Xiaomi Pro Leica</button></li>
                <li><button onClick={() => onNavigate("shop", { brandId: "brand-google" })} className="hover:text-[#3B82F6] transition-colors">Google Pixel AI</button></li>
                <li><button onClick={() => onNavigate("shop")} className="hover:text-[#3B82F6] transition-colors">All Flagships Catalogue</button></li>
              </ul>
            </div>

            {/* Column 3: Navigation */}
            <div>
              <h5 className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/30 font-mono mb-5">Navigation</h5>
              <ul className="flex flex-col gap-3 text-xs font-semibold text-white/60">
                <li><button onClick={() => onNavigate("shop")} className="hover:text-[#3B82F6] transition-colors">Browse Store</button></li>
                <li><button onClick={() => onNavigate("services")} className="hover:text-[#3B82F6] transition-colors">Concierge Repair</button></li>
                <li><button onClick={() => onNavigate("blog")} className="hover:text-[#3B82F6] transition-colors">Tech Journal</button></li>
                <li><button onClick={() => onNavigate("faq")} className="hover:text-[#3B82F6] transition-colors">Help Matrix</button></li>
                <li><button onClick={() => onNavigate("about")} className="hover:text-[#3B82F6] transition-colors">Heritage Story</button></li>
              </ul>
            </div>

            {/* Column 4: Assurances */}
            <div>
              <h5 className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/30 font-mono mb-5">Assurances</h5>
              <ul className="flex flex-col gap-3 text-xs font-semibold text-white/60">
                <li className="flex items-center gap-2"><ShieldCheck className="w-3.5 h-3.5 text-[#10B981]" /> <span>2Y Sealed Warranty</span></li>
                <li className="flex items-center gap-2"><RotateCcw className="w-3.5 h-3.5 text-[#3B82F6]" /> <span>30d Refund Window</span></li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-[#06B6D4]" /> <span>Secured Ledger</span></li>
                <li><button onClick={() => onNavigate("contact")} className="hover:text-[#3B82F6] transition-colors">Contact Support Concierge</button></li>
              </ul>
            </div>

            {/* Column 5: Checkout Pillars */}
            <div className="flex flex-col gap-4">
              <h5 className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/30 font-mono mb-5">Checkout Pillars</h5>
              <div className="grid grid-cols-2 gap-2 bg-white/5 p-4 rounded-2xl border border-white/5">
                <div className="bg-[#0F172A] p-2 rounded text-center text-[8px] font-mono font-bold text-white/50 tracking-tighter uppercase">Visa Lux</div>
                <div className="bg-[#0F172A] p-2 rounded text-center text-[8px] font-mono font-bold text-white/50 tracking-tighter uppercase">Master Safe</div>
                <div className="bg-[#0F172A] p-2 rounded text-center text-[8px] font-mono font-bold text-white/50 tracking-tighter uppercase">Apple Pay</div>
                <div className="bg-[#0F172A] p-2 rounded text-center text-[8px] font-mono font-bold text-white/50 tracking-tighter uppercase">Stripe Pro</div>
              </div>
              <p className="text-[10px] text-white/30 font-mono">Telemetry secured with AES-256 luxury standard protocols.</p>
            </div>
          </div>

          {/* Copyright */}
          <div className="flex flex-col md:flex-row items-center justify-between gap-6 pt-10 text-[11px] font-mono text-white/40 font-bold">
            <span>© 2026 MOBILEHUB GLOBAL INC.</span>
            <div className="flex items-center gap-5">
              <span className="hover:text-white cursor-pointer">Terms of Concierge</span>
              <span>•</span>
              <span className="hover:text-white cursor-pointer">Privacy Protocols</span>
              <span>•</span>
              <span className="hover:text-white cursor-pointer">Sitemap API</span>
            </div>
          </div>

        </div>
      </footer>

    </div>
  );
}
