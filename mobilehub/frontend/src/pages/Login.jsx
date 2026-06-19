import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { motion } from "framer-motion";
import { User, Mail, ShieldCheck, ArrowRight, Eye, EyeOff, Sparkles, KeyRound } from "lucide-react";
import { authActions } from "../redux/slices";
import axios from "axios";

export default function Login({ onNavigate, triggerToast }) {
  const dispatch = useDispatch();
  const { loading, error } = useSelector((state) => state.auth);

  // Authentication mode: Register (true) vs Login (false)
  const [isRegisterMode, setIsRegisterMode] = useState(false);

  // Input states
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email || !password) {
      triggerToast("Please fill in all parameter criteria completely", "error");
      return;
    }

    dispatch(authActions.loginStart());

    const endpointUrl = isRegisterMode ? "/api/auth/register" : "/api/auth/login";
    const bodyPayload = isRegisterMode ? { name, email, password } : { email, password };

    axios.post(endpointUrl, bodyPayload)
      .then((res) => {
        const data = res.data;
        if (isRegisterMode) {
          dispatch(authActions.registerSuccess({ user: data.user, token: data.token }));
          triggerToast(`Registration standard complete. Welcome ${data.user.name}!`, "success");
        } else {
          dispatch(authActions.loginSuccess({ user: data.user, token: data.token }));
          triggerToast(`Authorized successfully. Welcome ${data.user.name}!`, "success");
        }
        onNavigate("home");
      })
      .catch(err => {
        console.error(err);
        const errMsg = err.response?.data?.error || "Failed authentication checks";
        dispatch(authActions.loginFailure(errMsg));
        triggerToast(errMsg, "error");
      });
  };

  return (
    <div className="max-w-7xl mx-auto px-6 lg:px-10 py-16 md:py-24 flex items-center justify-center bg-[#F8FAFC] min-h-[80vh] text-left">
      
      <div className="bg-white border border-[#0F172A]/5 rounded-[2.5rem] p-8 sm:p-12 max-w-md w-full shadow-lg relative overflow-hidden luxury-grid text-left">
        <div className="absolute top-0 right-0 w-32 h-32 bg-[#3B82F6]/5 rounded-bl-full pointer-events-none" />
        
        {/* Title Indicator */}
        <div className="text-center mb-10 relative z-10">
          <span className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.2em] text-[#3B82F6] bg-[#3B82F6]/10 px-3 py-1.5 rounded-full inline-flex items-center gap-1.5 mb-4">
            <Sparkles className="w-3.5 h-3.5 text-[#3B82F6] animate-pulse" /> MobileHub Identity Access
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight font-heading">
            {isRegisterMode ? "Register Identity" : "Identity Verified Portal"}
          </h2>
          <p className="text-xs text-[#0F172A]/50 mt-2 font-semibold">
            {isRegisterMode ? "Register to lock custom order warranties securely." : "Unlock access with your verified security credentials."}
          </p>
        </div>

        {/* Action Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4 text-xs relative z-10 text-left">
          
          {isRegisterMode && (
            <div>
              <span className="block text-[#0F172A]/50 uppercase font-black mb-1.5 font-mono text-left">Full Name</span>
              <div className="relative">
                <input
                  type="text"
                  required
                  placeholder="e.g. Alistair Miller"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-[#F8FAFC] border border-[#0F172A]/10 rounded-xl pl-10 pr-4 py-3.5 text-[#0F172A] placeholder-[#0F172A]/30 focus:outline-none focus:border-[#3B82F6] transition-all font-semibold text-xs"
                />
                <User className="w-4 h-4 text-[#0F172A]/30 absolute left-3.5 top-4" />
              </div>
            </div>
          )}

          <div>
            <span className="block text-[#0F172A]/50 uppercase font-black mb-1.5 font-mono text-left">Mail Address</span>
            <div className="relative">
              <input
                type="email"
                required
                placeholder="e.g. resident@luxmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-[#F8FAFC] border border-[#0F172A]/10 rounded-xl pl-10 pr-4 py-3.5 text-[#0F172A] placeholder-[#0F172A]/30 focus:outline-none focus:border-[#3B82F6] transition-all font-semibold text-xs"
              />
              <Mail className="w-4 h-4 text-[#0F172A]/30 absolute left-3.5 top-4" />
            </div>
          </div>

          <div>
            <span className="block text-[#0F172A]/50 uppercase font-black mb-1.5 font-mono text-left">Secret Passcode</span>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required
                placeholder="••••••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-[#F8FAFC] border border-[#0F172A]/10 rounded-xl pl-10 pr-10 py-3.5 text-[#0F172A] placeholder-[#0F172A]/30 focus:outline-none focus:border-[#3B82F6] transition-all font-semibold text-xs"
              />
              <KeyRound className="w-4 h-4 text-[#0F172A]/30 absolute left-3.5 top-4" />
              
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-4 text-[#0F172A]/40 hover:text-[#0F172A]"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {error && (
            <div className="p-3 bg-red-50 border border-red-100 text-red-600 rounded-xl font-bold flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#0F172A] hover:bg-[#3B82F6] text-white py-4 rounded-full font-extrabold text-xs uppercase tracking-widest transition-all mt-4 flex items-center justify-center gap-2 shadow-md disabled:opacity-30"
          >
            <span>{loading ? "Authorizing node..." : isRegisterMode ? "Register Signature" : "Access Authorized Hub"}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Guest access details info */}
        <div className="mt-8 pt-6 border-t border-[#0F172A]/5 text-center text-[10px] text-[#0F172A]/40 font-mono font-bold leading-relaxed px-2">
          <span>COGNITIVE SIGNATURE KEY SYSTEM • AES-256</span>
          <div className="mt-2.5 flex flex-col gap-1 items-center justify-center">
            <div>
              <span>Admin: </span>
              <strong className="text-[#3B82F6]">admin@mobilehub.com</strong>
              <span> / </span>
              <strong className="text-[#3B82F6]">admin123</strong>
            </div>
            <div>
              <span>Customer: </span>
              <strong className="text-[#2563EB]">customer@mobilehub.com</strong>
              <span> / </span>
              <strong className="text-[#2563EB]">user123</strong>
            </div>
          </div>
        </div>

        {/* Change Mode Toggle */}
        <div className="mt-6 text-center text-xs font-bold">
          <button
            type="button"
            onClick={() => {
              setIsRegisterMode(!isRegisterMode);
              triggerToast(isRegisterMode ? "Switching to authorization login" : "Switching to registrative system core", "info");
            }}
            className="text-[#3B82F6] hover:text-[#0F172A] transition-colors uppercase tracking-wider font-heading"
          >
            {isRegisterMode ? "Already verified? Signature Sign In" : "Register new certified owner account"}
          </button>
        </div>

      </div>

    </div>
  );
}
