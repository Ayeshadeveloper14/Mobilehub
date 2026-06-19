import React, { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { motion } from "framer-motion";
import { 
  ShoppingBag, Trash2, ArrowRight, ShieldCheck, Truck,
  CreditCard, CheckCircle2, ShoppingCart
} from "lucide-react";
import { cartActions } from "../redux/slices";
import axios from "axios";

export default function Cart({ onNavigate, triggerToast }) {
  const dispatch = useDispatch();
  const { items: cartItems, coupon } = useSelector((state) => state.cart);
  const { user, isAuthenticated } = useSelector((state) => state.auth);

  // Steps: 1 = Review, 2 = Shipping & Payment, 3 = Completed
  const [checkoutStep, setCheckoutStep] = useState(1);

  // Address Form Input
  const [shippingTitle, setShippingTitle] = useState("Main Residence");
  const [shippingPhone, setShippingPhone] = useState("");
  const [shippingStreet, setShippingStreet] = useState("");
  const [shippingCity, setShippingCity] = useState("");
  const [shippingState, setShippingState] = useState("");
  const [shippingZip, setShippingZip] = useState("");
  const [shippingCountry, setShippingCountry] = useState("United States");

  const [specialInstructions, setSpecialInstructions] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("Stripe Credit Card");

  // Coupon
  const [couponCodeIn, setCouponCodeIn] = useState("");
  const [verifyingCoupon, setVerifyingCoupon] = useState(false);

  // Receipt
  const [completedReceipt, setCompletedReceipt] = useState(null);

  // Calculations
  const subtotal = cartItems.reduce((sum, item) => {
    const unitPrice = item.product.discountPrice || item.product.price;
    return sum + (unitPrice * item.quantity);
  }, 0);

  const discountAmount = coupon ? Number(((subtotal * coupon.discountPercentage) / 100).toFixed(2)) : 0;
  const shippingCharges = subtotal > 500 ? 0 : 10;
  const taxFlat = Number((subtotal * 0.08).toFixed(2));
  const grandTotal = subtotal > 0 ? Number((subtotal - discountAmount + shippingCharges + taxFlat).toFixed(2)) : 0;

  // Coupon Verification
  const handleVerifyCouponBtn = (e) => {
    e.preventDefault();
    if (!couponCodeIn.trim()) {
      triggerToast("Please enter a voucher code", "error");
      return;
    }
    
    setVerifyingCoupon(true);
    axios.post("/api/coupons/verify", { code: couponCodeIn, amount: subtotal })
      .then(res => {
        const verifiedCoupon = res.data;
        dispatch(cartActions.applyCoupon(verifiedCoupon));
        triggerToast(`Coupon ${verifiedCoupon.code} applied! Saved ${verifiedCoupon.discountPercentage}%`, "success");
        setVerifyingCoupon(false);
      })
      .catch(err => {
        console.error(err);
        triggerToast(err.response?.data?.error || "Invalid coupon validation", "error");
        setVerifyingCoupon(false);
      });
  };

  const handleClearCoupon = () => {
    dispatch(cartActions.applyCoupon(null));
    setCouponCodeIn("");
    triggerToast("Coupon removed", "info");
  };

  const handleQtyChange = (item, newQty) => {
    const payload = {
      productId: item.product.id,
      color: item.selectedColor,
      storage: item.selectedStorage,
    };
    if (newQty < 1) {
      dispatch(cartActions.removeFromCart(payload));
      triggerToast("Item removed from your cart", "info");
    } else {
      dispatch(cartActions.updateQuantity({ ...payload, quantity: newQty }));
    }
  };

  const handleRemoveItem = (item) => {
    dispatch(cartActions.removeFromCart({
      productId: item.product.id,
      color: item.selectedColor,
      storage: item.selectedStorage,
    }));
    triggerToast("Item removed from your cart", "info");
  };

  const handlePlaceOrderSubmit = (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      triggerToast("Identity authentication is required prior to shipping registration", "error");
      onNavigate("login");
      return;
    }

    if (!shippingStreet || !shippingCity || !shippingPhone) {
      triggerToast("Please complete your physical shipping coordinates completely", "error");
      return;
    }

    const orderPayload = {
      shippingAddress: {
        id: "addr-" + Math.floor(Math.random() * 100000),
        title: shippingTitle,
        street: shippingStreet,
        city: shippingCity,
        state: shippingState,
        zip: shippingZip,
        country: shippingCountry,
        phone: shippingPhone
      },
      paymentMethod,
      total: grandTotal,
      discount: discountAmount,
      items: cartItems.map(item => ({
        productId: item.product.id,
        name: item.product.name,
        image: item.product.images?.[0] || "",
        quantity: item.quantity,
        price: item.product.discountPrice || item.product.price,
        selectedColor: item.selectedColor,
        selectedStorage: item.selectedStorage
      }))
    };

    axios.post("/api/orders", orderPayload, {
      headers: {
        "Authorization": `Bearer ${localStorage.getItem("mh_token")}`
      }
    })
      .then((res) => {
        const receipt = res.data;
        setCompletedReceipt(receipt);
        dispatch(cartActions.clearCart());
        triggerToast("Transaction complete! Sealed hardware queued for dispatch", "success");
        setCheckoutStep(3);
      })
      .catch(err => {
        console.error(err);
        triggerToast(err.response?.data?.error || "Failed to finalize transaction", "error");
      });
  };

  return (
    <div className="max-w-7xl mx-auto px-6 lg:px-10 py-10 py-16 bg-[#F8FAFC] min-h-screen text-left">
      
      {/* SECTION 1: TIMELINE TIMESTAMPS */}
      <div className="flex justify-center items-center gap-4 sm:gap-8 mb-12 max-w-lg mx-auto font-heading">
        {[
          { id: 1, label: "Review Cart" },
          { id: 2, label: "Logistics Coordinate" },
          { id: 3, label: "Sealed Invoice" }
        ].map(step => (
          <React.Fragment key={step.id}>
            <div className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center font-mono text-xs font-black transition-all ${
                checkoutStep >= step.id 
                  ? "bg-[#3B82F6] text-white" 
                  : "bg-white border border-[#0F172A]/10 text-[#0F172A]/30"
              }`}>
                {step.id}
              </div>
              <span className={`text-[10px] uppercase tracking-wider font-extrabold hidden sm:inline ${
                checkoutStep === step.id ? "text-[#0F172A]" : "text-[#0F172A]/40"
              }`}>{step.label}</span>
            </div>
            {step.id < 3 && (
              <div className={`h-[1px] w-12 transition-all ${checkoutStep > step.id ? "bg-[#3B82F6]" : "bg-[#0F172A]/10"}`} />
            )}
          </React.Fragment>
        ))}
      </div>

      {checkoutStep === 1 && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          
          {/* Main List */}
          <div className="lg:col-span-8 flex flex-col gap-6">
            <div className="bg-white border border-[#0F172A]/5 p-6 sm:p-8 rounded-[2rem] shadow-sm">
              <h1 className="text-xl sm:text-2xl font-extrabold text-[#0F172A] mb-6 font-heading flex items-center gap-2.5">
                <ShoppingBag className="w-5.5 h-5.5 text-[#3B82F6]" />
                <span>Sealed Hardware Cart</span>
              </h1>

              {cartItems.length === 0 ? (
                <div className="text-center py-12 flex flex-col items-center justify-center">
                  <div className="w-14 h-14 rounded-full bg-[#F8FAFC] flex items-center justify-center border border-[#0F172A]/5 text-[#0F172A]/30 mb-4">
                    <ShoppingCart className="w-6 h-6" />
                  </div>
                  <h4 className="text-sm font-black text-[#0F172A] font-heading">Your Cart is Empty</h4>
                  <p className="text-xs text-[#0F172A]/50 mt-1 max-w-xs font-semibold leading-relaxed">
                    Sift through the top 2026 smartphone designs in our shop catalog to populate your dispatch list.
                  </p>
                  <button 
                    onClick={() => onNavigate("shop")}
                    className="mt-6 bg-[#0F172A] hover:bg-[#3B82F6] text-white px-6 py-3 rounded-full text-xs font-bold tracking-widest uppercase font-heading transition-colors"
                  >
                    Browse Catalog
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-5">
                  {cartItems.map((item, index) => {
                    const price = item.product.discountPrice || item.product.price;
                    return (
                      <div 
                        key={index}
                        className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 p-4 hover:bg-[#F8FAFC]/65 rounded-2xl border border-[#0F172A]/3 transition-colors"
                      >
                        <div 
                          className="flex items-center gap-4 cursor-pointer"
                          onClick={() => onNavigate("product-details", { id: item.product.id })}
                        >
                          <div className="w-16 h-16 rounded-xl bg-[#F8FAFC] flex items-center justify-center p-1 border border-[#0F172A]/5 shrink-0">
                            <img src={item.product?.images?.[0]} className="max-h-full object-contain" />
                          </div>
                          <div className="text-left">
                            <h3 className="text-xs sm:text-sm font-extrabold text-[#0F172A] font-heading line-clamp-1">{item.product.name}</h3>
                            <div className="flex gap-2 text-[9px] font-mono font-bold text-[#0F172A]/40 uppercase mt-0.5">
                              <span>Color: {item.selectedColor}</span>
                              <span>•</span>
                              <span>Storage: {item.selectedStorage}</span>
                            </div>
                          </div>
                        </div>

                        {/* Qty & value */}
                        <div className="flex items-center justify-between sm:justify-end gap-6 border-t sm:border-transparent pt-3 sm:pt-0">
                          <div className="flex items-center gap-2 font-mono text-xs">
                            <button 
                              onClick={() => handleQtyChange(item, item.quantity - 1)}
                              className="w-7 h-7 bg-[#F8FAFC] border border-[#0F172A]/5 rounded-lg flex items-center justify-center text-xs font-extrabold"
                            >
                              -
                            </button>
                            <span className="w-8 text-center font-bold">{item.quantity}</span>
                            <button 
                              onClick={() => handleQtyChange(item, item.quantity + 1)}
                              className="w-7 h-7 bg-[#F8FAFC] border border-[#0F172A]/5 rounded-lg flex items-center justify-center text-xs font-extrabold"
                            >
                              +
                            </button>
                          </div>

                          <div className="text-right min-w-[80px]">
                            <span className="text-sm font-bold font-mono text-[#0F172A] block">${(price * item.quantity)}</span>
                            <span className="text-[9px] text-[#0F172A]/30 font-semibold font-mono block">${price} ea</span>
                          </div>

                          <button
                            onClick={() => handleRemoveItem(item)}
                            className="p-2 text-rose-500 hover:bg-rose-50 rounded-full transition-colors self-center"
                            title="Remove item"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Checkout billing card summary */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            <div className="bg-white border border-[#0F172A]/5 p-6 sm:p-8 rounded-[2rem] shadow-sm">
              <h2 className="text-sm font-extrabold text-[#0F172A] uppercase tracking-wider font-heading mb-6 border-b pb-4">
                Cart Summary
              </h2>

              <div className="flex flex-col gap-3 font-semibold text-xs text-[#0F172A]/70">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-mono text-[#0F172A]">${subtotal.toFixed(2)}</span>
                </div>

                {coupon && (
                  <div className="flex justify-between text-[#10B981]">
                    <span>Coupon Savings ({coupon.discountPercentage}%)</span>
                    <span className="font-mono">-${discountAmount.toFixed(2)}</span>
                  </div>
                )}

                <div className="flex justify-between">
                  <span>Insured Sealed Logistics</span>
                  <span className="font-mono text-[#0F172A]">{shippingCharges === 0 ? "FREE" : `$${shippingCharges.toFixed(2)}`}</span>
                </div>

                <div className="flex justify-between">
                  <span>Accredited Flat Tax (8%)</span>
                  <span className="font-mono text-[#0F172A]">${taxFlat.toFixed(2)}</span>
                </div>

                <div className="flex justify-between text-sm font-black text-[#0F172A] pt-4.5 border-t border-[#0F172A]/5">
                  <span>Grand Total Value</span>
                  <span className="font-mono">${grandTotal.toFixed(2)}</span>
                </div>
              </div>

              {/* Coupon widget */}
              <form onSubmit={handleVerifyCouponBtn} className="mt-8 pt-6 border-t border-[#0F172A]/5 text-xs">
                <span className="text-[10px] font-mono font-bold text-[#0F172A]/40 uppercase tracking-wider block mb-1.5">Redeem Coupon Voucher</span>
                <div className="flex gap-2">
                  <input 
                    type="text"
                    placeholder="e.g. NEXTDECADE"
                    value={couponCodeIn}
                    onChange={(e) => setCouponCodeIn(e.target.value.toUpperCase())}
                    className="bg-[#F8FAFC] border border-[#0F172A]/10 text-xs px-4 py-2.5 rounded-xl flex-1 focus:outline-none"
                  />
                  <button 
                    type="submit"
                    disabled={verifyingCoupon}
                    className="bg-[#0F172A] hover:bg-[#3B82F6] text-white px-4 py-2.5 rounded-xl font-bold font-mono text-[10px] uppercase"
                  >
                    Apply
                  </button>
                </div>
                {coupon && (
                  <div className="flex justify-between items-center bg-[#10B981]/10 text-[#10B981] p-2.5 rounded-lg mt-3 font-semibold">
                    <span>Voucher Applied Code: {coupon.code}</span>
                    <button type="button" onClick={handleClearCoupon} className="text-[9px] font-bold uppercase underline">Clear</button>
                  </div>
                )}
              </form>

              <button
                disabled={cartItems.length === 0}
                onClick={() => setCheckoutStep(2)}
                className="w-full mt-8 bg-[#0F172A] hover:bg-[#3B82F6] text-white py-4 rounded-full text-xs font-extrabold tracking-widest uppercase font-heading flex items-center justify-center gap-2 shadow-md disabled:opacity-30"
              >
                <span>Advance to Logistics</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

        </div>
      )}

      {checkoutStep === 2 && (
        <form onSubmit={handlePlaceOrderSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          
          <div className="lg:col-span-8 flex flex-col gap-6">
            <div className="bg-white border border-[#0F172A]/5 p-6 sm:p-8 rounded-[2rem] shadow-sm">
              <h2 className="text-lg font-bold text-[#0F172A] mb-6 font-heading flex items-center gap-2">
                <Truck className="w-5 h-5 text-[#3B82F6]" />
                <span>Shipping Address coordinates</span>
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-semibold text-left mb-6">
                <div>
                  <label className="text-[10px] uppercase font-mono font-bold text-[#0F172A]/40">Recipient Title Address</label>
                  <input 
                    type="text" 
                    required
                    value={shippingTitle}
                    onChange={(e) => setShippingTitle(e.target.value)}
                    className="w-full bg-[#F8FAFC] border border-[#0F172A]/15 py-3 px-4 rounded-xl mt-1.5 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-[10px] uppercase font-mono font-bold text-[#0F172A]/40">Tracked Contact Phone</label>
                  <input 
                    type="tel" 
                    required
                    placeholder="+1 (555) 019-2834"
                    value={shippingPhone}
                    onChange={(e) => setShippingPhone(e.target.value)}
                    className="w-full bg-[#F8FAFC] border border-[#0F172A]/15 py-3 px-4 rounded-xl mt-1.5 focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="text-[10px] uppercase font-mono font-bold text-[#0F172A]/40">Physical Street Address Line</label>
                  <input 
                    type="text" 
                    required
                    placeholder="Apartment, suite, unit or street name"
                    value={shippingStreet}
                    onChange={(e) => setShippingStreet(e.target.value)}
                    className="w-full bg-[#F8FAFC] border border-[#0F172A]/15 py-3 px-4 rounded-xl mt-1.5 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-[10px] uppercase font-mono font-bold text-[#0F172A]/40">City</label>
                  <input 
                    type="text" 
                    required
                    value={shippingCity}
                    onChange={(e) => setShippingCity(e.target.value)}
                    className="w-full bg-[#F8FAFC] border border-[#0F172A]/15 py-3 px-4 rounded-xl mt-1.5 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-[10px] uppercase font-mono font-bold text-[#0F172A]/40">State / Province</label>
                  <input 
                    type="text" 
                    required
                    value={shippingState}
                    onChange={(e) => setShippingState(e.target.value)}
                    className="w-full bg-[#F8FAFC] border border-[#0F172A]/15 py-3 px-4 rounded-xl mt-1.5 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-[10px] uppercase font-mono font-bold text-[#0F172A]/40">ZIP / postal Code</label>
                  <input 
                    type="text" 
                    required
                    value={shippingZip}
                    onChange={(e) => setShippingZip(e.target.value)}
                    className="w-full bg-[#F8FAFC] border border-[#0F172A]/15 py-3 px-4 rounded-xl mt-1.5 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-[10px] uppercase font-mono font-bold text-[#0F172A]/40">Country Territory</label>
                  <input 
                    type="text" 
                    required
                    value={shippingCountry}
                    onChange={(e) => setShippingCountry(e.target.value)}
                    className="w-full bg-[#F8FAFC] border border-[#0F172A]/15 py-3 px-4 rounded-xl mt-1.5 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1 text-xs">
                <label className="text-[10px] uppercase font-mono font-bold text-[#0F172A]/40">Special Logistics Instructions</label>
                <textarea 
                  rows={2}
                  placeholder="Need specific vacuum sealing protocols or signature drop constraints?"
                  value={specialInstructions}
                  onChange={(e) => setSpecialInstructions(e.target.value)}
                  className="bg-[#F8FAFC] border border-[#0F172A]/10 p-3.5 rounded-xl w-full text-xs"
                />
              </div>

            </div>

            {/* Payment selections */}
            <div className="bg-white border border-[#0F172A]/5 p-6 sm:p-8 rounded-[2rem] shadow-sm text-left">
              <h2 className="text-lg font-bold text-[#0F172A] mb-6 font-heading flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-[#3B82F6]" />
                <span>Identity secure clearance gateway</span>
              </h2>

              <div className="grid grid-cols-2 gap-3 text-xs font-bold text-center">
                {[
                  { id: "Stripe Credit Card", tagline: "Secure Card Vault" },
                  { id: "Apple Pay Token", tagline: "Instant biometric" },
                  { id: "Cryptocurrency ledger", tagline: "Decentralized transaction" },
                  { id: "Pay On Delivery", tagline: "Accredited courier clearance" }
                ].map(gateway => (
                  <button
                    key={gateway.id}
                    type="button"
                    onClick={() => setPaymentMethod(gateway.id)}
                    className={`p-4 border rounded-2xl transition-all leading-tight ${
                      paymentMethod === gateway.id 
                        ? "bg-[#0F172A] text-white border-transparent" 
                        : "bg-[#F8FAFC] border-[#0F172A]/10 text-[#0F172A]/70"
                    }`}
                  >
                    <span>{gateway.id}</span>
                    <span className="block text-[8px] font-mono uppercase text-white/40 mt-1">{gateway.tagline}</span>
                  </button>
                ))}
              </div>

              <div className="mt-6 p-4.5 bg-[#F8FAFC] border border-[#0F172A]/5 text-[10px] font-mono text-[#0F172A]/50 flex items-center gap-3 rounded-2xl">
                <ShieldCheck className="w-4 h-4 text-[#10B981] shrink-0" />
                <span>Cleared with AES-256 standard bank cryptographic security metrics. Handset original certificate included automatically.</span>
              </div>
            </div>
          </div>

          {/* Right Column Checkout submit */}
          <div className="lg:col-span-4 flex flex-col gap-6 text-left">
            <div className="bg-white border border-[#0F172A]/5 p-6 sm:p-8 rounded-[2rem] shadow-sm sticky top-28">
              <h3 className="text-sm font-extrabold text-[#0F172A] uppercase tracking-wider font-heading mb-6 border-b pb-4 font-bold">
                Confirm Acquisition Price
              </h3>

              <div className="flex flex-col gap-3 font-semibold text-xs text-[#0F172A]/70 mb-8">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-mono text-[#0F172A]">${subtotal.toFixed(2)}</span>
                </div>
                {coupon && (
                  <div className="flex justify-between text-[#10B981]">
                    <span>Coupon Balance Savings</span>
                    <span className="font-mono">-${discountAmount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Tracked Air Shipping</span>
                  <span className="font-mono text-[#0F172A]">{shippingCharges === 0 ? "FREE" : `$${shippingCharges.toFixed(2)}`}</span>
                </div>
                <div className="flex justify-between">
                  <span>Accredited Flat Tax (8%)</span>
                  <span className="font-mono text-[#0F172A]">${taxFlat.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm font-black text-[#0F172A] pt-4 border-t border-[#0F172A]/5">
                  <span>Grand Total</span>
                  <span className="font-mono">${grandTotal.toFixed(2)}</span>
                </div>
              </div>

              <div className="flex flex-col gap-2.5">
                <button
                  type="submit"
                  className="w-full bg-[#10B981] hover:bg-emerald-600 text-white py-4 rounded-full text-xs font-extrabold tracking-widest uppercase font-heading flex items-center justify-center gap-2"
                >
                  Confirm & Finalize Buy
                </button>

                <button
                  onClick={() => setCheckoutStep(1)}
                  type="button"
                  className="w-full bg-[#F8FAFC] border border-[#0F172A]/10 hover:bg-white text-[#0F172A] py-3 rounded-full text-[10px] font-extrabold tracking-widest uppercase font-heading"
                >
                  Back to Cart
                </button>
              </div>

            </div>
          </div>

        </form>
      )}

      {checkoutStep === 3 && completedReceipt && (
        <div className="max-w-2xl bg-white border border-[#0F172A]/5 p-8 sm:p-12 rounded-[2.5rem] shadow-xl mx-auto text-center animate-premium-fade text-left">
          
          <div className="w-16 h-16 rounded-full bg-emerald-50 text-[#10B981] flex items-center justify-center mx-auto mb-6 border border-emerald-100">
            <CheckCircle2 className="w-8 h-8" />
          </div>

          <p className="text-xs font-mono font-bold text-[#10B981] tracking-[0.2em] uppercase text-center font-bold">Acquirement Finalized Successfully</p>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-[#0F172A] mt-2 tracking-tight font-heading text-center">
            Sealed Hardware Queued!
          </h1>
          <p className="text-xs sm:text-sm text-[#0F172A]/50 mt-2 text-center max-w-sm mx-auto leading-relaxed">
            Your smartphone delivery specifications are locked into our logistics dispatch system. Reference log:
          </p>

          <div className="bg-[#F8FAFC] border border-[#0F172A]/5 rounded-2xl p-6 mt-8 text-xs font-semibold flex flex-col gap-3.5">
            <div className="flex justify-between border-b pb-3 border-[#0F172A]/5">
              <span className="text-[9px] uppercase font-mono font-bold text-[#0F172A]/40">Order tracking Node Code</span>
              <span className="font-mono text-[#0F172A] font-bold uppercase select-none">{completedReceipt.id || "MH-2026-ACTIVE"}</span>
            </div>

            <div className="flex justify-between text-xs">
              <span className="text-[9px] uppercase font-mono font-bold text-[#0F172A]/40">Recipient Title Address</span>
              <span className="text-[#0F172A]">{(completedReceipt.shippingAddress?.street) || shippingStreet}, {(completedReceipt.shippingAddress?.city) || shippingCity}</span>
            </div>

            <div className="flex justify-between text-xs">
              <span className="text-[9px] uppercase font-mono font-bold text-[#0F172A]/40">Total cleared Volume</span>
              <span className="text-[#3B82F6] font-mono font-bold">${completedReceipt.total?.toFixed(2)}</span>
            </div>

            <div className="flex justify-between text-xs">
              <span className="text-[9px] uppercase font-mono font-bold text-[#0F172A]/40">Estimated Logistics Touchdown</span>
              <span className="text-[#10B981] font-bold">24-48h Registered Priority air mail</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3.5 mt-8 justify-center">
            <button
              onClick={() => onNavigate("dashboard", { tab: "orders" })}
              className="bg-[#0F172A] hover:bg-[#3B82F6] text-white px-7 py-3.5 rounded-full text-[10px] tracking-widest uppercase font-extrabold font-heading transition-all"
            >
              Monitor Dispatch Line
            </button>

            <button
              onClick={() => onNavigate("home")}
              className="bg-[#F8FAFC] hover:bg-white text-[#0F172A] border border-[#0F172A]/10 px-7 py-3.5 rounded-full text-[10px] tracking-widest uppercase font-extrabold font-heading transition-all"
            >
              Return Home Base
            </button>
          </div>

        </div>
      )}

    </div>
  );
}
