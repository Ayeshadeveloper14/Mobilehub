import React, { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { motion } from "framer-motion";
import { 
  Sparkles, ArrowRight, Star, Heart, 
  ChevronDown, ChevronUp, Shield, Truck,
  CheckCircle2, Copy, Check, Info, HeartHandshake
} from "lucide-react";
import { cartActions, wishlistActions, compareActions } from "../redux/slices";
import { ProductCard } from "../components/ProductCard";
import axios from "axios";

export default function Home({ onNavigate, triggerToast }) {
  const dispatch = useDispatch();
  const wishlistItems = useSelector((state) => state.wishlist.items);
  const compareProducts = useSelector((state) => state.compare.products);

  const [products, setProducts] = useState([]);
  const [brands, setBrands] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // FAQ Expanded index state
  const [expandedFaq, setExpandedFaq] = useState(null);

  // Copy promo discount code trigger
  const [copiedCodeCode, setCopiedCodeCode] = useState(false);

  // Selected products for the Section 7 Inline Specs Compare Matrix
  const [compareSelectA, setCompareSelectA] = useState("");
  const [compareSelectB, setCompareSelectB] = useState("");

  useEffect(() => {
    setLoading(true);
    Promise.all([
      axios.get("/api/products").then(res => res.data),
      axios.get("/api/brands").then(res => res.data),
      axios.get("/api/categories").then(res => res.data)
    ])
      .then(([productsData, brandsData, categoriesData]) => {
        if (Array.isArray(productsData)) {
          setProducts(productsData);
          // Auto initialize comparing dropdown references with first two products
          if (productsData.length >= 2) {
            setCompareSelectA(productsData[0].id);
            setCompareSelectB(productsData[1].id);
          }
        }
        if (Array.isArray(brandsData)) setBrands(brandsData);
        if (Array.isArray(categoriesData)) setCategories(categoriesData);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  // Premium Custom 2026 Display Banner Data
  const mainFeatureDevice = {
    title: "Nothing Phone (2a) Special Edition",
    headline: "Form. Function. Pure Light.",
    desc: "Experience 2026's most coveted industrial luxury design. Built with translucent structural layers, customizable Glyph Interface matrices, and dynamic co-developed MediaTek Dimensity optimization.",
    price: "$599",
    tagline: "Limited Quantum Gray Series",
    img: "https://images.unsplash.com/photo-1598327105666-5b89351aff97?q=80&w=600&auto=format&fit=crop",
    productId: "prod-nothing-2a"
  };

  const handleAddToCart = (product, event) => {
    event.stopPropagation();
    const selectedColor = product.specs?.colors?.[0] || "Default Tint";
    const selectedStorage = product.specs?.storageOptions?.[0] || "256GB";
    
    dispatch(cartActions.addToCart({
      product,
      quantity: 1,
      selectedColor,
      selectedStorage
    }));
    triggerToast(`${product.name} added to your cart`, "success");
  };

  const handleToggleWishlist = (product, event) => {
    event.stopPropagation();
    dispatch(wishlistActions.toggleWishlist(product));
    const isWished = wishlistItems.some(item => item.id === product.id);
    triggerToast(
      isWished ? `${product.name} removed from wishlist` : `${product.name} logged in your wishlist!`,
      isWished ? "info" : "success"
    );
  };

  const handleToggleCompare = (product, event) => {
    event.stopPropagation();
    const isCompared = compareProducts.some(p => p.id === product.id);
    if (isCompared) {
      dispatch(compareActions.removeFromCompare(product.id));
      triggerToast(`${product.name} removed from comparison list`, "info");
    } else {
      if (compareProducts.length >= 3) {
        triggerToast("You can compare up to 3 models simultaneously", "error");
        return;
      }
      dispatch(compareActions.addToCompare(product));
      triggerToast(`${product.name} ready for specifications compare!`, "success");
    }
  };

  const copyPromoToClipboard = () => {
    navigator.clipboard.writeText("NEXTDECADE");
    setCopiedCodeCode(true);
    triggerToast("Promo code NEXTDECADE copied to clipboard!", "success");
    setTimeout(() => setCopiedCodeCode(false), 3000);
  };

  // Section 7 Lookup models
  const compProductA = products.find(p => p.id === compareSelectA);
  const compProductB = products.find(p => p.id === compareSelectB);

  // Modern Faqs lists
  const faqsData = [
    {
      q: "What assurances do your sealed concierge shipments carry?",
      a: "Every transaction is backed by our direct 2-Year Sealed Warranty. All hand-selected hardware shipments are vacuum sealed, fully tracked, insured, and delivered via priority express logistics."
    },
    {
      q: "Can I upgrade or trade in my current cellular device?",
      a: "Yes. Simply head to your local panel, fill out our dynamic diagnostic report, and ship your smartphone to receive exact trade-in appraisal credits towards any 2026 flagship catalog item."
    },
    {
      q: "Are all flagship devices unlocked and globally certified?",
      a: "Absolutely. Zero carrier bloatware or network restrictions. Every handset supports full worldwide eSIM/hybrid SIM protocols with unlocked performance guarantees."
    },
    {
      q: "How does the side-by-side comparison matrix assist me?",
      a: "It gives you direct architectural comparisons ranging from CMOS camera sensor dimension sizes, AMOLED peak nits heights, processing cores bandwidths, to real retail values."
    }
  ];

  // Visual brands catalogue mapping matching exact requirements for: Apple, Samsung, Xiaomi, Oppo, Vivo, Realme
  const userRequestedBrands = [
    { id: "brand-apple", name: "Apple", count: "24 flagships", tagline: "Silicon authority", bgHex: "#0F172A" },
    { id: "brand-samsung", name: "Samsung", count: "18 models", tagline: "OLED display pioneer", bgHex: "#3B82F6" },
    { id: "brand-xiaomi", name: "Xiaomi", count: "14 models", tagline: "Variable aperture CMOS", bgHex: "#06B6D4" },
    { id: "brand-oppo", name: "Oppo", count: "8 models", tagline: "Fluid mechanics & portrait", bgHex: "#10B981" },
    { id: "brand-vivo", name: "Vivo", count: "10 models", tagline: "Zeiss high fidelity optics", bgHex: "#6366F1" },
    { id: "brand-realme", name: "Realme", count: "9 models", tagline: "Extreme charge speed", bgHex: "#EC4899" }
  ];

  return (
    <div className="flex flex-col gap-24 md:gap-36 pb-24 bg-[#F8FAFC]">

      {/* SECTION 1: LARGE HERO SECTION */}
      <section className="relative overflow-hidden bg-white py-16 md:py-24 border-b border-[#0F172A]/5 luxury-grid">
        <div className="absolute inset-0 dotted-pattern opacity-[0.35] pointer-events-none" />
        <div className="absolute -top-40 -left-40 w-96 h-96 rounded-full bg-[#3B82F6]/5 blur-3xl pointer-events-none" />
        <div className="absolute bottom-10 right-10 w-[500px] h-[500px] rounded-full bg-[#06B6D4]/5 blur-3xl pointer-events-none" />
        
        <div className="max-w-7xl mx-auto px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center relative z-10 text-left">
          
          <div className="lg:col-span-7 flex flex-col items-start gap-6">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#0F172A]/5 border border-[#0F172A]/5 text-xs font-bold tracking-widest text-[#0F172A] uppercase font-mono">
              <Sparkles className="w-3.5 h-3.5 text-[#06B6D4] animate-pulse" />
              <span>2026 Premiere Collection</span>
            </div>
            
            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black text-[#0F172A] tracking-tight leading-[1.05] font-heading">
              {mainFeatureDevice.headline}
            </h1>
            
            <p className="text-base sm:text-lg text-[#0F172A]/70 leading-relaxed max-w-xl">
              {mainFeatureDevice.desc}
            </p>

            <div className="flex flex-wrap gap-2 mt-2">
              <span className="px-3.5 py-1.5 rounded-full bg-[#F8FAFC] border border-[#0F172A]/10 text-[10px] font-mono font-bold uppercase tracking-wider text-[#0F172A]">
                ✦ Glide AMOLED Display
              </span>
              <span className="px-3.5 py-1.5 rounded-full bg-[#F8FAFC] border border-[#0F172A]/10 text-[10px] font-mono font-bold uppercase tracking-wider text-[#3B82F6]">
                ✦ 5G Quantum Matrix
              </span>
              <span className="px-3.5 py-1.5 rounded-full bg-[#F8FAFC] border border-[#0F172A]/10 text-[10px] font-mono font-bold uppercase tracking-wider text-[#06B6D4]">
                ✦ Zero restriction cellular
              </span>
            </div>

            <div className="flex flex-col sm:flex-row gap-3.5 w-full sm:w-auto mt-6">
              <button
                onClick={() => onNavigate("shop")}
                className="group bg-[#0F172A] hover:bg-[#3B82F6] text-white font-extrabold text-xs uppercase tracking-widest px-8 py-4.5 rounded-full transition-all duration-300 flex items-center justify-center gap-2.5 shadow-lg shadow-[#0F172A]/20"
              >
                <span>Acquire Now ({mainFeatureDevice.price})</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform" />
              </button>
              
              <button
                onClick={() => onNavigate("shop", { search: "Nothing" })}
                className="bg-white hover:bg-[#F8FAFC] text-[#0F172A] font-bold text-xs uppercase tracking-widest px-8 py-4.5 rounded-full border border-[#0F172A]/10 transition-all duration-200"
              >
                Explore Glyphs Specifications
              </button>
            </div>
          </div>

          {/* Floating Showcase */}
          <div className="lg:col-span-5 relative flex justify-center items-center">
            <div className="absolute inset-0 bg-gradient-to-tr from-[#3B82F6]/5 to-[#06B6D4]/5 rounded-3xl blur-2xl pointer-events-none" />
            
            <div className="relative bg-white border border-[#0F172A]/5 p-8 rounded-[2.5rem] shadow-xl w-full max-w-[380px] group overflow-hidden">
              <div className="absolute top-4 left-4 bg-[#0F172A] text-white text-[9px] font-mono font-bold tracking-widest uppercase px-3 py-1 rounded-full">
                {mainFeatureDevice.tagline}
              </div>
              
              <div className="h-64 flex items-center justify-center my-6 img-zoom-container">
                <img 
                  src={mainFeatureDevice.img} 
                  alt={mainFeatureDevice.title} 
                  className="max-h-full object-contain filter drop-shadow-xl"
                />
              </div>

              <div className="text-center">
                <h4 className="text-xs font-mono font-bold text-[#0F172A]/40 uppercase tracking-widest">Featured Specimen</h4>
                <h3 className="text-md font-extrabold text-[#0F172A] mt-1 font-heading">{mainFeatureDevice.title}</h3>
                <div className="flex items-center justify-center gap-2 mt-2">
                  <span className="text-xs font-bold line-through text-[#0F172A]/30">$699</span>
                  <span className="text-sm font-black text-[#3B82F6] font-mono">{mainFeatureDevice.price}</span>
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* SECTION 2: FEATURED BRANDS */}
      <section className="max-w-7xl mx-auto px-6 lg:px-10" id="featured-brands-section">
        <div className="text-center mb-10 max-w-xl mx-auto">
          <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#3B82F6] font-mono">Curated Houses</span>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-[#0F172A] mt-1.5 tracking-tight font-heading">
            Elite Hardware Partners.
          </h2>
          <p className="text-xs sm:text-sm text-[#0F172A]/60 mt-2 leading-relaxed">
            Direct authenticated alliances with the world's standard-setting telecommunication research labs.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {userRequestedBrands.map((b) => (
            <button
              key={b.id}
              onClick={() => onNavigate("shop", { brandId: b.id })}
              className="bg-white border border-[#0F172A]/5 hover:border-[#3B82F6]/35 p-6 rounded-[20px] text-left group transition-all duration-300 relative flex flex-col justify-between shadow-sm min-h-[140px] focus:outline-none"
            >
              <div className="absolute top-4 right-4 text-[9px] font-mono font-bold text-[#0F172A]/30 bg-[#F8FAFC] py-0.5 px-2 rounded-full border border-[#0F172A]/5 group-hover:bg-[#3B82F6]/10 group-hover:text-[#3B82F6] transition-colors">
                {b.count}
              </div>

              <div className="w-10 h-10 rounded-full bg-[#F8FAFC] border border-[#0F172A]/5 flex items-center justify-center text-[#0F172A] mb-4 group-hover:bg-[#0F172A] group-hover:text-white transition-all">
                <span className="text-xs font-mono font-black">{b.name[0]}</span>
              </div>

              <div>
                <span className="text-sm font-extrabold text-[#0F172A] block group-hover:text-[#3B82F6] transition-colors font-heading mb-0.5">{b.name}</span>
                <span className="text-[10px] text-[#0F172A]/40 font-medium block truncate leading-tight">{b.tagline}</span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* SECTION 3: TRENDING SMARTPHONES */}
      <section className="max-w-7xl mx-auto px-6 lg:px-10" id="trending-products-section">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12">
          <div className="text-left">
            <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#06B6D4] font-mono">Dynamic Velocity</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] mt-1.5 tracking-tight font-heading">
              Trending Handsets.
            </h2>
          </div>
          <button 
            onClick={() => onNavigate("shop")}
            className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-widest text-[#3B82F6] hover:text-[#0F172A] transition-colors font-heading self-start sm:self-auto"
          >
            <span>Browse Complete Vault</span>
            <ArrowRight className="w-4 h-4 ml-1" />
          </button>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map(idx => (
              <div key={idx} className="bg-white border border-[#0F172A]/5 rounded-[24px] h-[360px] p-5 flex flex-col justify-between shimmer-bg" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.slice(0, 4).map((p) => {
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
          </div>
        )}
      </section>

      {/* SECTION 4: WHY CHOOSE US */}
      <section className="bg-white py-20 border-y border-[#0F172A]/5 luxury-grid relative" id="why-choose-us-section">
        <div className="max-w-7xl mx-auto px-6 lg:px-10">
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center justify-between mb-16">
            <div className="lg:col-span-6 text-left">
              <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#3B82F6] font-mono">Engineered Reliability</span>
              <h2 className="text-3xl sm:text-5xl font-extrabold text-[#0F172A] mt-1.5 tracking-tight font-heading leading-tight">
                Pristine Standards.
              </h2>
            </div>
            <div className="lg:col-span-6 text-left">
              <p className="text-xs sm:text-sm text-[#0F172A]/60 leading-relaxed font-semibold">
                We design premium mobile purchase channels with full-scale warranty certifications, express circular logistics, and total identity confidentiality.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: <Shield className="w-5 h-5 text-[#3B82F6]" />,
                title: "Cryptographic Protection",
                desc: "Enterprise checkouts protected by absolute SSL layers and full encryption protocols."
              },
              {
                icon: <Truck className="w-5 h-5 text-[#06B6D4]" />,
                title: "Sealed Logistics",
                desc: "Vacuum sealed flagship bundles dispatched via priority tracked air couriers."
              },
              {
                icon: <Sparkles className="w-5 h-5 text-[#10B981]" />,
                title: "2-Year True Guarantee",
                desc: "Straight replacement policy coverage on soft/hard circuitry complications."
              },
              {
                icon: <HeartHandshake className="w-5 h-5 text-indigo-500" />,
                title: "Circular Liquidation",
                desc: "Recycle aging smartphones for dynamic store credit vouchers on premium inventory."
              }
            ].map((card, idx) => (
              <div 
                key={idx}
                className="bg-[#F8FAFC] border border-[#0F172A]/5 p-8 rounded-[24px] text-left hover:bg-white hover:border-[#3B82F6]/20 transition-all duration-300"
              >
                <div className="w-11 h-11 rounded-full bg-white border border-[#0F172A]/5 flex items-center justify-center mb-6 shadow-sm">
                  {card.icon}
                </div>
                <h3 className="text-md font-extrabold text-[#0F172A] tracking-tight font-heading mb-2">{card.title}</h3>
                <p className="text-xs text-[#0F172A]/50 leading-relaxed font-semibold">{card.desc}</p>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* SECTION 5: BEST SELLING PRODUCTS */}
      <section className="max-w-7xl mx-auto px-6 lg:px-10" id="best-selling-products-layout">
        <div className="text-center mb-16">
          <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#10B981] font-mono">Maximum Demand</span>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-[#0F172A] mt-1.5 tracking-tight font-heading">
            Best Selling Smart Devices.
          </h2>
          <p className="text-xs sm:text-sm text-[#0F172A]/50 max-w-md mx-auto mt-2">
            The most sought-after products in cellular history, based on 2026 client dispatch registries.
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3].map(i => <div key={i} className="h-96 rounded-3xl shimmer-bg border border-[#0F172A]/5" />)}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {products.filter(p => p.topSelling).slice(0, 3).map((p) => {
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
          </div>
        )}
      </section>

      {/* SECTION 6: SPECIAL DEALS */}
      <section className="max-w-7xl mx-auto px-6 lg:px-10" id="special-promos-banner">
        <div className="bg-[#0F172A] text-white rounded-[32px] overflow-hidden p-8 sm:p-12 md:p-16 relative">
          <div className="absolute top-0 right-0 w-[450px] h-full bg-gradient-to-l from-[#3B82F6]/15 via-[#06B6D4]/5 to-transparent pointer-events-none" />
          <div className="absolute inset-0 dotted-pattern opacity-[0.06] pointer-events-none" />
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center text-left relative z-10">
            <div className="lg:col-span-8">
              <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#06B6D4] font-mono">Special Dispatch</span>
              <h2 className="text-2xl sm:text-5xl font-black text-white mt-2 tracking-tight leading-none font-heading">
                Take $150 Off Any Pro Device.
              </h2>
              <p className="text-xs sm:text-sm text-white/60 max-w-xl mt-4 leading-relaxed font-normal">
                Compliment your 2026 digital infrastructure. Copy standard store credentials below to redeem active liquidation discounts before midnight.
              </p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mt-8">
                <div className="bg-white/10 border border-white/10 px-5 py-3.5 rounded-2xl flex items-center justify-between gap-6 font-mono font-bold text-xs">
                  <span className="text-white/40 uppercase tracking-widest">PROMO VALUE CODE</span>
                  <span className="text-white select-all text-sm tracking-[0.1em]">NEXTDECADE</span>
                </div>
                
                <button
                  onClick={copyPromoToClipboard}
                  className="bg-white hover:bg-[#06B6D4] text-[#0F172A] hover:text-white font-extrabold text-xs tracking-widest uppercase px-6 py-4 rounded-2xl transition-all flex items-center justify-center gap-2"
                >
                  {copiedCodeCode ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                  <span>{copiedCodeCode ? "Copied" : "Copy Coupon Code"}</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-4 hidden lg:flex justify-end p-2 bg-white/5 rounded-3xl border border-white/5">
              <div className="p-6 text-center w-full">
                <span className="text-[9px] font-mono font-bold text-white/40 block tracking-widest uppercase">Redemption Countdown</span>
                <div className="grid grid-cols-3 gap-2 mt-4 text-white font-mono">
                  <div className="bg-white/5 p-3 rounded-xl border border-white/5">
                    <span className="text-lg font-black block">11</span>
                    <span className="text-[8px] text-white/30 block uppercase font-sans">Hrs</span>
                  </div>
                  <div className="bg-white/5 p-3 rounded-xl border border-white/5">
                    <span className="text-lg font-black block">42</span>
                    <span className="text-[8px] text-white/30 block uppercase font-sans">Mins</span>
                  </div>
                  <div className="bg-white/5 p-3 rounded-xl border border-white/5">
                    <span className="text-lg font-black block animate-pulse">09</span>
                    <span className="text-[8px] text-white/30 block uppercase font-sans">Secs</span>
                  </div>
                </div>
                <p className="text-[9px] text-white/40 font-semibold mt-4">Redeem code at checkout portal for guaranteed values.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 7: INTERACTIVE SPECS MATRIX */}
      <section className="bg-white py-20 border-y border-[#0F172A]/5" id="specifications-compare-interactive-stage">
        <div className="max-w-7xl mx-auto px-6 lg:px-10">
          
          <div className="text-center mb-12">
            <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#3B82F6] font-mono">Specs Laboratory</span>
            <h2 className="text-3xl sm:text-5xl font-extrabold text-[#0F172A] mt-1.5 tracking-tight font-heading">
              Interactive Specifications Matrix.
            </h2>
            <p className="text-xs sm:text-sm text-[#0F172A]/50 max-w-md mx-auto mt-2">
              Select two smartphone devices directly to isolate processing parameters, screen limits, camera hardware, and retail costs.
            </p>
          </div>

          <div className="bg-[#F8FAFC] border border-[#0F172A]/10 p-6 sm:p-10 rounded-[32px] shadow-sm">
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-b border-[#0F172A]/5 pb-6 mb-8 text-xs font-semibold">
              <div className="text-left flex flex-col gap-1.5">
                <label className="text-[10px] uppercase font-mono font-bold text-[#0F172A]/50">Primary Selected handset</label>
                <select
                  value={compareSelectA}
                  onChange={(e) => setCompareSelectA(e.target.value)}
                  className="bg-white border border-[#0F172A]/10 text-xs text-[#0F172A] rounded-xl px-4 py-3 font-semibold focus:outline-none focus:border-[#3B82F6] w-full"
                >
                  {products.map(p => (
                    <option key={p.id} value={p.id}>{p.brandName} - {p.name}</option>
                  ))}
                </select>
              </div>

              <div className="text-left flex flex-col gap-1.5">
                <label className="text-[10px] uppercase font-mono font-bold text-[#0F172A]/50">Secondary Selected handset</label>
                <select
                  value={compareSelectB}
                  onChange={(e) => setCompareSelectB(e.target.value)}
                  className="bg-white border border-[#0F172A]/10 text-xs text-[#0F172A] rounded-xl px-4 py-3 font-semibold focus:outline-none focus:border-[#3B82F6] w-full"
                >
                  {products.map(p => (
                    <option key={p.id} value={p.id}>{p.brandName} - {p.name}</option>
                  ))}
                </select>
              </div>
            </div>

            {compProductA && compProductB ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch text-xs">
                
                {/* Column 1: Specs headers */}
                <div className="hidden md:flex flex-col justify-between gap-2 text-[#0F172A]/40 font-mono font-bold uppercase text-[9px] py-4 text-left border-r border-[#0F172A]/5 pr-4">
                  <div className="h-6 flex items-center font-extrabold text-[#0F172A]/60">Physical spec attributes</div>
                  <div className="bg-[#0F172A]/2 p-3 rounded">Silicon Engine</div>
                  <div className="bg-[#0F172A]/2 p-3 rounded">Display panel</div>
                  <div className="bg-[#0F172A]/2 p-3 rounded">Optical system</div>
                  <div className="bg-[#0F172A]/2 p-3 rounded">Battery capacity</div>
                  <div className="bg-[#0F172A]/2 p-3 rounded">Memory space</div>
                  <div className="bg-[#0F172A]/2 p-3 rounded font-black text-black">Acquirement cost</div>
                </div>

                {/* Column 2: Product A specs */}
                <div className="bg-white border border-[#0F172A]/5 p-5 rounded-2xl text-left flex flex-col justify-between shadow-sm relative group">
                  <div>
                    <div className="h-32 flex items-center justify-center mb-4 p-2 bg-[#F8FAFC] rounded-2xl border border-[#0F172A]/3">
                      <img src={compProductA.images?.[0]} className="max-h-full object-contain" />
                    </div>
                    <span className="text-[9px] font-mono font-bold uppercase tracking-wider text-[#3B82F6]">{compProductA.brandName}</span>
                    <h4 className="text-sm font-extrabold text-[#0F172A] font-heading mt-0.5 line-clamp-1">{compProductA.name}</h4>
                    
                    <div className="flex flex-col gap-2 mt-4 text-[#0F172A]/70">
                      <div className="md:hidden text-[9px] uppercase font-mono font-bold text-[#0F172A]/30">Processor</div>
                      <div className="p-2.5 bg-[#F8FAFC] border border-[#0F172A]/5 rounded font-semibold text-[#0F172A]">
                        {compProductA.specs?.processor}
                      </div>

                      <div className="md:hidden text-[9px] uppercase font-mono font-bold text-[#0F172A]/30">Display</div>
                      <div className="p-2.5 bg-[#F8FAFC] border border-[#0F172A]/5 rounded font-semibold text-[#0F172A]">
                        {compProductA.specs?.screen}
                      </div>

                      <div className="md:hidden text-[9px] uppercase font-mono font-bold text-[#0F172A]/30">Camera</div>
                      <div className="p-2.5 bg-[#F8FAFC] border border-[#0F172A]/5 rounded font-semibold text-[#0F172A]">
                        {compProductA.specs?.camera}
                      </div>

                      <div className="md:hidden text-[9px] uppercase font-mono font-bold text-[#0F172A]/30">Battery</div>
                      <div className="p-2.5 bg-[#F8FAFC] border border-[#0F172A]/5 rounded font-semibold text-[#0F172A]">
                        {compProductA.specs?.battery}
                      </div>

                      <div className="md:hidden text-[9px] uppercase font-mono font-bold text-[#0F172A]/30">Memory</div>
                      <div className="p-2.5 bg-[#F8FAFC] border border-[#0F172A]/5 rounded font-semibold text-[#0F172A]">
                        {compProductA.specs?.ram} • {compProductA.specs?.storageOptions?.[0]}
                      </div>

                      <div className="md:hidden text-[9px] uppercase font-mono font-bold text-[#0F172A]/30">Price</div>
                      <div className="p-2.5 bg-[#F8FAFC] border border-[#10B981]/20 text-[#10B981] rounded font-bold font-mono">
                        ${compProductA.discountPrice || compProductA.price}
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => onNavigate("product-details", { id: compProductA.id })}
                    className="w-full mt-4 bg-[#0F172A] hover:bg-[#3B82F6] text-white py-2.5 rounded-xl text-[10px] tracking-widest uppercase font-extrabold transition-all"
                  >
                    Examine Device
                  </button>
                </div>

                {/* Column 3: Product B */}
                <div className="bg-white border border-[#0F172A]/5 p-5 rounded-2xl text-left flex flex-col justify-between shadow-sm relative group">
                  <div>
                    <div className="h-32 flex items-center justify-center mb-4 p-2 bg-[#F8FAFC] rounded-2xl border border-[#0F172A]/3">
                      <img src={compProductB.images?.[0]} className="max-h-full object-contain" />
                    </div>
                    <span className="text-[9px] font-mono font-bold uppercase tracking-wider text-[#06B6D4]">{compProductB.brandName}</span>
                    <h4 className="text-sm font-extrabold text-[#0F172A] font-heading mt-0.5 line-clamp-1">{compProductB.name}</h4>
                    
                    <div className="flex flex-col gap-2 mt-4 text-[#0F172A]/70">
                      <div className="md:hidden text-[9px] uppercase font-mono font-bold text-[#0F172A]/30">Processor</div>
                      <div className="p-2.5 bg-[#F8FAFC] border border-[#0F172A]/5 rounded font-semibold text-[#0F172A]">
                        {compProductB.specs?.processor}
                      </div>

                      <div className="md:hidden text-[9px] uppercase font-mono font-bold text-[#0F172A]/30">Display</div>
                      <div className="p-2.5 bg-[#F8FAFC] border border-[#0F172A]/5 rounded font-semibold text-[#0F172A]">
                        {compProductB.specs?.screen}
                      </div>

                      <div className="md:hidden text-[9px] uppercase font-mono font-bold text-[#0F172A]/30">Camera</div>
                      <div className="p-2.5 bg-[#F8FAFC] border border-[#0F172A]/5 rounded font-semibold text-[#0F172A]">
                        {compProductB.specs?.camera}
                      </div>

                      <div className="md:hidden text-[9px] uppercase font-mono font-bold text-[#0F172A]/30">Battery</div>
                      <div className="p-2.5 bg-[#F8FAFC] border border-[#0F172A]/5 rounded font-semibold text-[#0F172A]">
                        {compProductB.specs?.battery}
                      </div>

                      <div className="md:hidden text-[9px] uppercase font-mono font-bold text-[#0F172A]/30">Memory</div>
                      <div className="p-2.5 bg-[#F8FAFC] border border-[#0F172A]/5 rounded font-semibold text-[#0F172A]">
                        {compProductB.specs?.ram} • {compProductB.specs?.storageOptions?.[0]}
                      </div>

                      <div className="md:hidden text-[9px] uppercase font-mono font-bold text-[#0F172A]/30">Price</div>
                      <div className="p-2.5 bg-[#F8FAFC] border border-[#10B981]/20 text-[#10B981] rounded font-bold font-mono">
                        ${compProductB.discountPrice || compProductB.price}
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => onNavigate("product-details", { id: compProductB.id })}
                    className="w-full mt-4 bg-[#0F172A] hover:bg-[#3B82F6] text-white py-2.5 rounded-xl text-[10px] tracking-widest uppercase font-extrabold transition-all"
                  >
                    Examine Device
                  </button>
                </div>

              </div>
            ) : (
              <p className="text-xs text-[#0F172A]/40 font-mono italic">Specifications loading from store engine...</p>
            )}

          </div>

        </div>
      </section>

      {/* SECTION 8: CUSTOMER REVIEWS */}
      <section className="max-w-7xl mx-auto px-6 lg:px-10" id="customer-reviews-bento-grid">
        <div className="text-center mb-16">
          <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#3B82F6] font-mono">Verified Signatories</span>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-[#0F172A] mt-1.5 tracking-tight font-heading">
            Satisfied Owners.
          </h2>
          <p className="text-xs sm:text-sm text-[#0F172A]/50 max-w-md mx-auto mt-2">
            Read telemetry validation reports submitted by accredited clients on factory sealed hardware deliveries.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            {
              reviewer: "Alistair Sterling",
              rating: 5,
              title: "Exceptional sealing rules",
              quote: "The iPhone 15 Pro Max package arrived completely sealed under strict nitrogen protection layouts. Screen has zero micro abrasions, system functions like local clock telemetry was perfectly synced. Highly elite store standard.",
              avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=150&auto=format&fit=crop"
            },
            {
              reviewer: "Emilie Vanzetti",
              rating: 5,
              title: "Truly unlocked specs",
              quote: "Perfect 200 Megapixel capture. Dual eSIM worked on first load during test procedures without carrier prompt triggers. The 2 Year Replacement warranty contract gives serious mental leverage. Satisfied brand standard.",
              avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=150&auto=format&fit=crop"
            },
            {
              reviewer: "Dr. Marcus Chen",
              rating: 5,
              title: "Concierge calibration values",
              quote: "Remarkable service bounds. This interactive specifications compare simulator allowed my team to choose between multiple Qualcomm Snapdragons without leaving our local workstation. Unlocked Xiaomi is performing robustly.",
              avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=150&auto=format&fit=crop"
            }
          ].map((rev, idx) => (
            <div 
              key={idx}
              className="bg-white border border-[#0F172A]/5 hover:border-[#3B82F6]/25 p-8 rounded-[24px] text-left transition-all duration-300 shadow-sm flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-1.5 mb-4">
                  {[...Array(rev.rating)].map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 text-amber-400 fill-current" />
                  ))}
                </div>
                <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-[#0F172A]/30 mb-2">✦ Report: {rev.title}</h4>
                <p className="text-xs sm:text-sm text-[#0F172A]/70 leading-relaxed italic">
                  "{rev.quote}"
                </p>
              </div>

              <div className="flex items-center gap-3.5 mt-8 pt-4 border-t border-[#0F172A]/5">
                <img src={rev.avatar} alt={rev.reviewer} className="w-10 h-10 rounded-full object-cover border border-[#0F172A]/10" />
                <div className="text-left leading-tight">
                  <span className="text-xs font-extrabold text-[#0F172A] block font-heading">{rev.reviewer}</span>
                  <span className="text-[9px] font-mono font-bold text-[#10B981] uppercase tracking-widest block mt-0.5">Verified Sealed Owner</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 9: FAQ */}
      <section className="bg-[#F8FAFC] py-20 border-t border-[#0F172A]/5" id="corporate-faq-accordions">
        <div className="max-w-4xl mx-auto px-6 lg:px-10">
          
          <div className="text-center mb-12">
            <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#06B6D4] font-mono">Resolution Help Desk</span>
            <h2 className="text-3xl sm:text-5xl font-extrabold text-[#0F172A] mt-1.5 tracking-tight font-heading">
              Frequently Queried.
            </h2>
          </div>

          <div className="flex flex-col gap-3">
            {faqsData.map((faq, fIdx) => {
              const isExpanded = expandedFaq === fIdx;
              return (
                <div 
                  key={fIdx}
                  className="bg-white border border-[#0F172A]/5 overflow-hidden rounded-[20px] transition-all duration-300"
                >
                  <button
                    onClick={() => setExpandedFaq(isExpanded ? null : fIdx)}
                    className="w-full flex items-center justify-between p-6 hover:bg-[#F8FAFC] transition-colors leading-relaxed text-xs sm:text-sm font-extrabold text-[#0F172A] text-left focus:outline-none"
                  >
                    <span className="font-heading pr-4">{faq.q}</span>
                    {isExpanded ? (
                      <ChevronUp className="w-4 h-4 text-[#3B82F6] shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-[#0F172A]/40 shrink-0" />
                    )}
                  </button>

                  {isExpanded && (
                    <div className="p-6 pt-0 border-t border-[#0F172A]/3 text-xs leading-relaxed text-[#0F172A]/60 font-semibold text-left animate-premium-fade bg-[#F8FAFC]/50">
                      <p>{faq.a}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

        </div>
      </section>

      {/* SECTION 10: PREMIUM EXTRA WARRANTY NOTICE */}
      <section className="max-w-7xl mx-auto px-6 lg:px-10" id="extra-marketing-channel">
        <div className="bg-[#FFFFFF] border border-[#0F172A]/5 rounded-[32px] p-8 sm:p-12 relative overflow-hidden text-left shadow-sm">
          <div className="absolute top-0 right-0 w-32 h-32 bg-[#3B82F6]/5 rounded-bl-full pointer-events-none" />
          <div className="flex flex-col md:flex-row items-center justify-between gap-8 relative z-10">
            <div>
              <div className="inline-flex items-center gap-1.5 text-[9px] font-mono font-bold uppercase tracking-widest text-[#06B6D4] mb-3">
                <Info className="w-4 h-4" /> <span>Authentic Warranty Notice</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-[#0F172A] tracking-tight font-heading leading-tight">
                Accredited repairs and component replacements.
              </h3>
              <p className="text-xs text-[#0F172A]/50 max-w-xl mt-1 font-semibold leading-relaxed">
                Need calibration support for physical displays, micro lenses, or device silicon? Open a support ticket, or let our Concierge engineers handle diagnostic telemetry details immediately.
              </p>
            </div>
            
            <button
              onClick={() => onNavigate("contact")}
              className="bg-[#0F172A] hover:bg-[#3B82F6] text-white font-extrabold text-xs tracking-widest uppercase px-6 py-4 rounded-full transition-all duration-300 self-start md:self-auto shrink-0"
            >
              Consult Repairs Hub
            </button>
          </div>
        </div>
      </section>

    </div>
  );
}
