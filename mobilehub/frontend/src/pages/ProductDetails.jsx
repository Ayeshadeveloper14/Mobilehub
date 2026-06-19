import React, { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { motion } from "framer-motion";
import { 
  Star, Heart, Scale, ShoppingCart, ShieldCheck, 
  Shield, HelpCircle, Truck, ArrowLeft, Sparkles
} from "lucide-react";
import { cartActions, wishlistActions, compareActions } from "../redux/slices";
import { ProductCard } from "../components/ProductCard";
import { ProductSearch } from "../components/ProductSearch";
import axios from "axios";

export default function ProductDetails({ productId, onNavigate, triggerToast }) {
  const dispatch = useDispatch();
  const wishlistItems = useSelector((state) => state.wishlist.items);
  const compareProducts = useSelector((state) => state.compare.products);

  const [product, setProduct] = useState(null);
  const [reviewsList, setReviewsList] = useState([]);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // User Choice States
  const [selectedColor, setSelectedColor] = useState("");
  const [selectedStorage, setSelectedStorage] = useState("");
  const [buyQuantity, setBuyQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState("specs");

  // User Review Submission
  const { user } = useSelector((state) => state.auth);
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  // Selected Image for Gallery
  const [selectedImage, setSelectedImage] = useState("");

  useEffect(() => {
    if (!productId) return;
    setLoading(true);

    // Fetch product details
    axios.get(`/api/products/${productId}`)
      .then((res) => {
        const data = res.data;
        if (!data) throw new Error("Unavailable mapping");
        setProduct(data);
        setSelectedColor(data.specs?.colors?.[0] || "Default Color");
        setSelectedStorage(data.specs?.storageOptions?.[0] || "256GB");
        setSelectedImage(data.images?.[0] || "");

        // Record on Recently Viewed list
        const historyJSON = localStorage.getItem("mh_history");
        let recents = [];
        if (historyJSON) {
          try {
            recents = JSON.parse(historyJSON);
          } catch(e) {}
        }
        recents = [data, ...recents.filter(item => item?.id !== data.id)].slice(0, 5);
        localStorage.setItem("mh_history", JSON.stringify(recents));

        // Fetch related products
        axios.get(`/api/products?categoryId=${data.categoryId}`)
          .then((r) => {
            const list = r.data;
            if (Array.isArray(list)) {
              setRelatedProducts(list.filter(p => p.id !== data.id).slice(0, 4));
            }
          })
          .catch(e => console.error(e));

        return axios.get(`/api/reviews/${productId}`);
      })
      .then((res) => {
        const revs = res?.data || [];
        if (Array.isArray(revs)) setReviewsList(revs);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, [productId]);

  const handleAddToCart = () => {
    if (!product) return;
    dispatch(cartActions.addToCart({
      product,
      quantity: buyQuantity,
      selectedColor,
      selectedStorage
    }));
    triggerToast(`Added ${buyQuantity}x ${product.name} (${selectedColor}, ${selectedStorage}) to cart!`, "success");
  };

  const handleToggleWishlist = () => {
    if (!product) return;
    dispatch(wishlistActions.toggleWishlist(product));
    const isWished = wishlistItems.some(item => item.id === product.id);
    triggerToast(
      isWished ? `Removed ${product.name} from wishlist` : `Saved ${product.name} in wishlist!`,
      isWished ? "info" : "success"
    );
  };

  const handleToggleCompare = () => {
    if (!product) return;
    const isCompared = compareProducts.some(p => p.id === product.id);
    if (isCompared) {
      dispatch(compareActions.removeFromCompare(product.id));
      triggerToast(`Removed ${product.name} from comparison list`, "info");
    } else {
      if (compareProducts.length >= 3) {
        triggerToast("Maximum 3 devices compared side-by-side", "error");
        return;
      }
      dispatch(compareActions.addToCompare(product));
      triggerToast(`${product.name} added for comparison!`, "success");
    }
  };

  const handleRecAddToCart = (p, event) => {
    event.stopPropagation();
    const color = p.specs?.colors?.[0] || "Default Color";
    const storage = p.specs?.storageOptions?.[0] || "256GB";
    dispatch(cartActions.addToCart({
      product: p,
      quantity: 1,
      selectedColor: color,
      selectedStorage: storage
    }));
    triggerToast(`${p.name} added to cart!`, "success");
  };

  const handleRecToggleWishlist = (p, event) => {
    event.stopPropagation();
    dispatch(wishlistActions.toggleWishlist(p));
    const isWished = wishlistItems.some(item => item.id === p.id);
    triggerToast(
      isWished ? `${p.name} removed from wishlist` : `${p.name} saved to wishlist!`,
      isWished ? "info" : "success"
    );
  };

  const handleRecToggleCompare = (p, event) => {
    event.stopPropagation();
    const isCompared = compareProducts.some(item => item.id === p.id);
    if (isCompared) {
      dispatch(compareActions.removeFromCompare(p.id));
      triggerToast(`Removed ${p.name} from comparison`, "info");
    } else {
      if (compareProducts.length >= 3) {
        triggerToast("Maximum 3 devices compared side-by-side", "error");
        return;
      }
      dispatch(compareActions.addToCompare(p));
      triggerToast(`${p.name} added for comparison!`, "success");
    }
  };

  const handleReviewSubmit = (e) => {
    e.preventDefault();
    if (!user) {
      triggerToast("Please sign in to submit evaluations", "error");
      onNavigate("login");
      return;
    }
    if (!newComment.trim()) {
      triggerToast("Please enter comment text", "error");
      return;
    }

    setSubmittingReview(true);
    axios.post("/api/reviews", {
      productId,
      rating: newRating,
      comment: newComment
    }, {
      headers: { 
        "Authorization": `Bearer ${localStorage.getItem("mh_token")}`
      }
    })
      .then((res) => {
        const loggedReview = res.data;
        setReviewsList([loggedReview, ...reviewsList]);
        setNewComment("");
        setNewRating(5);
        triggerToast("Thank you for submission. Evaluation published successfully!", "success");
        setSubmittingReview(false);
      })
      .catch((err) => {
        console.error(err);
        triggerToast(err.response?.data?.error || "Failed to submit review", "error");
        setSubmittingReview(false);
      });
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-6 lg:px-10 py-16 text-center">
        <div className="w-12 h-12 rounded-full border-4 border-[#3B82F6] border-t-transparent animate-spin mx-auto mb-4" />
        <p className="text-xs font-mono font-bold uppercase text-[#0F172A]/40">Calibrating telemetry data...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-6 lg:px-10 py-16 text-center flex flex-col items-center justify-center min-h-[50vh]">
        <div className="w-16 h-16 rounded-full bg-[#0F172A]/5 flex items-center justify-center text-rose-500 mb-4">
          <HelpCircle className="w-8 h-8" />
        </div>
        <h3 className="text-lg font-black text-[#0F172A] font-heading">Handset Missing</h3>
        <p className="text-xs text-[#0F172A]/50 mt-1 max-w-xs font-bold leading-relaxed">
          The requested hardware node reference might be in checkout transit or does not exist.
        </p>
        <button 
          onClick={() => onNavigate("shop")}
          className="mt-6 bg-[#0F172A] hover:bg-[#3B82F6] text-white px-6 py-3 rounded-full text-xs font-bold font-heading tracking-widest uppercase"
        >
          Check Active Catalog
        </button>
      </div>
    );
  }

  const isWished = wishlistItems.some(i => i.id === product.id);
  const isCompared = compareProducts.some(i => i.id === product.id);

  return (
    <div className="max-w-7xl mx-auto px-6 lg:px-10 py-10 py-16 bg-[#F8FAFC]">
      
      {/* Search overlay inside product listing details page */}
      <div className="mb-10 max-w-xl text-left">
        <ProductSearch 
          onSearch={(val) => onNavigate("shop", { search: val })} 
          onNavigate={onNavigate} 
          placeholder="Quick search other flagships..."
        />
      </div>

      <button 
        onClick={() => onNavigate("shop")}
        className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#0F172A]/60 hover:text-[#0F172A] transition-colors mb-8 font-heading self-start"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Return to Catalog</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start mb-20 text-left">
        
        {/* Gallery */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          <div className="relative bg-white border border-[#0F172A]/5 p-8 rounded-[2rem] shadow-sm flex items-center justify-center h-[360px] sm:h-[460px] overflow-hidden group">
            <div className="absolute top-4 left-4 inline-flex items-center gap-1.5 bg-[#F8FAFC] border border-[#0F172A]/5 px-3 py-1.5 rounded-full text-[9px] font-mono font-bold text-[#3B82F6] uppercase tracking-wider">
              <Sparkles className="w-3 h-3 text-[#3B82F6] animate-pulse" />
              <span>Certified Seal Original</span>
            </div>

            <img 
              src={selectedImage} 
              alt={product.name} 
              className="max-h-full max-w-full object-contain filter drop-shadow-xl group-hover:scale-[1.03] transition-transform duration-500" 
            />
          </div>

          {product.images?.length > 1 && (
            <div className="flex gap-3 justify-start">
              {product.images.map((imgUrl, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImage(imgUrl)}
                  className={`w-20 h-20 bg-white border rounded-2xl p-2.5 flex items-center justify-center overflow-hidden transition-all duration-200 ${
                    selectedImage === imgUrl 
                      ? "border-[#3B82F6] ring-2 ring-[#3B82F6]/10" 
                      : "border-[#0F172A]/5 hover:border-[#0F172A]/20"
                  }`}
                >
                  <img src={imgUrl} className="max-h-full object-contain" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Configurations selector */}
        <div className="lg:col-span-5 flex flex-col gap-8">
          
          <div className="flex flex-col gap-2.5">
            <span className="text-[10px] font-mono font-bold uppercase tracking-[0.25em] text-[#3B82F6]">
              {product.brandName} • {product.specs?.processor}
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] tracking-tight font-heading leading-tight">
              {product.name}
            </h1>

            <div className="flex items-center gap-2 mt-1">
              <div className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <Star 
                    key={i} 
                    className={`w-3.5 h-3.5 ${
                      i < Math.floor(product.rating) ? "text-amber-400 fill-current" : "text-slate-200"
                    }`}
                  />
                ))}
              </div>
              <span className="text-xs text-[#0F172A] font-bold mt-0.5">{product.rating}</span>
              <span className="text-[9px] font-mono text-[#0F172A]/40 font-bold uppercase tracking-wider">({product.reviewsCount || 0} verified reviews)</span>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-[#0F172A]/60 leading-relaxed font-semibold">
            {product.description}
          </p>

          <div className="bg-white border border-[#0F172A]/5 p-6 rounded-2xl flex flex-col gap-5 text-xs">
            
            <div className="flex flex-col gap-2">
              <span className="text-[10px] font-mono font-bold uppercase text-[#0F172A]/40 tracking-wider">Choose Factory Color Tint</span>
              <div className="flex flex-wrap gap-2">
                {product.specs?.colors?.map(col => (
                  <button
                    key={col}
                    onClick={() => setSelectedColor(col)}
                    className={`px-4 py-2.5 rounded-xl border font-bold transition-all ${
                      selectedColor === col 
                        ? "bg-[#0F172A] text-white border-transparent" 
                        : "bg-[#F8FAFC] border-[#0F172A]/10 text-[#0F172A]/70 hover:border-[#0F172A]/25"
                    }`}
                  >
                    {col}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <span className="text-[10px] font-mono font-bold uppercase text-[#0F172A]/40 tracking-wider">Storage Capacity Configuration</span>
              <div className="grid grid-cols-2 gap-2 font-mono text-center">
                {product.specs?.storageOptions?.map(st => (
                  <button
                    key={st}
                    onClick={() => setSelectedStorage(st)}
                    className={`p-3 rounded-xl border font-black text-xs transition-transform tracking-tight ${
                      selectedStorage === st 
                        ? "bg-[#3B82F6]/10 text-[#3B82F6] border-[#3B82F6]" 
                        : "bg-[#F8FAFC] border-[#0F172A]/10 text-[#0F172A]/70 hover:border-[#0F172A]/25"
                    }`}
                  >
                    ✦ {st} (Sealed)
                  </button>
                ))}
              </div>
            </div>

            <div className="flex justify-between items-center border-t border-[#0F172A]/5 pt-4">
              <span className="text-[10px] font-mono font-bold uppercase text-[#0F172A]/40">Dispatch Quantity</span>
              <div className="flex items-center gap-1 font-mono">
                <button 
                  onClick={() => setBuyQuantity(Math.max(1, buyQuantity - 1))}
                  className="w-8 h-8 rounded-lg bg-[#F8FAFC] border border-[#0F172A]/5 flex items-center justify-center text-xs font-black"
                >
                  -
                </button>
                <span className="w-10 text-center font-bold text-xs">{buyQuantity}</span>
                <button 
                  onClick={() => setBuyQuantity(Math.min(5, buyQuantity + 1))}
                  className="w-8 h-8 rounded-lg bg-[#F8FAFC] border border-[#0F172A]/5 flex items-center justify-center text-xs font-black"
                >
                  +
                </button>
              </div>
            </div>

          </div>

          <div className="bg-[#0F172A] text-white p-6 sm:p-8 rounded-[2rem] flex flex-col gap-4 text-xs font-semibold relative">
            <div className="flex items-baseline justify-between">
              <div>
                <span className="text-[9px] font-mono text-white/40 uppercase tracking-widest block font-bold">Total Acquirable Value</span>
                <span className="text-2xl sm:text-3xl font-mono font-black text-white mt-1.5 block">
                  ${((product.discountPrice || product.price) * buyQuantity)}
                </span>
                {product.discountPrice && (
                  <span className="text-[11px] line-through text-white/30 font-semibold">${product.price * buyQuantity} (Retail)</span>
                )}
              </div>

              <div className="text-right">
                <span className="text-[9px] text-[#10B981] font-mono font-semibold uppercase bg-[#10B981]/15 px-3 py-1.5 rounded-full">
                  Logged In Store
                </span>
              </div>
            </div>

            <div className="grid grid-cols-5 gap-2 mt-2">
              
              <button
                onClick={handleAddToCart}
                className="col-span-3 bg-white hover:bg-[#3B82F6] hover:text-white text-[#0F172A] font-extrabold text-[11px] uppercase tracking-wider py-4 rounded-full transition-all flex items-center justify-center gap-2 font-heading shadow-md"
              >
                <ShoppingCart className="w-4 h-4" />
                <span>Add to Cart</span>
              </button>

              <button
                onClick={handleToggleWishlist}
                className={`p-4 rounded-full flex items-center justify-center transition-colors border ${
                  isWished 
                    ? "bg-rose-50 border-rose-100 text-rose-500" 
                    : "bg-white/10 border-white/10 text-white/70 hover:bg-white/15"
                }`}
                title="Save product"
              >
                <Heart className="w-4.5 h-4.5 fill-current" />
              </button>

              <button
                onClick={handleToggleCompare}
                className={`p-4 rounded-full flex items-center justify-center transition-colors border ${
                  isCompared 
                    ? "bg-indigo-50 border-indigo-100 text-[#3B82F6]" 
                    : "bg-white/10 border-white/10 text-white/70 hover:bg-white/15"
                }`}
                title="Verify parameters matrix"
              >
                <Scale className="w-4.5 h-4.5" />
              </button>

            </div>

            <div className="flex justify-between text-[10px] font-mono text-white/50 border-t border-white/5 pt-4">
              <span className="flex items-center gap-1"><ShieldCheck className="w-3.5 h-3.5 text-[#10B981]" /> Sealed 2Y Warranty</span>
              <span className="flex items-center gap-1"><Truck className="w-3.5 h-3.5 text-[#3B82F6]" /> Tracked Logistics</span>
            </div>
          </div>

        </div>

      </div>

      {/* Tabs */}
      <section className="bg-white border border-[#0F172A]/5 p-6 sm:p-10 rounded-[2rem] shadow-sm mb-20 text-left">
        
        <div className="flex border-b border-[#0F172A]/5 pb-3 scroll-bar overflow-x-auto gap-2">
          {[
            { id: "specs", label: "Specifications Matrix" },
            { id: "reviews", label: `Owner Evaluations (${reviewsList.length})` },
            { id: "warranty", label: "Concierge Warranty Contract" }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`text-xs uppercase tracking-widest font-black py-2.5 px-4 rounded-lg transition-colors font-heading shrink-0 ${
                activeTab === tab.id 
                  ? "bg-[#3B82F6]/5 text-[#3B82F6] font-extrabold" 
                  : "text-[#0F172A]/40 hover:text-[#0F172A]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="mt-8">
          
          {activeTab === "specs" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-left">
              {[
                { name: "Device Model Engine", val: product.name },
                { name: "Main System Board (APU)", val: product.specs?.processor },
                { name: "Liquid Retinal Glass", val: product.specs?.screen },
                { name: "Extreme Optical CMOS (Camera)", val: product.specs?.camera },
                { name: "Reserve Circuitry (Battery)", val: product.specs?.battery },
                { name: "Working Bus Memory (RAM)", val: product.specs?.ram },
                { name: "Factory Sealed Enclosure", val: product.specs?.colors?.join(", ") },
                { name: "Available Storage Tiers", val: product.specs?.storageOptions?.join(" | ") },
                { name: "Dynamic Global SIM Protocols", val: "Unlocked eSIM & Unlocked Unibody hybrid SIM-II ports support global bandwidth nodes." }
              ].map((sp, idx) => (
                <div key={idx} className="flex flex-col sm:flex-row justify-between py-3.5 border-b border-[#0F172A]/3 flex-1">
                  <span className="font-mono text-[#0F172A]/40 text-[10px] uppercase font-bold">{sp.name}</span>
                  <span className="font-extrabold text-[#0F172A] sm:text-right mt-1 sm:mt-0 font-sans">{sp.val}</span>
                </div>
              ))}
            </div>
          )}

          {activeTab === "reviews" && (
            <div className="flex flex-col gap-8">
              
              {user ? (
                <form onSubmit={handleReviewSubmit} className="bg-[#F8FAFC] border border-[#0F172A]/15 p-6 rounded-2xl text-left max-w-2xl flex flex-col gap-4">
                  <h4 className="text-xs uppercase font-mono font-bold tracking-wider text-[#0F172A]">Write Evaluation Signature</h4>
                  
                  <div className="flex items-center gap-3">
                    <span className="text-[10px] font-mono text-[#0F172A]/40 font-semibold uppercase">Rating Stars</span>
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map(st => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => setNewRating(st)}
                          className="focus:outline-none"
                        >
                          <Star className={`w-4 h-4 ${st <= newRating ? "text-amber-400 fill-current" : "text-slate-200"}`} />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <span className="text-[10px] font-mono text-[#0F172A]/40 font-semibold uppercase">Review remarks</span>
                    <textarea
                      required
                      rows={3}
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      placeholder="Comment on camera precision, screen fluid rates, packaging structure..."
                      className="bg-white border border-[#0F172A]/10 text-xs p-3.5 rounded-xl w-full text-[#0F172A] focus:outline-none focus:border-[#3B82F6]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submittingReview}
                    className="bg-[#0F172A] hover:bg-[#3B82F6] text-white self-start px-6 py-3 rounded-full text-[10px] uppercase tracking-widest font-extrabold transition-all duration-300 disabled:opacity-30"
                  >
                    {submittingReview ? "Logging telemetry..." : "Publish Evaluation Signature"}
                  </button>
                </form>
              ) : (
                <div className="p-5 bg-amber-50 text-amber-900 rounded-xl border border-amber-200/50 flex items-center justify-between gap-4 max-w-2xl text-xs font-semibold">
                  <div className="flex items-center gap-2">
                    <HelpCircle className="w-4 h-4" />
                    <span>Want to review? Standard authentication signature is required first.</span>
                  </div>
                  <button 
                    onClick={() => onNavigate("login")}
                    className="bg-[#0F172A] text-white px-4 py-2 rounded-lg text-[10px] uppercase tracking-widest font-extrabold shrink-0"
                  >
                    Verify login
                  </button>
                </div>
              )}

              <div className="flex flex-col gap-4">
                {reviewsList.length === 0 ? (
                  <p className="text-xs text-[#0F172A]/40 font-mono italic">No owner custom evaluations logged for this hardware block yet.</p>
                ) : (
                  reviewsList.map((rev) => (
                    <div key={rev.id} className="border-b border-[#0F172A]/5 py-5 text-xs text-left max-w-3xl flex flex-col gap-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          <img 
                            src={rev.avatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=100"} 
                            className="w-7 h-7 rounded-full object-cover" 
                          />
                          <span className="font-extrabold text-[#0F172A] font-heading">{rev.userName}</span>
                          <span className="text-[8px] font-mono bg-emerald-50 text-emerald-600 border border-emerald-100 uppercase px-1.5 py-0.5 rounded-full font-bold">Verified sealed owner</span>
                        </div>
                        <span className="text-[10px] text-[#0F172A]/30 font-mono font-medium">{new Date(rev.createdAt).toLocaleDateString()}</span>
                      </div>

                      <div className="flex gap-0.5">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} className={`w-3 h-3 ${i < rev.rating ? "text-amber-400 fill-current" : "text-slate-200"}`} />
                        ))}
                      </div>

                      <p className="text-[#0F172A]/70 leading-relaxed font-semibold mt-1">
                        "{rev.comment}"
                      </p>
                    </div>
                  ))
                )}
              </div>

            </div>
          )}

          {activeTab === "warranty" && (
            <div className="text-xs text-left text-[#0F172A]/75 flex flex-col gap-4 leading-relaxed max-w-2xl font-semibold">
              <h4 className="text-sm font-black text-[#0F172A] font-heading uppercase tracking-tight">Certified 2-Year MobileHub Sealed Warranty Policy Clause</h4>
              <p>
                Each smartphone model shipped globally is calibrated directly inside protected environments to conform with exact manufacturing guidelines. MobileHub global guarantees include automatic enrollment in the direct 2-Year reserve policy.
              </p>
              <p>
                Under correct operations, if internal circuitry parameters fail, clients receive immediate replacement bundles or immediate factory diagnostic calibration at no extra cost. We sustain a circular diagnostic pipeline that honors swift client shipments and ensures zero network downtime.
              </p>
              <div className="p-4 bg-[#F8FAFC] rounded-2xl border border-[#0F172A]/5 text-[10px] font-mono flex items-center gap-3 text-[#3B82F6]">
                <Shield className="w-5 h-5 shrink-0" />
                <span>Standard Telemetry Registered and Locked under SHA-256 warranty voucher keys automatically.</span>
              </div>
            </div>
          )}

        </div>

      </section>

      {/* RELATED SMARTPHONES */}
      {relatedProducts.length > 0 && (
        <section id="related-smartphones-grid-carousel" className="text-left">
          <div className="border-b border-[#0F172A]/5 pb-4 mb-8">
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#0F172A] font-heading tracking-tight">
              Related Premium Handsets.
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedProducts.map((p) => {
              const isWished = wishlistItems.some(i => i.id === p.id);
              const isCompared = compareProducts.some(i => i.id === p.id);
              return (
                <ProductCard
                  key={p.id}
                  product={p}
                  isWished={isWished}
                  isCompared={isCompared}
                  onToggleWishlist={handleRecToggleWishlist}
                  onToggleCompare={handleRecToggleCompare}
                  onAddToCart={handleRecAddToCart}
                  onClick={() => onNavigate("product-details", { id: p.id })}
                />
              );
            })}
          </div>
        </section>
      )}

    </div>
  );
}
