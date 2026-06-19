import React, { useState, useEffect } from "react";
import { Provider, useSelector, useDispatch } from "react-redux";
import { store } from "./redux/store";
import { compareActions } from "./redux/slices";
import Layout from "./layouts/Layout";
import Home from "./pages/Home";
import Shop from "./pages/Shop";
import ProductDetails from "./pages/ProductDetails";
import Cart from "./pages/Cart";
import Dashboard from "./pages/Dashboard";
import AdminDashboard from "./pages/AdminDashboard";
import Login from "./pages/Login";
import StaticPages from "./pages/StaticPages";
import { 
  X, Scale, Trash2
} from "lucide-react";
import axios from "axios";

function MainAppApplet() {
  const dispatch = useDispatch();
  
  // Custom SPA Stepper Router State
  // paths: 'home' | 'shop' | 'product-details' | 'cart' | 'dashboard' | 'admin' | 'login' | 'services' | 'blog' | 'faq' | 'about' | 'contact'
  const [currentPath, setCurrentPath] = useState("home");
  const [currentParams, setCurrentParams] = useState({});

  // Global Toast State
  const [toasts, setToasts] = useState([]);
  
  const triggerToast = (message, type = "success") => {
    const id = "toast-" + Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3800);
  };

  const [searchQuery, setSearchQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [searching, setSearching] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);

  // Global Compare overlay list
  const compareItems = useSelector((state) => state.compare.products);
  const [showCompareModal, setShowCompareModal] = useState(false);

  // Custom Navigation Controller
  const handleNavigate = (path, params = {}) => {
    setCurrentPath(path);
    setCurrentParams(params);
    window.scrollTo({ top: 0, behavior: "smooth" });
    setShowSuggestions(false);
    setSearchQuery("");
  };

  // Triggers live API search predictions when typing
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSuggestions([]);
      return;
    }

    setSearching(true);
    const delayDebounce = setTimeout(() => {
      axios.get(`/api/search-suggestions?q=${encodeURIComponent(searchQuery)}`)
        .then((res) => {
          const data = res.data;
          if (Array.isArray(data)) {
            setSuggestions(data);
          }
          setSearching(false);
        })
        .catch(err => {
          console.error(err);
          setSearching(false);
        });
    }, 400);

    return () => clearTimeout(delayDebounce);
  }, [searchQuery]);

  return (
    <div className="min-h-screen bg-[#020617] text-slate-100 flex flex-col font-sans selection:bg-[#3B82F6]/30 selection:text-white antialiased">
      
      {/* 1. DYNAMIC TOASTS PORTAL OVERLAY */}
      <div className="fixed top-6 right-6 z-[100] flex flex-col gap-2.5 max-w-sm w-full text-left" id="global-toasts-portal">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className="flex items-center gap-3 bg-slate-950 border border-slate-900 text-slate-200 py-3.5 px-4 rounded-2xl shadow-2xl animate-fade-in transition-all duration-300 transform"
          >
            <span
              className={`w-2.5 h-2.5 rounded-full flex-shrink-0 animate-pulse ${
                toast.type === "success"
                  ? "bg-emerald-500"
                  : toast.type === "error"
                  ? "bg-rose-500"
                  : "bg-[#3B82F6]"
              }`}
            />
            <span className="text-[11px] sm:text-xs font-semibold tracking-wide leading-tight">{toast.message}</span>
          </div>
        ))}
      </div>

      {/* 2. CORE LAYOUT WRAPPER WITHOUT GLOBAL SEARCH BAR */}
      <Layout onNavigate={handleNavigate} activePath={currentPath}>

        {/* 3. DYNAMIC PAGES RENDERING CORE ENGINE ROUTER */}
        <div className="flex-1 pb-16 bg-[#F8FAFC]">
          
          {currentPath === "home" && (
            <Home onNavigate={handleNavigate} triggerToast={triggerToast} />
          )}

          {currentPath === "shop" && (
            <Shop onNavigate={handleNavigate} triggerToast={triggerToast} initialParams={currentParams} />
          )}

          {currentPath === "product-details" && (
            <ProductDetails productId={currentParams.id} onNavigate={handleNavigate} triggerToast={triggerToast} />
          )}

          {currentPath === "cart" && (
            <Cart onNavigate={handleNavigate} triggerToast={triggerToast} />
          )}

          {currentPath === "dashboard" && (
            <Dashboard initialTab={currentParams.tab} onNavigate={handleNavigate} triggerToast={triggerToast} />
          )}

          {currentPath === "admin" && (
            <AdminDashboard onNavigate={handleNavigate} triggerToast={triggerToast} />
          )}

          {currentPath === "login" && (
            <Login onNavigate={handleNavigate} triggerToast={triggerToast} />
          )}

          {/* Core Static Pages Handling */}
          {["services", "blog", "faq", "about", "contact"].includes(currentPath) && (
            <StaticPages pageId={currentPath} onNavigate={handleNavigate} triggerToast={triggerToast} />
          )}

        </div>

        {/* 4. FLOATING COMPARATIVE DECK HUD OVERLAY */}
        {compareItems.length > 0 && (
          <div className="fixed bottom-6 left-6 z-45" id="comparison-floater">
            <button
              onClick={() => setShowCompareModal(true)}
              className="bg-[#3B82F6] hover:bg-[#2563EB] text-white font-black text-xs px-5 py-3.5 rounded-2xl flex items-center gap-2 shadow-xl border border-[#3B82F6] relative font-semibold"
            >
              <Scale className="w-4.5 h-4.5" />
              <span>Compare Handsets ({compareItems.length})</span>
              <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-rose-500 text-white rounded-full flex items-center justify-center text-[10px] font-bold">
                {compareItems.length}
              </span>
            </button>
          </div>
        )}

        {/* COMPARISON SPECIFICATIONS MODAL DIALOG OVERLAY */}
        {showCompareModal && compareItems.length > 0 && (
          <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-slate-900 border border-slate-800 max-w-4xl w-full rounded-2xl p-6 sm:p-8 shadow-2xl relative text-left">
              
              <button
                onClick={() => setShowCompareModal(false)}
                className="absolute top-4 right-4 p-1.5 rounded-xl bg-slate-950 hover:bg-slate-800 text-slate-500 hover:text-white"
                type="button"
              >
                <X className="w-5 h-5" />
              </button>

              <h3 className="text-sm font-black text-white uppercase tracking-wider mb-6 border-b border-slate-800 pb-3 flex items-center gap-2">
                <Scale className="w-5 h-5 text-indigo-400" /> Smartphone Specifications Compare Matrix
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch text-xs text-left">
                {compareItems.map(p => (
                  <div key={p.id} className="bg-slate-950 border border-slate-900 p-5 rounded-xl flex flex-col justify-between relative group text-left">
                    <button
                      onClick={() => dispatch(compareActions.removeFromCompare(p.id))}
                      className="absolute top-3 right-3 p-1 rounded-lg bg-slate-900 text-rose-500 hover:bg-slate-800"
                      title="Discard from comparing"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>

                    <div className="text-left">
                      <div className="h-28 flex items-center justify-center mb-4">
                        <img src={p.images?.[0]} className="max-h-full max-w-full object-contain" />
                      </div>
                      
                      <h4 className="font-bold text-sm text-white line-clamp-1 text-center mb-4">{p.name}</h4>
                      
                      {/* Specifications rows details */}
                      <div className="flex flex-col gap-2.5 font-semibold text-slate-400 text-left">
                        <div className="bg-slate-900/55 p-2.5 rounded text-left">
                          <span className="text-[10px] text-slate-550 block uppercase mb-0.5 text-left">Device CPU Chipset</span>
                          <span className="text-slate-300 font-bold text-left">{p.specs?.processor}</span>
                        </div>
                        <div className="bg-slate-900/55 p-2.5 rounded text-left">
                          <span className="text-[10px] text-slate-550 block uppercase mb-0.5 text-left">CMOS Camera lens</span>
                          <span className="text-slate-300 font-bold text-left">{p.specs?.camera}</span>
                        </div>
                        <div className="bg-slate-900/55 p-2.5 rounded text-left">
                          <span className="text-[10px] text-slate-550 block uppercase mb-0.5 text-left">AMOLED Screen panel</span>
                          <span className="text-slate-300 font-bold text-left">{p.specs?.screen}</span>
                        </div>
                        <div className="bg-slate-900/55 p-2.5 rounded text-left">
                          <span className="text-[10px] text-slate-550 block uppercase mb-0.5 text-left font-semibold">RAM & Battery specs</span>
                          <span className="text-slate-300 font-bold text-left">{p.specs?.ram} • {p.specs?.battery}</span>
                        </div>
                        <div className="bg-slate-900/55 p-2.5 rounded text-left">
                          <span className="text-[10px] text-slate-550 block uppercase mb-0.5 text-left">Retail Value Price</span>
                          <span className="font-mono text-emerald-400 font-bold text-sm block mt-0.5 text-left">${p.discountPrice || p.price}</span>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        handleNavigate("product-details", { id: p.id });
                        setShowCompareModal(false);
                      }}
                      className="w-full bg-[#3B82F6] hover:bg-[#2563EB] text-white py-2.5 rounded-lg font-bold mt-5 text-center font-sans uppercase font-bold"
                    >
                      In-Depth spec details
                    </button>

                  </div>
                ))}
              </div>

            </div>
          </div>
        )}

      </Layout>

    </div>
  );
}

export default function App() {
  return (
    <Provider store={store}>
      <MainAppApplet />
    </Provider>
  );
}
