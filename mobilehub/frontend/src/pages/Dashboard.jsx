import React, { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { motion } from "framer-motion";
import { 
  ShoppingBag, Heart, MapPin, User, LogOut, FileText, ClipboardList, PlusCircle, Trash2
} from "lucide-react";
import { authActions, cartActions, wishlistActions } from "../redux/slices";
import axios from "axios";

export default function Dashboard({ initialTab, onNavigate, triggerToast }) {
  const dispatch = useDispatch();
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const wishlistItems = useSelector((state) => state.wishlist.items);

  // Dash active tabs: "orders" | "wishlist" | "addresses" | "profile"
  const [activeTab, setActiveTab ] = useState(initialTab || "orders");

  // User orders loaded
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  // Address Insertion state
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [newTitle, setNewTitle] = useState("Corporate Base");
  const [newPhone, setNewPhone] = useState("");
  const [newStreet, setNewStreet] = useState("");
  const [newCity, setNewCity] = useState("");
  const [newState, setNewState] = useState("");
  const [newZip, setNewZip] = useState("");
  const [newCountry, setNewCountry] = useState("United States");
  const [submittingAddr, setSubmittingAddr] = useState(false);

  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  useEffect(() => {
    if (!isAuthenticated || !user) {
      onNavigate("login");
      return;
    }

    if (activeTab === "orders") {
      setLoadingOrders(true);
      axios.get("/api/orders", {
        headers: { "Authorization": `Bearer ${localStorage.getItem("mh_token")}` }
      })
        .then((res) => {
          const data = res.data;
          if (Array.isArray(data)) setOrders(data);
          setLoadingOrders(false);
        })
        .catch(err => {
          console.error(err);
          setLoadingOrders(false);
        });
    }
  }, [activeTab, isAuthenticated, user]);

  const handleLogout = () => {
    dispatch(authActions.logout());
    triggerToast("Identity logout successful", "info");
    onNavigate("home");
  };

  const handleCreateAddress = (e) => {
    e.preventDefault();
    if (!newStreet || !newCity || !newPhone) {
      triggerToast("Please fill in address coordinates", "error");
      return;
    }

    setSubmittingAddr(true);
    axios.post("/api/addresses", {
      title: newTitle,
      phone: newPhone,
      street: newStreet,
      city: newCity,
      state: newState,
      zip: newZip,
      country: newCountry
    }, {
      headers: {
        "Authorization": `Bearer ${localStorage.getItem("mh_token")}`
      }
    })
      .then((res) => {
        const updatedUser = res.data;
        dispatch(authActions.updateUserProfile(updatedUser));
        triggerToast("New delivery coordinates successfully logged!", "success");
        setShowAddressForm(false);
        setNewPhone("");
        setNewStreet("");
        setNewCity("");
        setNewState("");
        setNewZip("");
        setSubmittingAddr(false);
      })
      .catch(err => {
        console.error(err);
        triggerToast(err.response?.data?.error || "Failed to submit address", "error");
        setSubmittingAddr(false);
      });
  };

  const handleDeleteAddress = (addressId) => {
    axios.delete(`/api/addresses/${addressId}`, {
      headers: {
        "Authorization": `Bearer ${localStorage.getItem("mh_token")}`
      }
    })
      .then((res) => {
        const updatedUser = res.data;
        dispatch(authActions.updateUserProfile(updatedUser));
        triggerToast("Delivery coordinates removed", "info");
      })
      .catch(err => {
        console.error(err);
        triggerToast("Failed to delete shipping address", "error");
      });
  };

  const handleMoveToCart = (product, event) => {
    event.stopPropagation();
    dispatch(cartActions.addToCart({
      product,
      quantity: 1,
      selectedColor: product.specs?.colors?.[0] || "Default",
      selectedStorage: product.specs?.storageOptions?.[0] || "256GB"
    }));
    triggerToast(`${product.name} moved to cart`, "success");
  };

  const handleRemoveWishAll = (product, event) => {
    event.stopPropagation();
    dispatch(wishlistActions.toggleWishlist(product));
    triggerToast(`${product.name} removed from wishlist`, "info");
  };

  if (!isAuthenticated || !user) {
    return null;
  }

  // Define tabs structure
  const tabsList = [
    { id: "orders", label: "My Orders", icon: <ClipboardList className="w-4 h-4" /> },
    { id: "wishlist", label: `My Wishlist (${wishlistItems.length})`, icon: <Heart className="w-4 h-4" /> },
    { id: "addresses", label: "Shipping Book", icon: <MapPin className="w-4 h-4" /> },
    { id: "profile", label: "Elite Profile", icon: <User className="w-4 h-4" /> }
  ];

  return (
    <div className="max-w-7xl mx-auto px-6 lg:px-10 py-10 py-16 bg-[#F8FAFC] min-h-screen text-left">
      
      {/* COGNITIVE TOP BANNER */}
      <div className="bg-white border border-[#0F172A]/5 p-8 rounded-[2rem] shadow-sm mb-12 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-6 relative overflow-hidden luxury-grid">
        <div className="absolute top-0 right-0 w-48 h-48 bg-[#3B82F6]/5 rounded-bl-full pointer-events-none" />
        
        <div className="flex items-center gap-4.5 relative z-10 text-left">
          <img 
            src={user.avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200"} 
            alt="user avatar" 
            className="w-16 h-16 rounded-full border border-[#0F172A]/10 object-cover"
          />
          <div>
            <span className="text-[10px] sm:text-xs font-mono font-bold text-[#3B82F6] uppercase tracking-wider block">Acclaimed Registrant</span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight font-heading mt-0.5">{user.name}</h1>
            <p className="text-xs text-[#0F172A]/40 font-semibold">{user.email} • Verified Node Account</p>
          </div>
        </div>

        <button
          onClick={handleLogout}
          className="bg-[#0F172A] hover:bg-rose-600 text-white font-extrabold text-[10px] tracking-widest uppercase px-6 py-3 rounded-full transition-all duration-300 flex items-center justify-center gap-2 self-start md:self-auto shrink-0 font-heading shadow-md"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Exit Account Portal</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-12 items-start">
        
        {/* TAB CONTROLS SIDEBAR */}
        <aside className="lg:col-span-1 bg-white border border-[#0F172A]/5 p-5 rounded-[2rem] shadow-sm flex flex-row lg:flex-col gap-1 overflow-x-auto">
          {tabsList.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full flex items-center gap-3 py-3 px-4.5 rounded-xl text-xs font-black transition-colors shrink-0 lg:shrink-1 font-heading text-left focus:outline-none ${
                activeTab === tab.id 
                  ? "bg-[#3B82F6]/10 text-[#3B82F6]" 
                  : "text-[#0F172A]/50 hover:bg-[#F8FAFC] hover:text-[#0F172A]"
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </aside>

        {/* ACTIVE MAIN TAB DISPLAY COMP-WINDOW */}
        <section className="lg:col-span-3">
          
          {activeTab === "orders" && (
            <div className="bg-white border border-[#0F172A]/5 p-6 sm:p-8 rounded-[2rem] shadow-sm flex flex-col gap-6">
              <h2 className="text-sm font-extrabold text-[#0F172A] uppercase tracking-wider font-heading border-b pb-4">
                Historic Telemetry Orders
              </h2>

              {loadingOrders ? (
                <p className="text-xs text-[#0F172A]/40 font-mono italic">Querying order transactions...</p>
              ) : orders.length === 0 ? (
                <div className="text-center py-12 flex flex-col items-center justify-center">
                  <div className="w-12 h-12 rounded-full bg-[#F8FAFC] flex items-center justify-center border border-[#0F172A]/5 text-[#0F172A]/30 mb-4">
                    <FileText className="w-5.5 h-5.5" />
                  </div>
                  <h4 className="text-xs font-black text-[#0F172A] font-heading">No Orders Logged</h4>
                  <p className="text-[11px] text-[#0F172A]/50 mt-1 max-w-xs font-semibold leading-relaxed">
                    You have not recorded any smartphone purchases on our 2026 sealed hardware transits yet.
                  </p>
                  <button
                    onClick={() => onNavigate("shop")}
                    className="mt-5 bg-[#0F172A] hover:bg-[#3B82F6] text-white px-5 py-2.5 rounded-full text-[10px] tracking-widest uppercase font-heading"
                  >
                    Browse Catalog Store
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-5 text-xs font-semibold text-[#0F172A]/70 text-left">
                  {orders.map((order) => (
                    <div 
                      key={order.id} 
                      className="border border-[#0F172A]/10 p-5 rounded-2xl bg-[#F8FAFC]/45 hover:bg-white transition-colors flex flex-col gap-4"
                    >
                      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2 border-b pb-3 text-[11px] font-semibold border-[#0F172A]/5">
                        <div className="text-left font-mono">
                          <span className="text-[#0F172A]/40 font-bold block uppercase text-[9px]">Acquisition Node ID</span>
                          <span className="font-extrabold select-all text-[#0F172A]">{order.id}</span>
                        </div>
                        <div className="sm:text-right font-mono">
                          <span className="text-[#0F172A]/40 font-bold block uppercase text-[9px]">Date Cleared</span>
                          <span>{new Date(order.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>

                      {/* Items */}
                      <div className="flex flex-col gap-2 bg-white/50 p-3 rounded-xl border border-[#0F172A]/3">
                        {order.items?.map((it, idx) => (
                          <div key={idx} className="flex justify-between items-center text-xs">
                            <span className="font-bold text-[#0F172A]">{it.name} <span className="font-mono text-[10px] font-normal text-[#0F172A]/45">({it.selectedColor}, {it.selectedStorage}) x{it.quantity}</span></span>
                            <span className="font-mono font-extrabold text-[#0F172A]">${(it.price * it.quantity)}</span>
                          </div>
                        ))}
                      </div>

                      {/* Summary values */}
                      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 pt-2 text-xs">
                        <div className="flex items-center gap-2">
                          <span className="w-2.5 h-2.5 bg-[#10B981] rounded-full animate-ping" />
                          <span className="font-mono text-[#10B981] font-bold text-[10px] uppercase">Sealed Priority transit active</span>
                        </div>

                        <div className="sm:text-right font-mono text-sm font-black text-[#0F172A]">
                          Total Paid: ${order.totalAmount?.toFixed(2)}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

            </div>
          )}

          {activeTab === "wishlist" && (
            <div className="bg-white border border-[#0F172A]/5 p-6 sm:p-8 rounded-[2rem] shadow-sm flex flex-col gap-6">
              <h2 className="text-sm font-extrabold text-[#0F172A] uppercase tracking-wider font-heading border-b pb-4">
                Saved Hardware Wishlist ({wishlistItems.length})
              </h2>

              {wishlistItems.length === 0 ? (
                <div className="text-center py-12 flex flex-col items-center justify-center">
                  <div className="w-12 h-12 rounded-full bg-[#F8FAFC] flex items-center justify-center border border-[#0F172A]/5 text-[#0F172A]/30 mb-4">
                    <Heart className="w-5.5 h-5.5" />
                  </div>
                  <h4 className="text-xs font-black text-[#0F172A] font-heading">Wishlist is empty</h4>
                  <p className="text-[11px] text-[#0F172A]/50 mt-1 max-w-xs font-semibold leading-relaxed">
                    Sift through our elite catalog and hit the heart icon to save items for future transactions.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {wishlistItems.map((item) => (
                    <div 
                      key={item.id} 
                      className="border border-[#0F172A]/5 p-4 rounded-2xl bg-[#F8FAFC]/30 flex flex-col justify-between hover:border-[#3B82F6]/25 transition-all text-left"
                    >
                      <div 
                        className="flex items-center gap-3.5 cursor-pointer"
                        onClick={() => onNavigate("product-details", { id: item.id })}
                      >
                        <div className="w-14 h-14 bg-white border border-[#0F172A]/5 rounded-xl flex items-center justify-center p-1 shrink-0">
                          <img src={item.images?.[0]} className="max-h-full object-contain" />
                        </div>
                        <div>
                          <h4 className="font-extrabold text-xs text-[#0F172A] font-heading line-clamp-1">{item.name}</h4>
                          <span className="font-mono text-[#3B82F6] text-[10px] font-bold block mt-0.5">${item.discountPrice || item.price}</span>
                        </div>
                      </div>

                      <div className="flex gap-2 mt-4 pt-3.5 border-t border-[#0F172A]/5">
                        <button
                          onClick={(e) => handleMoveToCart(item, e)}
                          className="flex-1 bg-[#0F172A] hover:bg-[#3B82F6] text-white py-2.5 rounded-xl text-[10px] font-extrabold uppercase tracking-widest tracking-wider flex items-center justify-center gap-1.5"
                        >
                          <ShoppingBag className="w-3.5 h-3.5" />
                          <span>Acquire</span>
                        </button>

                        <button
                          onClick={(e) => handleRemoveWishAll(item, e)}
                          className="p-2.5 text-rose-500 hover:bg-rose-50 rounded-xl transition-colors border border-transparent hover:border-rose-100"
                          title="Delete saved"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

            </div>
          )}

          {activeTab === "addresses" && (
            <div className="bg-white border border-[#0F172A]/5 p-6 sm:p-8 rounded-[2rem] shadow-sm flex flex-col gap-6">
              <div className="flex justify-between items-center border-b pb-4">
                <h2 className="text-sm font-extrabold text-[#0F172A] uppercase tracking-wider font-heading">
                  Logistics Coordinate Shipping Book
                </h2>
                {!showAddressForm && (
                  <button
                    onClick={() => setShowAddressForm(true)}
                    className="bg-[#0F172A] hover:bg-[#3B82F6] text-white px-4 py-2 rounded-xl text-[9px] uppercase tracking-widest font-extrabold flex items-center gap-1 font-heading"
                  >
                    <PlusCircle className="w-3.5 h-3.5" />
                    <span>Append Coordinate</span>
                  </button>
                )}
              </div>

              {/* Form address creation */}
              {showAddressForm && (
                <form onSubmit={handleCreateAddress} className="bg-[#F8FAFC] border border-[#0F172A]/15 p-5 sm:p-6 rounded-2xl flex flex-col gap-4 text-xs font-semibold text-left max-w-xl animate-premium-fade bg-white">
                  <span className="text-[10px] font-mono font-bold uppercase text-[#3B82F6]">Append new delivery coordinate</span>
                  
                  <div className="grid grid-cols-2 gap-3.5">
                    <div>
                      <span className="block text-[#0F172A]/40 uppercase text-[9px] font-mono font-bold mb-1">Title (e.g. Work Address)</span>
                      <input 
                        type="text" required value={newTitle} onChange={(e) => setNewTitle(e.target.value)}
                        className="w-full bg-white border border-[#0F172A]/10 py-2.5 px-3 rounded-lg focus:outline-none focus:border-[#3B82F6]"
                      />
                    </div>
                    <div>
                      <span className="block text-[#0F172A]/40 uppercase text-[9px] font-mono font-bold mb-1">Logistics Call Phone</span>
                      <input 
                        type="tel" required placeholder="+1 (555) 012-3456" value={newPhone} onChange={(e) => setNewPhone(e.target.value)}
                        className="w-full bg-white border border-[#0F172A]/10 py-2.5 px-3 rounded-lg focus:outline-none focus:border-[#3B82F6]"
                      />
                    </div>
                    <div className="col-span-2">
                      <span className="block text-[#0F172A]/40 uppercase text-[9px] font-mono font-bold mb-1">Street Location</span>
                      <input 
                        type="text" required placeholder="Street numbers or block apartment name" value={newStreet} onChange={(e) => setNewStreet(e.target.value)}
                        className="w-full bg-white border border-[#0F172A]/10 py-2.5 px-3 rounded-lg focus:outline-none focus:border-[#3B82F6]"
                      />
                    </div>
                    <div>
                      <span className="block text-[#0F172A]/40 uppercase text-[9px] font-mono font-bold mb-1">City</span>
                      <input 
                        type="text" required value={newCity} onChange={(e) => setNewCity(e.target.value)}
                        className="w-full bg-white border border-[#0F172A]/10 py-2.5 px-3 rounded-lg focus:outline-none"
                      />
                    </div>
                    <div>
                      <span className="block text-[#0F172A]/40 uppercase text-[9px] font-mono font-bold mb-1">State / Province</span>
                      <input 
                        type="text" required value={newState} onChange={(e) => setNewState(e.target.value)}
                        className="w-full bg-white border border-[#0F172A]/10 py-2.5 px-3 rounded-lg focus:outline-none"
                      />
                    </div>
                    <div>
                      <span className="block text-[#0F172A]/40 uppercase text-[9px] font-mono font-bold mb-1">ZIP / Postal Code</span>
                      <input 
                        type="text" required value={newZip} onChange={(e) => setNewZip(e.target.value)}
                        className="w-full bg-white border border-[#0F172A]/10 py-2.5 px-3 rounded-lg focus:outline-none"
                      />
                    </div>
                    <div>
                      <span className="block text-[#0F172A]/40 uppercase text-[9px] font-mono font-bold mb-1">Country</span>
                      <input 
                        type="text" required value={newCountry} onChange={(e) => setNewCountry(e.target.value)}
                        className="w-full bg-white border border-[#0F172A]/10 py-2.5 px-3 rounded-lg focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="flex gap-2 mt-2">
                    <button
                      type="submit"
                      disabled={submittingAddr}
                      className="bg-[#10B981] hover:bg-emerald-600 text-white px-5 py-2.5 rounded-xl font-bold uppercase tracking-wider text-[10px]"
                    >
                      {submittingAddr ? "Verifying..." : "Save Coordinates Package"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowAddressForm(false)}
                      className="bg-white border text-[#0F172A] px-5 py-2.5 rounded-xl font-bold uppercase tracking-wider text-[10px]"
                    >
                      Cancel Address
                    </button>
                  </div>
                </form>
              )}

              {/* Listed user addresses */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {!user.addresses || user.addresses.length === 0 ? (
                  <p className="text-xs text-[#0F172A]/40 font-mono italic col-span-2 text-left">No coordinates packages logged inside shipping database yet.</p>
                ) : (
                  user.addresses.map((addr) => (
                    <div 
                      key={addr.id} 
                      className="border border-[#0F172A]/10 p-5 rounded-2xl bg-[#F8FAFC]/55 hover:bg-white transition-colors relative text-left"
                    >
                      <span className="text-[10px] font-mono font-bold text-[#3B82F6] uppercase tracking-wider block mb-1">
                        ✦ {addr.title}
                      </span>
                      <div className="text-xs font-semibold text-[#0F172A]/80 leading-relaxed">
                        <p className="font-extrabold text-sm text-[#0F172A]">{addr.street}</p>
                        <p>{addr.city}, {addr.state} {addr.zip}</p>
                        <p>{addr.country}</p>
                        <p className="mt-3.5 font-mono text-[10px] text-[#0F172A]/45">Logistics line: {addr.phone}</p>
                      </div>

                      <button
                        onClick={() => handleDeleteAddress(addr.id)}
                        className="absolute top-4 right-4 p-2 text-rose-500 hover:bg-rose-50 rounded-full transition-colors border border-transparent hover:border-rose-100"
                        title="Delete address"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))
                )}
              </div>

            </div>
          )}

          {activeTab === "profile" && (
            <div className="bg-white border border-[#0F172A]/5 p-6 sm:p-8 rounded-[2rem] shadow-sm flex flex-col gap-6">
              <h2 className="text-sm font-extrabold text-[#0F172A] uppercase tracking-wider font-heading border-b pb-4">
                Elite verified profile log parameters
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs text-left">
                {[
                  { title: "Registrant Name", val: user.name },
                  { title: "Identity verified Email", val: user.email },
                  { title: "Authoritative Role", val: user.role === "admin" ? "Concierge Administrator" : "MobileHub Elite Member" },
                  { title: "Authentication Authority", val: "Standard Session JWT Validated" }
                ].map((item, index) => (
                  <div key={index} className="flex flex-col gap-1.5 p-4 rounded-xl bg-[#F8FAFC]/45 border border-[#0F172A]/3">
                    <span className="text-[9px] font-mono uppercase text-[#0F172A]/40 font-bold">{item.title}</span>
                    <span className="font-extrabold text-[#0F172A] text-sm font-sans">{item.val}</span>
                  </div>
                ))}
              </div>

              <div className="mt-6 p-4 bg-blue-50 text-blue-900 rounded-2xl border border-blue-200/50 text-[10.5px] font-mono leading-relaxed text-left">
                <span className="font-bold block uppercase mb-1">✦ ACCREDITED MEMBER ENROLLMENT</span>
                As a registered MobileHub elite digital client, your telemetry coordinates carry direct replacements on sealed purchases, priority access on special Drops, and direct interactive specs evaluation diagnostics inside your dashboard.
              </div>

            </div>
          )}

        </section>

      </div>

    </div>
  );
}
