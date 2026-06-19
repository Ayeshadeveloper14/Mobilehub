import React, { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { motion } from "framer-motion";
import { 
  TrendingUp, ShoppingBag, Users, Smartphone, PlusCircle, 
  X, ClipboardList
} from "lucide-react";
import axios from "axios";

export default function AdminDashboard({ onNavigate, triggerToast }) {
  const { user, isAuthenticated } = useSelector((state) => state.auth);

  // Administrative stats
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  // Forms meta
  const [showAddProductModal, setShowAddProductModal] = useState(false);
  const [brands, setBrands] = useState([]);
  const [categories, setCategories] = useState([]);

  // Add Product Field Inputs
  const [pName, setPName] = useState("");
  const [pDescription, setPDescription] = useState("");
  const [pBrandId, setPBrandId] = useState("");
  const [pCategoryId, setPCategoryId] = useState("");
  const [pPrice, setPPrice] = useState("");
  const [pDiscountPrice, setPDiscountPrice] = useState("");
  const [pStock, setPStock] = useState("20");
  const [pProcessor, setPProcessor] = useState("");
  const [pScreen, setPScreen] = useState("");
  const [pBattery, setPBattery] = useState("");
  const [pCamera, setPCamera] = useState("");
  const [pRam, setPRam] = useState("");
  
  const [submittingProduct, setSubmittingProduct] = useState(false);

  const fetchStatsAndMeta = () => {
    setLoading(true);
    axios.get("/api/admin/analytics", {
      headers: { "Authorization": `Bearer ${localStorage.getItem("mh_token")}` }
    })
      .then((res) => {
        const data = res.data;
        setStats(data);
        return Promise.all([
          axios.get("/api/brands").then(r => r.data),
          axios.get("/api/categories").then(r => r.data)
        ]);
      })
      .then(([brandsList, categoriesList]) => {
        if (Array.isArray(brandsList)) {
          setBrands(brandsList);
          if (brandsList.length > 0) setPBrandId(brandsList[0].id);
        }
        if (Array.isArray(categoriesList)) {
          setCategories(categoriesList);
          if (categoriesList.length > 0) setPCategoryId(categoriesList[0].id);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        triggerToast("Failed to fetch analytical stats registry", "error");
        setLoading(false);
      });
  };

  useEffect(() => {
    if (!isAuthenticated || user?.role !== "admin") {
      triggerToast("Access restricted to concierge administrative accounts", "error");
      onNavigate("home");
      return;
    }
    fetchStatsAndMeta();
  }, [isAuthenticated, user]);

  const handleCreateProductSubmit = (e) => {
    e.preventDefault();
    if (!pName || !pPrice || !pBrandId || !pCategoryId || !pProcessor) {
      triggerToast("Please complete vital specifications metrics", "error");
      return;
    }

    setSubmittingProduct(true);
    
    const matchedBrand = brands.find(b => b.id === pBrandId);
    const matchedCategory = categories.find(c => c.id === pCategoryId);

    const newProductPayload = {
      name: pName,
      description: pDescription || `${pName} Flagship smartphone device.`,
      brandId: pBrandId,
      brandName: matchedBrand ? matchedBrand.name : "Unregistered Brand",
      categoryId: pCategoryId,
      categoryName: matchedCategory ? matchedCategory.name : "Flagship tier",
      price: Number(pPrice),
      discountPrice: pDiscountPrice ? Number(pDiscountPrice) : undefined,
      images: [
        "https://images.unsplash.com/photo-1598327105666-5b89351aff97?q=80&w=600&auto=format&fit=crop"
      ],
      stock: Number(pStock),
      rating: 5,
      reviewsCount: 0,
      specs: {
        processor: pProcessor,
        screen: pScreen || "6.7 inch Dynamic AMOLED 120Hz",
        battery: pBattery || "5000mAh Ultra charge core",
        camera: pCamera || "108 Megapixel Optical matrix",
        ram: pRam || "12GB working LPDDR5",
        colors: ["Default Tint", "Titanium gray"],
        storageOptions: ["256GB", "512GB"]
      }
    };

    axios.post("/api/products", newProductPayload, {
      headers: {
        "Authorization": `Bearer ${localStorage.getItem("mh_token")}`
      }
    })
      .then(() => {
        triggerToast("Sealed device registered inside live store registry!", "success");
        setShowAddProductModal(false);
        setPName("");
        setPDescription("");
        setPPrice("");
        setPDiscountPrice("");
        setSubmittingProduct(false);
        fetchStatsAndMeta();
      })
      .catch(err => {
        console.error(err);
        triggerToast(err.response?.data?.error || "Failed to save product", "error");
        setSubmittingProduct(false);
      });
  };

  const handleUpdateOrderStatus = (orderId, currentStatus) => {
    const nextStatus = 
      currentStatus === "Pending" ? "Confirmed" :
      currentStatus === "Confirmed" ? "Processing" :
      currentStatus === "Processing" ? "In Transit" : "Delivered";
    
    axios.put(`/api/orders/${orderId}/status`, { status: nextStatus }, {
      headers: {
        "Authorization": `Bearer ${localStorage.getItem("mh_token")}`
      }
    })
      .then(() => {
        triggerToast(`Order status updated to: ${nextStatus}`, "success");
        fetchStatsAndMeta();
      })
      .catch(err => {
        console.error(err);
        triggerToast("Failed to transition order status", "error");
      });
  };

  if (loading || !stats) {
    return (
      <div className="max-w-7xl mx-auto px-6 lg:px-10 py-16 text-center">
        <div className="w-12 h-12 rounded-full border-4 border-[#3B82F6] border-t-transparent animate-spin mx-auto mb-4" />
        <p className="text-xs font-mono font-bold uppercase text-[#0F172A]/40 text-center">Gathering administrative analytic matrix...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-6 lg:px-10 py-10 py-16 bg-[#F8FAFC] min-h-screen text-left">
      
      {/* HEADER SECTION */}
      <div className="bg-[#0F172A] text-white p-8 sm:p-12 rounded-[2.5rem] mb-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative overflow-hidden">
        <div className="absolute inset-0 dotted-pattern opacity-[0.06] pointer-events-none" />
        <div className="relative z-10 max-w-xl text-left">
          <span className="text-[10px] font-mono font-bold text-[#06B6D4] uppercase tracking-[0.25em] block text-left">Command Center Terminals</span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white mt-1.5 tracking-tight font-heading leading-tight">
            Concierge Management Portal.
          </h1>
          <p className="text-xs text-white/50 mt-1 font-semibold leading-relaxed">
            Track real-time smartphone transits, adjust factory inventories, register hardware entries, and transition security statuses.
          </p>
        </div>

        <button
          onClick={() => setShowAddProductModal(true)}
          className="bg-white hover:bg-[#3B82F6] hover:text-white text-[#0F172A] font-extrabold text-xs uppercase tracking-widest px-6 py-4 rounded-full transition-all duration-300 flex items-center justify-center gap-2 font-heading shadow-lg self-start md:self-auto shrink-0"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Register Sealed Device</span>
        </button>
      </div>

      {/* ANALYTICS BENTO DETAILS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        {[
          { icon: <TrendingUp className="w-5 h-5 text-[#10B981]" />, title: "Gross cleared telemetry value", val: `$${stats.totalSales?.toFixed(2)}`, tag: "Direct transaction registry" },
          { icon: <ShoppingBag className="w-5 h-5 text-[#3B82F6]" />, title: "Dispatched order logs", val: stats.ordersCount, tag: "Insured priority shipments" },
          { icon: <Users className="w-5 h-5 text-indigo-500" />, title: "Verified digital accounts", val: stats.usersCount, tag: "Active certified lines" },
          { icon: <Smartphone className="w-5 h-5 text-[#06B6D4]" />, title: "In-store active stock units", val: stats.productsCount, tag: "Unlocked device catalog" }
        ].map((item, idx) => (
          <div 
            key={idx}
            className="bg-white border border-[#0F172A]/5 hover:border-[#3B82F6]/15 p-6 rounded-[24px] shadow-sm flex flex-col justify-between min-h-[140px]"
          >
            <div className="flex items-center justify-between border-b border-[#0F172A]/3 pb-3 mb-3">
              <span className="text-[10px] font-mono font-bold text-[#0F172A]/40 uppercase tracking-wider">{item.title}</span>
              <div className="w-9 h-9 rounded-full bg-[#F8FAFC] border border-[#0F172A]/5 flex items-center justify-center text-[#0F172A]">
                {item.icon}
              </div>
            </div>
            <div>
              <span className="text-xl sm:text-2xl font-mono font-black text-[#0F172A] block leading-tight">{item.val}</span>
              <span className="text-[9px] text-[#0F172A]/30 font-semibold font-mono uppercase tracking-wider block mt-1">✦ {item.tag}</span>
            </div>
          </div>
        ))}
      </div>

      {/* TWO COLUMN GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        
        {/* Left: Active Shipment Transits */}
        <div className="lg:col-span-8 bg-white border border-[#0F172A]/5 p-6 sm:p-8 rounded-[2rem] shadow-sm flex flex-col gap-6">
          <h3 className="text-sm font-extrabold text-[#0F172A] uppercase tracking-wider font-heading border-b pb-4 flex items-center gap-2">
            <ClipboardList className="w-5 h-5 text-[#3B82F6]" />
            <span>Active Shipment Transits</span>
          </h3>

          {stats.recentOrders?.length === 0 ? (
            <p className="text-xs text-[#0F172A]/40 font-mono italic py-8 text-center text-left">No active shipment transits currently logged.</p>
          ) : (
            <div className="overflow-x-auto text-left">
              <table className="w-full text-xs text-[#0F172A] leading-relaxed">
                <thead>
                  <tr className="border-b border-[#0F172A]/5 uppercase font-mono text-[9px] font-bold text-[#0F172A]/40 text-left">
                    <th className="py-3 px-1 text-left">Order Node Code</th>
                    <th className="py-3 px-2 text-left">Owner Surname</th>
                    <th className="py-3 px-2 text-left">Cleared Val</th>
                    <th className="py-3 px-2 text-left">Logistics State</th>
                    <th className="py-3 px-1 text-right">Operation</th>
                  </tr>
                </thead>
                <tbody className="font-semibold text-[#0F172A]/85 text-left">
                  {stats.recentOrders?.map((order) => (
                    <tr key={order.id} className="border-b border-[#0F172A]/3 hover:bg-[#F8FAFC]/55 transition-colors text-left">
                      <td className="py-4.5 px-1 font-mono text-[10px] select-all font-bold text-[#0F172A] text-left">{order.id}</td>
                      <td className="py-4.5 px-2 text-left">{order.userName || "Guest account"}</td>
                      <td className="py-4.5 px-2 font-mono font-bold text-slate-800 text-left">${order.total?.toFixed(2)}</td>
                      <td className="py-4.5 px-2 text-left">
                        <span className={`inline-flex items-center gap-1 text-[9px] font-mono font-bold uppercase px-2.5 py-1 rounded-full ${
                          order.status === "Delivered" 
                            ? "bg-emerald-50 text-emerald-600 border border-emerald-100" 
                            : order.status === "In Transit" || order.status === "Processing"
                            ? "bg-[#3B82F6]/10 text-[#3B82F6] border border-[#3B82F6]/20" 
                            : "bg-amber-50 text-amber-600 border border-amber-100"
                        }`}>
                          {order.status}
                        </span>
                      </td>
                      <td className="py-4.5 px-1 text-right">
                        {order.status !== "Delivered" && (
                          <button
                            onClick={() => handleUpdateOrderStatus(order.id, order.status)}
                            className="bg-[#0F172A] hover:bg-[#3B82F6] text-white py-1.5 px-3 rounded-lg text-[9px] font-bold font-mono uppercase tracking-tight"
                          >
                            Transition status
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Right column: Devices Catalog Quick View */}
        <div className="lg:col-span-4 bg-white border border-[#0F172A]/5 p-6 sm:p-8 rounded-[2rem] shadow-sm flex flex-col gap-6">
          <h3 className="text-sm font-extrabold text-[#0F172A] uppercase tracking-wider font-heading border-b pb-4 flex items-center gap-2">
            <Smartphone className="w-5 h-5 text-[#06B6D4]" />
            <span>Store Hardware list</span>
          </h3>

          <div className="flex flex-col gap-3.5 max-h-[460px] overflow-y-auto pr-1 text-left">
            {stats.catalogOverview?.map((p) => (
              <div 
                key={p.id} 
                className="flex items-center justify-between gap-3 p-3 rounded-xl border border-[#0F172A]/3 bg-[#F8FAFC]/55 text-xs text-left font-semibold"
              >
                <div className="text-left">
                  <h4 className="text-[#0F172A] font-extrabold line-clamp-1 text-left">{p.name}</h4>
                  <span className="text-[10px] text-[#0F172A]/40 font-mono tracking-tight font-bold text-left">{p.brandName} • Stock: {p.stock} units</span>
                </div>
                <span className="font-mono font-bold text-slate-800 text-[11px] bg-white border border-[#0F172A]/5 px-2 py-1 rounded-lg shadow-xs">${p.discountPrice || p.price}</span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* REGISTER SEALED HARDWARE MODAL OVERLAY */}
      {showAddProductModal && (
        <div className="fixed inset-0 z-50 bg-[#0F172A]/40 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white w-full max-w-2xl rounded-[2.5rem] p-6 sm:p-10 shadow-2xl relative max-h-[92vh] overflow-y-auto animate-premium-fade text-left">
            
            <div className="flex items-center justify-between border-b pb-4 mb-6">
              <div className="text-left">
                <span className="text-[9px] font-mono font-bold uppercase text-[#3B82F6] tracking-widest text-left">Entry Creation Protocol</span>
                <h3 className="text-lg font-black text-[#0F172A] font-heading font-medium text-left">REGISTER SEALED DEV NODE</h3>
              </div>
              <button 
                onClick={() => setShowAddProductModal(false)}
                className="p-1.5 hover:bg-[#F8FAFC] rounded-full text-[#0F172A]/40 hover:text-black"
                type="button"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleCreateProductSubmit} className="flex flex-col gap-4 text-xs font-semibold text-left">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <span className="block text-[#0F172A]/40 uppercase text-[9px] font-mono font-bold mb-1">Hardware Model Name</span>
                  <input 
                    type="text" required placeholder="e.g. Edge Core 12" value={pName} onChange={(e) => setPName(e.target.value)}
                    className="w-full bg-[#F8FAFC] border border-[#0F172A]/10 py-3 px-4 rounded-xl focus:outline-none text-xs"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <span className="block text-[#0F172A]/40 uppercase text-[9px] font-mono font-bold mb-1">Corporate Brand</span>
                    <select
                      value={pBrandId} onChange={(e) => setPBrandId(e.target.value)}
                      className="w-full bg-[#F8FAFC] border border-[#0F172A]/10 py-3 px-4 rounded-xl text-xs font-semibold focus:outline-none"
                    >
                      {brands.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <span className="block text-[#0F172A]/40 uppercase text-[9px] font-mono font-bold mb-1">Device Tier</span>
                    <select
                      value={pCategoryId} onChange={(e) => setPCategoryId(e.target.value)}
                      className="w-full bg-[#F8FAFC] border border-[#0F172A]/10 py-3 px-4 rounded-xl text-xs font-semibold focus:outline-none"
                    >
                      {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                </div>

                <div>
                  <span className="block text-[#0F172A]/40 uppercase text-[9px] font-mono font-bold mb-1">System Silicon (Processor)</span>
                  <input 
                    type="text" required placeholder="e.g. Snapdragon 8 Gen 5" value={pProcessor} onChange={(e) => setPProcessor(e.target.value)}
                    className="w-full bg-[#F8FAFC] border border-[#0F172A]/10 py-3 px-4 rounded-xl focus:outline-none text-xs"
                  />
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <span className="block text-[#0F172A]/40 uppercase text-[9px] font-mono font-bold mb-1">Price Retail</span>
                    <input 
                      type="number" required placeholder="1099" value={pPrice} onChange={(e) => setPPrice(e.target.value)}
                      className="w-full bg-[#F8FAFC] border border-[#0F172A]/10 py-3 px-4 rounded-xl focus:outline-none text-xs"
                    />
                  </div>
                  <div>
                    <span className="block text-[#0F172A]/40 uppercase text-[9px] font-mono font-bold mb-1">Promo Sale</span>
                    <input 
                      type="number" placeholder="949" value={pDiscountPrice} onChange={(e) => setPDiscountPrice(e.target.value)}
                      className="w-full bg-[#F8FAFC] border border-[#0F172A]/10 py-3 px-4 rounded-xl focus:outline-none text-xs"
                    />
                  </div>
                  <div>
                    <span className="block text-[#0F172A]/40 uppercase text-[9px] font-mono font-bold mb-1">Stock Count</span>
                    <input 
                      type="number" required value={pStock} onChange={(e) => setPStock(e.target.value)}
                      className="w-full bg-[#F8FAFC] border border-[#0F172A]/10 py-3 px-4 rounded-xl focus:outline-none text-xs"
                    />
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <span className="block text-[#0F172A]/40 uppercase text-[9px] font-mono font-bold mb-1">Device Remarks (Brief)</span>
                  <textarea 
                    rows={2} placeholder="Brief marketing specs summary or unique unibody features..." value={pDescription} onChange={(e) => setPDescription(e.target.value)}
                    className="w-full bg-[#F8FAFC] border border-[#0F172A]/10 p-3.5 rounded-xl text-xs"
                  />
                </div>
              </div>

              <div className="flex gap-2 justify-end border-t border-[#0F172A]/5 pt-6 mt-4">
                <button
                  type="submit"
                  disabled={submittingProduct}
                  className="bg-[#10B981] hover:bg-emerald-600 text-white px-7 py-3 rounded-full text-xs font-extrabold uppercase font-heading tracking-widest disabled:opacity-35"
                >
                  {submittingProduct ? "Registering node..." : "Register Sealed Device"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddProductModal(false)}
                  className="bg-[#F8FAFC] border hover:bg-white text-[#0F172A] px-7 py-3 rounded-full text-xs font-extrabold uppercase font-heading tracking-widest"
                >
                  Cancel Entry
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}
