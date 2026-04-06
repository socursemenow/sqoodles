import { useState, useEffect, useRef } from "react";

// ─── Design System Tokens ───
const T = {
  color: {
    gold: "#C8920A", goldLight: "#F5C542", goldPale: "#FFF8E7", goldGlow: "rgba(245,197,66,0.15)",
    green: "#14301D", greenMid: "#1B4332", greenAccent: "#2D6A4F", greenLight: "#52B788",
    cream: "#FFFDF7", white: "#FFFFFF", dark: "#0A1A0D",
    text: "#1A1A1A", textMid: "#555", textLight: "#888",
  },
  font: { display: "'Georgia', 'Times New Roman', serif", body: "'Segoe UI', system-ui, -apple-system, sans-serif" },
  ease: { smooth: "cubic-bezier(0.25, 0.46, 0.45, 0.94)", out: "cubic-bezier(0.0, 0.0, 0.2, 1)" },
  radius: { sm: 6, md: 12, lg: 20 },
  shadow: { soft: "0 4px 24px rgba(0,0,0,0.06)", card: "0 8px 40px rgba(0,0,0,0.08)", glow: "0 0 60px rgba(245,197,66,0.2)" },
};

// ─── Hooks ───
function useReveal(threshold = 0.15) {
  const ref = useRef(null);
  const [v, setV] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setV(true); obs.unobserve(el); } }, { threshold });
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);
  return [ref, v];
}

// ─── Animated Components ───
const Reveal = ({ children, delay = 0, direction = "up", style = {} }) => {
  const [ref, vis] = useReveal(0.1);
  const t = { up: "translateY(48px)", down: "translateY(-48px)", left: "translateX(48px)", right: "translateX(-48px)", none: "none" };
  return <div ref={ref} style={{ transform: vis ? "none" : t[direction], opacity: vis ? 1 : 0, transition: `transform 0.9s ${T.ease.out} ${delay}s, opacity 0.9s ${T.ease.out} ${delay}s`, ...style }}>{children}</div>;
};

const Float = ({ children, amp = 12, dur = 6, d = 0, style = {} }) => {
  const [y, setY] = useState(0);
  useEffect(() => {
    let f; const s = performance.now();
    const run = (now) => { setY(Math.sin(((now - s) / 1000 + d) % dur / dur * Math.PI * 2) * amp); f = requestAnimationFrame(run); };
    f = requestAnimationFrame(run);
    return () => cancelAnimationFrame(f);
  }, [amp, dur, d]);
  return <div style={{ transform: `translateY(${y}px)`, ...style }}>{children}</div>;
};

const ScrollProgress = () => {
  const [p, setP] = useState(0);
  useEffect(() => {
    const h = () => setP(window.scrollY / (document.body.scrollHeight - window.innerHeight));
    window.addEventListener("scroll", h, { passive: true });
    return () => window.removeEventListener("scroll", h);
  }, []);
  return <div style={{ position: "fixed", top: 0, left: 0, width: `${p * 100}%`, height: 3, background: `linear-gradient(90deg, ${T.color.gold}, ${T.color.goldLight})`, zIndex: 200, transition: "width 0.1s linear" }} />;
};

const AnimStat = ({ value, suffix = "", label, delay = 0 }) => {
  const [ref, vis] = useReveal(0.2);
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!vis) return;
    const dur = 2000, s = performance.now();
    const timer = setTimeout(() => {
      const run = (now) => { const p = Math.min((now - s - delay * 1000) / dur, 1); setCount(Math.floor((1 - Math.pow(1 - p, 3)) * value)); if (p < 1) requestAnimationFrame(run); };
      requestAnimationFrame(run);
    }, delay * 1000);
    return () => clearTimeout(timer);
  }, [vis, value, delay]);
  return <div ref={ref} style={{ textAlign: "center" }}>
    <div style={{ fontSize: "clamp(36px, 6vw, 56px)", fontWeight: 300, fontFamily: T.font.display, color: T.color.goldLight, lineHeight: 1 }}>{vis ? count : 0}{suffix}</div>
    <div style={{ fontSize: 12, letterSpacing: 3, textTransform: "uppercase", color: "rgba(255,255,255,0.4)", marginTop: 8, fontFamily: T.font.body }}>{label}</div>
  </div>;
};

const HoverCard = ({ children, style = {} }) => {
  const [h, setH] = useState(false);
  return <div onMouseEnter={() => setH(true)} onMouseLeave={() => setH(false)} style={{
    background: T.color.white, borderRadius: T.radius.md, padding: 36,
    boxShadow: h ? T.shadow.card : T.shadow.soft, transform: h ? "translateY(-6px)" : "none",
    transition: `all 0.4s ${T.ease.smooth}`, border: `1px solid ${h ? "rgba(200,146,10,0.2)" : "rgba(0,0,0,0.04)"}`, ...style,
  }}>{children}</div>;
};

// ─── Typography ───
const Label = ({ children, light }) => (
  <div style={{ display: "inline-flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
    <div style={{ width: 32, height: 1, background: light ? "rgba(255,255,255,0.3)" : T.color.gold }} />
    <span style={{ fontSize: 11, fontWeight: 600, letterSpacing: 4, textTransform: "uppercase", fontFamily: T.font.body, color: light ? "rgba(255,255,255,0.45)" : T.color.textLight }}>{children}</span>
  </div>
);

const Heading = ({ children, light, style = {} }) => (
  <h2 style={{ fontSize: "clamp(32px, 5.5vw, 52px)", fontWeight: 300, lineHeight: 1.15, letterSpacing: -1, fontFamily: T.font.display, color: light ? T.color.white : T.color.green, margin: "0 0 20px 0", ...style }}>{children}</h2>
);

const P = ({ children, style = {} }) => (
  <p style={{ fontSize: 17, lineHeight: 1.85, fontWeight: 300, color: T.color.textMid, fontFamily: T.font.body, margin: "0 0 16px 0", ...style }}>{children}</p>
);

const Gold = ({ children }) => <span style={{ color: T.color.gold, fontWeight: 600 }}>{children}</span>;
const Bold = ({ children }) => <span style={{ fontWeight: 600, color: T.color.green }}>{children}</span>;

// ─── Logo ───
const Logo = ({ size = 60, glow = false }) => (
  <div style={{ position: "relative", display: "inline-flex" }}>
    {glow && <div style={{ position: "absolute", inset: -10, borderRadius: "50%", background: "radial-gradient(circle, rgba(245,197,66,0.25) 0%, transparent 70%)", filter: "blur(8px)" }} />}
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none" style={{ position: "relative" }}>
      <ellipse cx="50" cy="62" rx="32" ry="24" fill={T.color.gold} stroke={T.color.green} strokeWidth="3"/>
      <ellipse cx="50" cy="60" rx="30" ry="12" fill={T.color.goldLight} stroke={T.color.green} strokeWidth="2.5"/>
      <path d="M30 55 Q35 40 42 48 Q48 35 55 47 Q60 36 65 46 Q72 38 72 55" stroke={T.color.green} strokeWidth="3" fill={T.color.goldLight} strokeLinecap="round"/>
      <circle cx="72" cy="38" r="6" fill={T.color.greenLight} stroke={T.color.green} strokeWidth="2"/>
      <path d="M72 32 L74 26" stroke={T.color.green} strokeWidth="2" strokeLinecap="round"/>
      <path d="M39 68 Q41 72 44 68" stroke={T.color.green} strokeWidth="2.5" fill="none" strokeLinecap="round"/>
      <path d="M56 68 Q58 72 61 68" stroke={T.color.green} strokeWidth="2.5" fill="none" strokeLinecap="round"/>
      <path d="M42 77 Q50 83 58 77" stroke={T.color.green} strokeWidth="2.5" fill="none" strokeLinecap="round"/>
    </svg>
  </div>
);

// ─── MAIN APP ───
export default function App() {
  const [scrolled, setScrolled] = useState(false);
  const [heroOp, setHeroOp] = useState(1);

  useEffect(() => {
    const h = () => { setScrolled(window.scrollY > 60); setHeroOp(Math.max(0, 1 - window.scrollY / 600)); };
    window.addEventListener("scroll", h, { passive: true });
    return () => window.removeEventListener("scroll", h);
  }, []);

  const go = (id) => document.querySelector(id)?.scrollIntoView({ behavior: "smooth" });

  return (
    <div style={{ fontFamily: T.font.body, color: T.color.text, background: T.color.cream, overflowX: "hidden" }}>
      <ScrollProgress />

      {/* NAV */}
      <nav style={{
        position: "fixed", top: 0, left: 0, right: 0, zIndex: 150,
        background: scrolled ? "rgba(255,253,247,0.92)" : "transparent",
        backdropFilter: scrolled ? "blur(20px) saturate(1.4)" : "none",
        WebkitBackdropFilter: scrolled ? "blur(20px) saturate(1.4)" : "none",
        borderBottom: scrolled ? "1px solid rgba(200,146,10,0.1)" : "none",
        padding: scrolled ? "14px 28px" : "24px 28px",
        transition: `all 0.5s ${T.ease.smooth}`,
      }}>
        <div style={{ maxWidth: 1080, margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, cursor: "pointer" }} onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
            <Logo size={scrolled ? 32 : 40} />
            <span style={{ fontSize: scrolled ? 16 : 19, fontWeight: 500, letterSpacing: 2, fontFamily: T.font.body, color: scrolled ? T.color.green : T.color.white, transition: `all 0.5s ${T.ease.smooth}` }}>SQOODLES</span>
          </div>
          <div style={{ display: "flex", gap: 36, alignItems: "center" }}>
            {["Story", "Why Sqoodles", "Recognition", "Find Us"].map((label, i) => (
              <a key={i} onClick={() => go(["#story", "#why", "#award", "#contact"][i])} style={{
                fontSize: 11, fontWeight: 500, letterSpacing: 2.5, textTransform: "uppercase",
                color: scrolled ? T.color.textMid : "rgba(255,255,255,0.7)", cursor: "pointer", textDecoration: "none",
                transition: "color 0.3s", display: "var(--nav-display, none)",
              }}>{label}</a>
            ))}
            <a onClick={() => go("#contact")} style={{
              fontSize: 11, fontWeight: 600, letterSpacing: 2, textTransform: "uppercase",
              color: scrolled ? T.color.white : T.color.green,
              background: scrolled ? T.color.gold : "rgba(255,255,255,0.9)",
              padding: "10px 24px", borderRadius: 100, cursor: "pointer", textDecoration: "none",
              transition: `all 0.4s ${T.ease.smooth}`,
            }}>Order Now</a>
          </div>
        </div>
      </nav>

      {/* Add responsive CSS */}
      <style>{`
        @media (min-width: 768px) { a[style*="--nav-display"] { display: block !important; } }
        @keyframes marquee { 0% { transform: translateX(0); } 100% { transform: translateX(-33.33%); } }
        * { margin: 0; padding: 0; box-sizing: border-box; }
        html { scroll-behavior: smooth; }
        body { margin: 0; }
        ::selection { background: ${T.color.goldLight}; color: ${T.color.green}; }
      `}</style>

      {/* HERO */}
      <section style={{
        minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
        background: `linear-gradient(165deg, ${T.color.green} 0%, ${T.color.greenMid} 35%, ${T.color.dark} 100%)`,
        position: "relative", overflow: "hidden", padding: "140px 28px 100px",
      }}>
        <Float amp={20} dur={8} style={{ position: "absolute", top: "5%", right: "10%", opacity: 0.5 }}>
          <div style={{ width: 400, height: 400, borderRadius: "50%", background: "radial-gradient(circle, rgba(245,197,66,0.08) 0%, transparent 70%)" }} />
        </Float>
        <Float amp={15} dur={10} d={2} style={{ position: "absolute", bottom: "5%", left: "5%", opacity: 0.4 }}>
          <div style={{ width: 500, height: 500, borderRadius: "50%", background: "radial-gradient(circle, rgba(82,183,136,0.06) 0%, transparent 70%)" }} />
        </Float>
        <div style={{ position: "absolute", inset: 0, opacity: 0.03, backgroundImage: "linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)", backgroundSize: "80px 80px" }} />

        <div style={{ position: "relative", zIndex: 1, maxWidth: 740, textAlign: "center", opacity: heroOp, transform: `translateY(${(1 - heroOp) * -30}px)` }}>
          <Float amp={8} dur={5}><Logo size={80} glow /></Float>
          <div style={{ height: 32 }} />
          <Reveal><div style={{ fontSize: 12, fontWeight: 500, letterSpacing: 5, textTransform: "uppercase", color: T.color.goldLight, opacity: 0.6, marginBottom: 24 }}>Noodles Made with Squash</div></Reveal>
          <Reveal delay={0.15}>
            <h1 style={{ fontSize: "clamp(38px, 7vw, 68px)", fontWeight: 300, color: T.color.white, lineHeight: 1.1, margin: "0 0 28px 0", letterSpacing: -1.5, fontFamily: T.font.display }}>
              Say Goodbye to<br /><span style={{ fontWeight: 600, color: T.color.goldLight, fontStyle: "italic" }}>MSG-Heavy</span> Noodles
            </h1>
          </Reveal>
          <Reveal delay={0.3}>
            <p style={{ fontSize: "clamp(16px, 2.5vw, 20px)", color: "rgba(255,255,255,0.5)", fontWeight: 300, lineHeight: 1.7, maxWidth: 480, margin: "0 auto 44px" }}>
              Better for your body. Tastier for your buds.<br />Award-winning instant noodles from Calamba, Laguna.
            </p>
          </Reveal>
          <Reveal delay={0.45}>
            <div style={{ display: "flex", gap: 16, justifyContent: "center", flexWrap: "wrap" }}>
              <a onClick={() => go("#story")} style={{ padding: "16px 40px", background: `linear-gradient(135deg, ${T.color.gold}, ${T.color.goldLight})`, color: T.color.green, fontSize: 12, fontWeight: 700, letterSpacing: 2.5, textTransform: "uppercase", borderRadius: 100, cursor: "pointer", textDecoration: "none", boxShadow: T.shadow.glow }}>Discover Our Story</a>
              <a href="https://www.facebook.com/sqoodlesph" target="_blank" rel="noopener noreferrer" style={{ padding: "16px 40px", background: "rgba(255,255,255,0.05)", color: "rgba(255,255,255,0.6)", fontSize: 12, fontWeight: 500, letterSpacing: 2.5, textTransform: "uppercase", borderRadius: 100, cursor: "pointer", textDecoration: "none", border: "1px solid rgba(255,255,255,0.12)" }}>Visit Facebook</a>
            </div>
          </Reveal>
          <Reveal delay={0.8}>
            <div style={{ marginTop: 64, display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
              <div style={{ fontSize: 10, letterSpacing: 3, textTransform: "uppercase", color: "rgba(255,255,255,0.25)" }}>Scroll</div>
              <div style={{ width: 1, height: 40, background: "linear-gradient(to bottom, rgba(255,255,255,0.3), transparent)" }} />
            </div>
          </Reveal>
        </div>
      </section>

      {/* MARQUEE */}
      <div style={{ background: T.color.gold, padding: "16px 0", overflow: "hidden" }}>
        <div style={{ display: "flex", gap: 48, whiteSpace: "nowrap", animation: "marquee 20s linear infinite" }}>
          {[...Array(3)].map((_, i) => (
            <div key={i} style={{ display: "flex", gap: 48, flexShrink: 0 }}>
              {["No MSG", "Squash-Based", "Proudly Filipino", "Award-Winning", "Instant Convenience", "DA-Recognized", "Sqoodlicious"].map((t, j) => (
                <span key={j} style={{ fontSize: 12, fontWeight: 700, letterSpacing: 3, textTransform: "uppercase", color: T.color.green, opacity: 0.7 }}>{t} <span style={{ opacity: 0.3, margin: "0 8px" }}>●</span></span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* STORY */}
      <section id="story" style={{ background: T.color.cream, padding: "120px 28px" }}>
        <div style={{ maxWidth: 1080, margin: "0 auto" }}>
          <Reveal><Label>Our Story</Label></Reveal>
          <Reveal delay={0.1}><Heading>Where <span style={{ fontStyle: "italic", fontWeight: 600 }}>Squash</span> Meets Innovation</Heading></Reveal>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 56, marginTop: 40 }}>
            <Reveal delay={0.2}>
              <div>
                <P><Bold>Sqoodles</Bold> was born from a bold question: <em style={{ color: T.color.gold, fontStyle: "italic" }}>why can't instant noodles be both delicious and good for you?</em></P>
                <P>Created by young Filipino innovators from Calamba, Laguna, Sqoodles reimagines the everyday instant noodle by replacing conventional wheat-based noodles with noodles made from locally-sourced squash — a vegetable-forward approach to a beloved Filipino staple.</P>
                <P style={{ color: T.color.gold, fontFamily: T.font.display, fontSize: 20, fontStyle: "italic", fontWeight: 400, marginTop: 24, paddingLeft: 20, borderLeft: `3px solid ${T.color.goldLight}` }}>"Sq(uash) + N(oodles) = Sqoodles"</P>
              </div>
            </Reveal>
            <Reveal delay={0.35} direction="right">
              <div>
                <P>What began as an intercollegiate research project has blossomed into an award-winning brand recognized by the <Bold>Philippine Department of Agriculture</Bold> under the Young Farmers Challenge program.</P>
                <P>Every cup of Sqoodles represents a commitment to Filipino agriculture, healthier eating habits, and the belief that better food shouldn't mean sacrificing convenience or flavor. From farm to cup, Sqoodles is on a mission to transform how Filipinos enjoy instant noodles.</P>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* STATS */}
      <section style={{ background: `linear-gradient(135deg, ${T.color.greenMid}, ${T.color.dark})`, padding: "64px 28px" }}>
        <div style={{ maxWidth: 800, margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 32 }}>
          <AnimStat value={0} suffix="%" label="MSG Content" />
          <AnimStat value={100} suffix="%" label="Squash-Based" delay={0.2} />
          <AnimStat value={570} suffix="+" label="Community" delay={0.4} />
        </div>
      </section>

      {/* WHY */}
      <section id="why" style={{ background: T.color.white, padding: "120px 28px" }}>
        <div style={{ maxWidth: 1080, margin: "0 auto" }}>
          <div style={{ textAlign: "center", maxWidth: 600, margin: "0 auto 64px" }}>
            <Reveal><Label>The Difference</Label></Reveal>
            <Reveal delay={0.1}><Heading style={{ textAlign: "center" }}>Why Choose <span style={{ fontStyle: "italic", color: T.color.gold }}>Sqoodles</span></Heading></Reveal>
            <Reveal delay={0.2}><P style={{ textAlign: "center" }}>Not just another instant noodle. A healthier choice that doesn't compromise on taste or convenience.</P></Reveal>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 24 }}>
            {[
              { icon: "🚫", title: "Zero MSG", desc: "Flavored naturally without monosodium glutamate. A cleaner, guilt-free bowl every single time.", c: "#E74C3C" },
              { icon: "🎃", title: "Squash Noodles", desc: "Real squash in every strand — natural vitamins, fiber, and that signature golden color you'll love.", c: T.color.gold },
              { icon: "🌾", title: "Proudly Local", desc: "Sourced and crafted in Calamba, Laguna. Supporting Filipino farmers and homegrown agriculture.", c: T.color.greenLight },
              { icon: "⚡", title: "Cup Convenience", desc: "Just add hot water. Same instant format you know, reimagined with better-for-you ingredients.", c: "#3498DB" },
            ].map((card, i) => (
              <Reveal key={i} delay={0.1 + i * 0.12}>
                <HoverCard style={{ height: "100%", position: "relative", overflow: "hidden" }}>
                  <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: `linear-gradient(90deg, ${card.c}, transparent)` }} />
                  <div style={{ fontSize: 36, marginBottom: 20 }}>{card.icon}</div>
                  <h3 style={{ fontSize: 18, fontWeight: 600, color: T.color.green, margin: "0 0 12px 0", fontFamily: T.font.display }}>{card.title}</h3>
                  <P style={{ margin: 0, fontSize: 15 }}>{card.desc}</P>
                </HoverCard>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* AWARD */}
      <section id="award" style={{ background: `linear-gradient(170deg, ${T.color.green} 0%, ${T.color.dark} 100%)`, padding: "120px 28px", position: "relative", overflow: "hidden" }}>
        <Float amp={15} dur={9} style={{ position: "absolute", top: "10%", right: "5%", opacity: 0.3 }}>
          <div style={{ width: 300, height: 300, borderRadius: "50%", border: "1px solid rgba(245,197,66,0.08)" }} />
        </Float>
        <div style={{ maxWidth: 720, margin: "0 auto", textAlign: "center", position: "relative", zIndex: 1 }}>
          <Reveal><Label light>Recognition</Label></Reveal>
          <Reveal delay={0.1}><Heading light>Award-Winning <span style={{ fontStyle: "italic", color: T.color.goldLight }}>Innovation</span></Heading></Reveal>
          <Reveal delay={0.25}>
            <div style={{ marginTop: 48, padding: "56px 40px", background: "rgba(255,255,255,0.04)", borderRadius: T.radius.lg, border: "1px solid rgba(245,197,66,0.15)", backdropFilter: "blur(10px)", boxShadow: "0 20px 80px rgba(0,0,0,0.3)" }}>
              <Float amp={6} dur={4}>
                <div style={{ width: 72, height: 72, borderRadius: "50%", margin: "0 auto 28px", background: `linear-gradient(135deg, ${T.color.gold}, ${T.color.goldLight})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32, boxShadow: T.shadow.glow }}>🏆</div>
              </Float>
              <div style={{ fontSize: 13, letterSpacing: 4, textTransform: "uppercase", color: "rgba(255,255,255,0.4)", marginBottom: 12 }}>Department of Agriculture</div>
              <h3 style={{ fontSize: "clamp(24px, 4vw, 34px)", fontWeight: 400, fontFamily: T.font.display, color: T.color.goldLight, lineHeight: 1.3, margin: "0 0 8px 0" }}>Young Farmers Challenge 2025</h3>
              <div style={{ fontSize: 14, letterSpacing: 4, textTransform: "uppercase", color: "rgba(255,255,255,0.35)", fontWeight: 600 }}>Intercollegiate Awardee</div>
              <div style={{ margin: "32px auto 0", maxWidth: 480, paddingTop: 28, borderTop: "1px solid rgba(255,255,255,0.08)" }}>
                <P style={{ color: "rgba(255,255,255,0.5)", textAlign: "center", margin: 0 }}>Recognized by the Philippine Department of Agriculture for innovation in food technology and commitment to supporting local farming communities. The YFC program empowers young Filipino agripreneurs with financial grants, mentorship, and market linkages.</P>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* PRODUCT */}
      <section style={{ background: T.color.goldPale, padding: "120px 28px", position: "relative" }}>
        <div style={{ position: "absolute", inset: 0, opacity: 0.03, backgroundImage: `radial-gradient(${T.color.gold} 1px, transparent 1px)`, backgroundSize: "32px 32px" }} />
        <div style={{ maxWidth: 700, margin: "0 auto", textAlign: "center", position: "relative" }}>
          <Reveal><Label>The Product</Label></Reveal>
          <Reveal delay={0.1}><Heading style={{ textAlign: "center" }}>Instant Squash <span style={{ fontStyle: "italic", fontWeight: 600 }}>Noodles</span></Heading></Reveal>
          <Reveal delay={0.2}><P style={{ textAlign: "center", maxWidth: 520, margin: "0 auto 48px" }}>Packaged in a convenient cup format with specially crafted seasonings. Just add hot water, wait a few minutes, and enjoy a <Gold>Sqoodlicious</Gold> bowl of goodness.</P></Reveal>
          <Reveal delay={0.35}>
            <div style={{ display: "flex", gap: 16, justifyContent: "center", flexWrap: "wrap" }}>
              {["Cup Noodle Format", "Includes Seasonings", "Ready in Minutes", "No Preservatives"].map((t, i) => (
                <div key={i} style={{ padding: "12px 28px", borderRadius: 100, border: "1px solid rgba(200,146,10,0.3)", background: "rgba(255,255,255,0.6)", backdropFilter: "blur(4px)", fontSize: 13, fontWeight: 500, letterSpacing: 1, color: T.color.green }}>✦ {t}</div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* CONTACT */}
      <section id="contact" style={{ background: T.color.white, padding: "120px 28px" }}>
        <div style={{ maxWidth: 1080, margin: "0 auto" }}>
          <Reveal><Label>Get In Touch</Label></Reveal>
          <Reveal delay={0.1}><Heading>Find <span style={{ fontStyle: "italic", fontWeight: 600, color: T.color.gold }}>Sqoodles</span></Heading></Reveal>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 40, marginTop: 48 }}>
            <Reveal delay={0.15}>
              <div>
                <h3 style={{ fontSize: 12, fontWeight: 700, letterSpacing: 3, textTransform: "uppercase", color: T.color.textLight, margin: "0 0 20px 0" }}>Visit Us</h3>
                <P style={{ margin: 0 }}>Chipeco Avenue<br/>Calamba, Laguna<br/>Philippines 4027</P>
              </div>
            </Reveal>
            <Reveal delay={0.27}>
              <div>
                <h3 style={{ fontSize: 12, fontWeight: 700, letterSpacing: 3, textTransform: "uppercase", color: T.color.textLight, margin: "0 0 20px 0" }}>Reach Out</h3>
                <P style={{ margin: 0, lineHeight: 2.2 }}><Gold>Phone</Gold> — +63 963 661 8615<br/><Gold>Email</Gold> — sqoodlesph@gmail.com</P>
              </div>
            </Reveal>
            <Reveal delay={0.39}>
              <div>
                <h3 style={{ fontSize: 12, fontWeight: 700, letterSpacing: 3, textTransform: "uppercase", color: T.color.textLight, margin: "0 0 20px 0" }}>Follow Us</h3>
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  {[
                    { icon: "f", label: "Facebook", url: "https://www.facebook.com/sqoodlesph" },
                    { icon: "◎", label: "Instagram", url: "https://www.instagram.com/sqoodlesph" },
                    { icon: "♪", label: "TikTok", url: "https://www.tiktok.com/@sqoodlesph" },
                  ].map((s, i) => (
                    <a key={i} href={s.url} target="_blank" rel="noopener noreferrer" style={{ display: "flex", alignItems: "center", gap: 14, textDecoration: "none", padding: "10px 16px", borderRadius: T.radius.sm, background: T.color.goldPale, transition: `all 0.3s ${T.ease.smooth}` }}>
                      <div style={{ width: 36, height: 36, borderRadius: "50%", background: T.color.gold, display: "flex", alignItems: "center", justifyContent: "center", color: T.color.white, fontSize: 14, fontWeight: 700 }}>{s.icon}</div>
                      <div><div style={{ fontSize: 15, fontWeight: 500, color: T.color.green }}>{s.label}</div><div style={{ fontSize: 12, color: T.color.textLight }}>@sqoodlesph</div></div>
                    </a>
                  ))}
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer style={{ background: T.color.dark, padding: "56px 28px 40px", textAlign: "center", borderTop: `1px solid rgba(245,197,66,0.08)` }}>
        <Logo size={32} glow />
        <p style={{ fontSize: 13, color: "rgba(255,255,255,0.25)", marginTop: 20, fontWeight: 300, letterSpacing: 2 }}>SQOODLES — Noodles Made with Squash</p>
        <p style={{ fontSize: 11, color: "rgba(255,255,255,0.15)", marginTop: 8, letterSpacing: 1 }}>Calamba, Laguna, Philippines • DA Young Farmers Challenge 2025 Awardee</p>
        <div style={{ marginTop: 24, display: "flex", gap: 20, justifyContent: "center" }}>
          {[
            { label: "Facebook", url: "https://www.facebook.com/sqoodlesph" },
            { label: "Instagram", url: "https://www.instagram.com/sqoodlesph" },
            { label: "TikTok", url: "https://www.tiktok.com/@sqoodlesph" },
          ].map(s => (
            <a key={s.label} href={s.url} target="_blank" rel="noopener noreferrer" style={{ fontSize: 11, letterSpacing: 2, textTransform: "uppercase", color: "rgba(255,255,255,0.2)", textDecoration: "none" }}>{s.label}</a>
          ))}
        </div>
      </footer>
    </div>
  );
}