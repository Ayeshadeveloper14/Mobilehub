import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { 
  Wrench, ShieldCheck, Mail, MapPin, Phone,
  FileText, Calendar, ChevronDown, Send, ArrowRight, ArrowLeft
} from "lucide-react";
import axios from "axios";

export default function StaticPages({ pageId, onNavigate, triggerToast }) {
  
  // 1. SERVICES PAGE STATES
  const [tradeValue, setTradeValue] = useState("500");

  // 2. BLOG PAGE STATES
  const [articles, setArticles] = useState([]);
  const [activeArticle, setActiveArticle] = useState(null);
  const [loadingBlog, setLoadingBlog] = useState(false);

  // 3. FAQ STRETCHERS
  const [activeFaq, setActiveFaq] = useState(null);

  // 4. CONTACT FORM INPUTS
  const [cName, setCName] = useState("");
  const [cEmail, setCEmail] = useState("");
  const [cMsg, setCMsg] = useState("");
  const [sendingTicket, setSendingTicket] = useState(false);

  useEffect(() => {
    if (pageId === "blog") {
      setLoadingBlog(true);
      axios.get("/api/articles")
        .then((res) => {
          const data = res.data;
          if (Array.isArray(data)) setArticles(data);
          setLoadingBlog(false);
        })
        .catch(err => {
          console.error(err);
          setLoadingBlog(false);
        });
    }
  }, [pageId]);

  const handleContactSubmit = (e) => {
    e.preventDefault();
    if (!cName || !cEmail || !cMsg) {
      triggerToast("Complete ticket form variables", "error");
      return;
    }

    setSendingTicket(true);
    setTimeout(() => {
      triggerToast("Support ticket dispatch confirmation! We will respond under 10 hours.", "success");
      setCName("");
      setCEmail("");
      setCMsg("");
      setSendingTicket(false);
    }, 1200);
  };

  return (
    <div className="max-w-7xl mx-auto px-6 lg:px-10 py-10 py-16 bg-[#F8FAFC] min-h-screen text-left">
      
      {/* ==========================================
          CASE A: CORE SERVICES REPAIR & TRADE IN
          ========================================== */}
      {pageId === "services" && (
        <div className="flex flex-col gap-10 md:gap-16" id="services-page text-left">
          <div className="relative bg-white border border-[#0F172A]/5 p-8 sm:p-12 rounded-[2rem] shadow-sm overflow-hidden luxury-grid text-left">
            <div className="absolute top-0 right-0 w-48 h-48 bg-[#06B6D4]/5 rounded-bl-full pointer-events-none" />
            <div className="max-w-2xl relative z-10 text-left">
              <span className="text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-[#06B6D4] text-left">Care & Upgrades</span>
              <h2 className="text-3xl sm:text-5xl font-extrabold text-[#0F172A] mt-2 tracking-tight font-heading text-left">
                Concierge Care & Trade-Ins.
              </h2>
              <p className="text-xs sm:text-sm text-[#0F172A]/50 mt-1 font-semibold leading-relaxed text-left">
                Ensure prolonged lifetimes of your premium flagships. We provide sealed fluid mechanical repairs, display vacuum calibrations, and competitive trade-in credits back to your ledger.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start text-left">
            
            {/* Repair services */}
            <div className="bg-white border border-[#0F172A]/5 p-6 sm:p-8 rounded-[2rem] shadow-sm text-left animate-premium-fade">
              <h3 className="text-sm font-extrabold text-[#0F172A] uppercase tracking-wider mb-6 flex items-center gap-2 font-heading text-left">
                <Wrench className="w-5 h-5 text-[#3B82F6]" /> Authorized Original Repairs
              </h3>
              <p className="text-[#0F172A]/50 text-xs leading-relaxed font-semibold mb-6 text-left">
                Our technicians carry out repairs utilizing verified components under vacuum-sealed environments. Physical liquid barriers and warranties are fully restored upon assembly.
              </p>
              
              <div className="flex flex-col gap-3 text-left">
                {[
                  { title: "AMOLED Retinal Solder", details: "Fits original responsive glass matrices.", speed: "1-2 Hour Quick window" },
                  { title: "Pure Lithium Cell Swap", details: "Calibrates extreme capacity lithium cycles.", speed: "30 Mins Express" },
                  { title: "Multi-Lens Housing Calibrations", details: "Zeiss / Leica camera seals protection.", speed: "1 Day Secure turnaround" }
                ].map((s, idx) => (
                  <div key={idx} className="bg-[#F8FAFC]/55 p-4 rounded-2xl border border-[#0F172A]/3 flex justify-between items-center text-xs text-left">
                    <div className="text-left">
                      <h4 className="font-extrabold text-[#0F172A] text-left">{s.title}</h4>
                      <p className="text-[#0F172A]/50 mt-0.5 font-semibold text-[11px] leading-relaxed text-left">{s.details}</p>
                    </div>
                    <span className="text-[9px] bg-[#3B82F6]/10 text-[#3B82F6] py-1 px-2.5 rounded-lg border border-[#3B82F6]/10 font-bold font-mono">{s.speed}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Interactive trade-in calculator */}
            <div className="bg-white border border-[#0F172A]/5 p-6 sm:p-8 rounded-[2rem] shadow-sm text-left">
              <h3 className="text-sm font-extrabold text-[#0F172A] uppercase tracking-wider mb-6 flex items-center gap-2 font-heading text-left">
                <ShieldCheck className="w-5 h-5 text-[#10B981]" /> Circular Trade-In Appraisal
              </h3>
              <p className="text-[#0F172A]/50 text-xs leading-relaxed font-semibold mb-6 text-left">
                Recycle aging handheld electronics. Check approximate values instantly, and trade your device to receive instant store credit vouchers on premium drop listings.
              </p>
              
              <div className="flex flex-col gap-5 text-xs text-left">
                <div className="flex flex-col gap-1.5 font-semibold text-left">
                  <span className="text-left">Isolate Your Smartphone Generation</span>
                  <select 
                    onChange={(e) => setTradeValue(e.target.value)}
                    className="bg-[#F8FAFC] border border-[#0F172A]/10 text-xs p-3.5 rounded-xl font-bold focus:outline-none focus:border-[#3B82F6]"
                  >
                    <option value="600">iPhone 14 Pro Max (Pristine condition)</option>
                    <option value="480">Samsung Galaxy S23 Ultra (Normal condition)</option>
                    <option value="320">Xiaomi 13 Pro (Light signs of use)</option>
                    <option value="150">Aging flagship or cracked assembly (Minimum value)</option>
                  </select>
                </div>

                <div className="bg-[#10B981]/10 text-[#10B981] p-6 rounded-2xl border border-[#10B981]/15 text-center">
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider block">Estimated Ledger Cash Voucher</span>
                  <span className="text-3xl font-mono font-black block mt-2">${tradeValue} Max Credit</span>
                  <span className="text-[10px] block mt-1 font-sans font-bold">Standard replacement credit locked for 30 days.</span>
                </div>

                <button 
                  onClick={() => onNavigate("contact")}
                  className="w-full bg-[#0F172A] hover:bg-[#3B82F6] text-white py-3.5 rounded-full font-extrabold text-xs uppercase tracking-widest font-heading transition-colors"
                >
                  Schedule Appraisal shipment
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* ==========================================
          CASE B: NEWSROOM BLOG ARTICLES
          ========================================== */}
      {pageId === "blog" && (
        <div className="flex flex-col gap-10 text-left" id="tech-blog-newsroom">
          
          {!activeArticle ? (
            <React.Fragment>
              <div className="relative bg-white border border-[#0F172A]/5 p-8 sm:p-12 rounded-[2rem] shadow-sm overflow-hidden luxury-grid text-left">
                <div className="absolute top-0 right-0 w-48 h-48 bg-[#3B82F6]/5 rounded-bl-full pointer-events-none" />
                <div className="max-w-2xl relative z-10 text-left">
                  <span className="text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-[#3B82F6] text-left">Tech Journal</span>
                  <h2 className="text-3xl sm:text-5xl font-extrabold text-[#0F172A] mt-2 tracking-tight font-heading text-left font-medium">
                    The Modern Newsroom.
                  </h2>
                  <p className="text-xs sm:text-sm text-[#0F172A]/50 mt-1 font-semibold leading-relaxed text-left">
                    Read specs logs, market telemetry diagnostics, silicon architecture reviews, and luxury phone release schedules drafted by our engineers.
                  </p>
                </div>
              </div>

              {loadingBlog ? (
                <p className="text-xs text-[#0F172A]/40 font-mono italic text-left">Querying news files...</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-left">
                  {articles.map((art) => (
                    <div 
                      key={art.id}
                      onClick={() => setActiveArticle(art)}
                      className="bg-white border border-[#0F172A]/5 hover:border-[#3B82F6]/25 rounded-[24px] p-5 flex flex-col justify-between cursor-pointer transition-all duration-300 group shadow-sm text-left animate-premium-fade"
                    >
                      <div className="text-left">
                        {/* Image banner mock */}
                        <div className="h-40 rounded-xl mb-4 bg-[#F8FAFC] border border-[#0F172A]/3 flex items-center justify-center p-3 relative overflow-hidden">
                          <FileText className="w-10 h-10 text-[#3B82F6]/25 group-hover:scale-105 transition-transform" />
                        </div>

                        <div className="flex items-center gap-2 text-[10px] font-mono font-bold text-[#0F172A]/45 uppercase mb-2 text-left">
                          <Calendar className="w-3 h-3" />
                          <span>{new Date(art.createdAt).toLocaleDateString()}</span>
                        </div>

                        <h3 className="font-extrabold text-xs sm:text-sm text-[#0F172A] group-hover:text-[#3B82F6] transition-colors leading-tight font-heading text-left">
                          {art.title}
                        </h3>

                        <p className="text-[11px] text-[#0F172A]/50 mt-2 line-clamp-3 leading-relaxed font-semibold text-left">
                          {art.content}
                        </p>
                      </div>

                      <div className="mt-5 pt-3 border-t border-[#0F172A]/5 flex items-center justify-between text-[10px] font-mono font-bold text-[#3B82F6] uppercase text-left">
                        <span>Read complete log</span>
                        <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </React.Fragment>
          ) : (
            <div className="bg-white border border-[#0F172A]/5 p-6 sm:p-10 rounded-[2rem] shadow-sm max-w-3xl mx-auto text-xs font-semibold leading-relaxed animate-premium-fade text-left">
              <button 
                onClick={() => setActiveArticle(null)}
                className="inline-flex items-center gap-1.5 text-[10px] font-bold text-[#3B82F6] uppercase tracking-wider mb-6 hover:underline font-bold"
              >
                <ArrowLeft className="w-4 h-4" /> <span>Back to Newsroom</span>
              </button>

              <div className="flex items-center gap-2 text-[10px] font-mono font-bold text-[#0F172A]/40 uppercase mb-2 text-left">
                <Calendar className="w-3.5 h-3.5" />
                <span>Published {new Date(activeArticle.createdAt).toLocaleDateString()} by MobileHub Media</span>
              </div>

              <h1 className="text-xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight font-heading leading-tight mb-6 text-left">
                {activeArticle.title}
              </h1>

              <div className="p-4 bg-[#F8FAFC] rounded-2xl border border-[#0F172A]/5 text-[#0F172A]/60 italic font-medium mb-6 text-left">
                "In-Depth tech specs coverage evaluating processor benchmarks, wireless nodes bandwidth, and CMOS resolution details."
              </div>

              <div className="text-[#0F172A]/70 text-sm flex flex-col gap-4 font-medium leading-relaxed text-left">
                <p>{activeArticle.content}</p>
                <p>
                  Sustaining perfect digital infrastructure in 2026 relies on transparent design guidelines. Whether analyzing optical sensor sizes or local hardware clock refresh capabilities, our engineering teams are dedicated to logging objective and un-compromised diagnostic reviews.
                </p>
              </div>

              <div className="mt-10 pt-6 border-t border-[#0F172A]/5 text-left">
                <p className="text-[10px] font-mono font-bold text-[#0F172A]/30 uppercase tracking-widest text-left">MobileHub global communication node. All rights conserved.</p>
              </div>
            </div>
          )}

        </div>
      )}

      {/* ==========================================
          CASE C: FAQ ACCORDIONS LIST
          ========================================== */}
      {pageId === "faq" && (
        <div className="max-w-4xl mx-auto flex flex-col gap-10 text-left animate-premium-fade" id="faqs-list">
          <div className="relative bg-white border border-[#0F172A]/5 p-8 sm:p-12 rounded-[2rem] shadow-sm overflow-hidden luxury-grid text-left">
            <div className="absolute top-0 right-0 w-48 h-48 bg-[#3B82F6]/5 rounded-bl-full pointer-events-none" />
            <div className="text-left">
              <span className="text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-[#3B82F6] text-left">Support System</span>
              <h2 className="text-3xl sm:text-5xl font-extrabold text-[#0F172A] mt-2 tracking-tight font-heading text-left">
                Frequently Queried Matrix.
              </h2>
            </div>
          </div>

          <div className="flex flex-col gap-3 text-left">
            {[
              {
                q: "What warranty rules accompany sealed deliveries?",
                a: "Each transaction is backed by our direct 2-Year Sealed Warranty standard. In case of unexpected soft/hard failure parameters, components are recalibrated or replaced securely within 3 days without carrier network constraints."
              },
              {
                q: "Are the devices globally unlocked and carrier certified?",
                a: "Yes. All inventory smartphones are completely factory unlocked with pristine operating systems. They offer global eSIM / hybrid SIM compatibility across all continents."
              },
              {
                q: "What is your typical shipping trajectory?",
                a: "We process shipments within 4 hours. Packages are vacuum sealed, insured, tracked, and dispatched via express air mail to settle arrival within 24-48 hours globally."
              },
              {
                q: "How does your circular trade-in appraisal voucher serve client accounts?",
                a: "We evaluate older cellular models using objective condition benchmarks. The appraisal value is logged onto your account ledger immediately, serving as store credit drops."
              },
              {
                q: "Can I cancel customized orders or request refunds?",
                a: "Our priority is perfect client assurance. Within 30 days of shipment touchdown, you can request full refunds on standard unopened hardware packages through our repair ticket panels."
              }
            ].map((faq, idx) => {
              const isExpanded = activeFaq === idx;
              return (
                <div 
                  key={idx}
                  className="bg-white border border-[#0F172A]/5 overflow-hidden rounded-[20px] transition-all duration-300 text-left"
                >
                  <button
                    onClick={() => setActiveFaq(isExpanded ? null : idx)}
                    className="w-full flex items-center justify-between p-6 hover:bg-[#F8FAFC] transition-colors leading-relaxed text-xs sm:text-sm font-extrabold text-[#0F172A] text-left focus:outline-none"
                    type="button"
                  >
                    <span className="font-heading pr-4 text-left">{faq.q}</span>
                    <ChevronDown className={`w-4 h-4 text-[#0F172A]/40 transition-transform shrink-0 ${isExpanded ? "rotate-180 text-[#3B82F6]" : ""}`} />
                  </button>

                  {isExpanded && (
                    <div className="p-6 pt-0 border-t border-[#0F172A]/3 text-xs leading-relaxed text-[#0F172A]/60 font-semibold text-left bg-[#F8FAFC]/50 animate-premium-fade">
                      <p className="text-left">{faq.a}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ==========================================
          CASE D: ABOUT HERITAGE PAGE
          ========================================== */}
      {pageId === "about" && (
        <div className="flex flex-col gap-10 md:gap-16 text-left animate-premium-fade" id="heritage-and-standards">
          <div className="relative bg-[#0F172A] text-white p-8 sm:p-12 md:p-16 rounded-[2.5rem] shadow-xl overflow-hidden text-left">
            <div className="absolute inset-0 dotted-pattern opacity-[0.06] pointer-events-none" />
            <div className="text-left">
              <span className="text-[10px] font-mono font-bold uppercase tracking-[0.25em] text-[#06B6D4] block text-left">Corporate Heritage</span>
              <h2 className="text-3xl sm:text-5xl font-extrabold text-white mt-1.5 tracking-tight font-heading leading-none text-left">
                MobileHub Heritage Story.
              </h2>
              <p className="text-xs sm:text-sm text-white/50 max-w-xl mt-4 leading-relaxed font-normal text-left">
                Forging the standardized web interface blueprint for smartphone procurement. Built in 2026 to offer clean, un-compromised mobile transactions.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 text-xs text-left leading-relaxed font-semibold">
            <div className="flex flex-col gap-4 text-left">
              <h3 className="text-sm font-extrabold text-[#0F172A] uppercase tracking-tight font-heading text-left">✦ The Unlocked Standard</h3>
              <p className="text-[#0F172A]/70 text-left">
                In an era dominated by complex carrier network bindings and bloatware lock-ins, we saw the need for an uncompromised distribution channel. Unlocked smartphones represent freedom, device ownership, and flexibility.
              </p>
              <p className="text-[#0F172A]/70 text-left">
                To realize this vision, our systems bypass commercial carrier intermediaries. Each device drop in our collection is configured directly with clean factory blueprints.
              </p>
            </div>

            <div className="flex flex-col gap-4 text-left">
              <h3 className="text-sm font-extrabold text-[#0F172A] uppercase tracking-tight font-heading text-left">✦ Pristine Customer Concierge</h3>
              <p className="text-[#0F172A]/70 text-left font-medium">
                E-commerce should carry the same prestige as picking a masterpiece from design labs. We established sealed shipping standards, automatic multi-year replacement warrants, and responsive interactive specs comparisons to achieve absolute purchaser confidence.
              </p>
              <div className="p-4.5 bg-white border border-[#0F172A]/5 rounded-2xl text-[10px] font-mono text-[#3B82F6] flex items-center gap-3 text-left">
                <ShieldCheck className="w-5 h-5 shrink-0 text-[#10B981]" />
                <span className="text-left">Authorized Distribution partner certified under 2026 global telecommunication laws.</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==========================================
          CASE E: CONTACT TICKET CENTER
          ========================================== */}
      {pageId === "contact" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start text-left" id="contact-hub-matrix">
          
          <div className="lg:col-span-5 text-left flex flex-col gap-6">
            <span className="text-[10px] font-mono font-bold uppercase tracking-[0.25em] text-[#3B82F6] text-left">Connect Terminal</span>
            <h2 className="text-3xl sm:text-5xl font-extrabold text-[#0F172A] tracking-tight font-heading leading-tight text-left">
              Get in Touch.
            </h2>
            <p className="text-xs sm:text-sm text-[#0F172A]/50 font-semibold leading-relaxed text-left">
              Have technical queries about processor cores, camera filters, or warranty registrations? Dispatch a concierge support ticket. Our team responds under 10 hours guaranteed.
            </p>

            <div className="flex flex-col gap-4 mt-4 text-xs font-bold text-[#0F172A]/85 text-left">
              <div className="flex items-center gap-3 p-4 bg-white border border-[#0F172A]/5 rounded-2xl text-left">
                <Mail className="w-4.5 h-4.5 text-[#3B82F6]" />
                <div className="text-left">
                  <span className="text-[9px] uppercase font-mono text-[#0F172A]/40 block text-left">Digital Address mail</span>
                  <span className="text-left">concierge@mobilehub.luxury</span>
                </div>
              </div>

              <div className="flex items-center gap-3 p-4 bg-white border border-[#0F172A]/5 rounded-2xl text-left">
                <Phone className="w-4.5 h-4.5 text-[#06B6D4]" />
                <div className="text-left">
                  <span className="text-[9px] uppercase font-mono text-[#0F172A]/40 block text-left">Direct voice line</span>
                  <span className="text-left font-bold">+1 (800) MOBILE-HUB</span>
                </div>
              </div>

              <div className="flex items-center gap-3 p-4 bg-white border border-[#0F172A]/5 rounded-2xl text-left">
                <MapPin className="w-4.5 h-4.5 text-[#10B981]" />
                <div className="text-left">
                  <span className="text-[9px] uppercase font-mono text-[#0F172A]/40 block text-left">HQ Operations Base</span>
                  <span className="text-left">5th Avenue, Manhattan, NY</span>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 bg-white border border-[#0F172A]/5 p-6 sm:p-10 rounded-[2rem] shadow-sm text-left">
            <h3 className="text-sm font-extrabold text-[#0F172A] uppercase tracking-wider mb-6 font-heading flex items-center gap-2 text-left">
              <Send className="w-4 h-4 text-[#3B82F6]" />
              <span className="text-left">Log secure support ticket</span>
            </h3>

            <form onSubmit={handleContactSubmit} className="flex flex-col gap-4.5 text-xs font-semibold text-left">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left">
                <div className="text-left">
                  <span className="block text-[#0F172A]/40 uppercase text-[9px] font-mono font-bold mb-1.5 text-left">Your name</span>
                  <input 
                    type="text" required placeholder="e.g. David Sterling" value={cName} onChange={(e) => setCName(e.target.value)}
                    className="w-full bg-[#F8FAFC]/55 border border-[#0F172A]/10 py-3 px-4 rounded-xl focus:outline-none focus:border-[#3B82F6] text-xs"
                  />
                </div>
                <div className="text-left">
                  <span className="block text-[#0F172A]/40 uppercase text-[9px] font-mono font-bold mb-1.5 text-left">Mail Address</span>
                  <input 
                    type="email" required placeholder="e.g. client@luxmail.com" value={cEmail} onChange={(e) => setCEmail(e.target.value)}
                    className="w-full bg-[#F8FAFC]/55 border border-[#0F172A]/10 py-3 px-4 rounded-xl focus:outline-none focus:border-[#3B82F6] text-xs"
                  />
                </div>
              </div>

              <div className="text-left">
                <span className="block text-[#0F172A]/40 uppercase text-[9px] font-mono font-bold mb-1.5 text-left">Ticket Remarks</span>
                <textarea 
                  required rows={4} placeholder="Summarize your hardware appraise, display repair support or checkout question..." value={cMsg} onChange={(e) => setCMsg(e.target.value)}
                  className="w-full bg-[#F8FAFC]/55 border border-[#0F172A]/10 p-3.5 rounded-xl text-xs text-[#0F172A] focus:outline-none focus:border-[#3B82F6]"
                />
              </div>

              <button
                type="submit"
                disabled={sendingTicket}
                className="bg-[#0F172A] hover:bg-[#3B82F6] text-white py-3.5 px-8 rounded-full text-xs font-extrabold tracking-widest uppercase font-heading self-start flex items-center gap-2 shadow-md disabled:opacity-30"
              >
                <span>{sendingTicket ? "LOGGING TICKET..." : "DISPATCH SUPPORT TICKET"}</span>
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>

        </div>
      )}

    </div>
  );
}
