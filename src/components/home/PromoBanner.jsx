// src/components/home/PromoBanner.jsx
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Sparkles, Timer, Copy, Check, ArrowRight, Tag } from "lucide-react";
import { useShop } from "../../context/ShopContext";

export default function PromoBanner() {
  const { showToast } = useShop();
  const [copied, setCopied] = useState(false);

  // Simulated live countdown timer
  const [timeLeft, setTimeLeft] = useState({
    hours: 14,
    minutes: 36,
    seconds: 45
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) {
          return { ...prev, seconds: prev.seconds - 1 };
        } else if (prev.minutes > 0) {
          return { ...prev, minutes: 59, seconds: 59 };
        } else if (prev.hours > 0) {
          return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        }
        return prev;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const handleCopyCode = (code) => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    showToast(`Coupon code ${code} copied!`, "success");
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <section style={{ padding: "2.5rem 0" }}>
      <div className="container">
        <div
          style={{
            background: "var(--deep-burgundy)",
            borderRadius: "var(--radius-lg)",
            overflow: "hidden",
            color: "#ffffff",
            padding: "3rem 2.5rem",
            position: "relative",
            boxShadow: "var(--shadow-xl)"
          }}
        >
          {/* Subtle Decorative Elements */}
          <div
            style={{
              position: "absolute",
              top: "-50px",
              right: "-50px",
              width: "250px",
              height: "250px",
              borderRadius: "50%",
              background: "rgba(196, 135, 146, 0.18)",
              filter: "blur(40px)",
              pointerEvents: "none"
            }}
          />

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
              gap: "2.5rem",
              alignItems: "center",
              position: "relative",
              zIndex: 2
            }}
          >
            {/* Left Content */}
            <div>
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  background: "rgba(255, 255, 255, 0.15)",
                  backdropFilter: "blur(4px)",
                  padding: "0.35rem 0.75rem",
                  borderRadius: "var(--radius-full)",
                  fontSize: "0.82rem",
                  fontWeight: 700,
                  marginBottom: "1rem"
                }}
              >
                <Tag size={14} color="var(--soft-rose)" />
                <span>EXCLUSIVE WEEKEND MEGA SALE</span>
              </div>

              <h2
                style={{
                  fontSize: "clamp(1.8rem, 3.2vw, 2.6rem)",
                  fontWeight: 800,
                  lineHeight: 1.2,
                  marginBottom: "0.85rem"
                }}
              >
                Save Flat 20% Extra On Handmade Accessories & Essentials
              </h2>

              <p style={{ color: "var(--blush-pink)", fontSize: "0.98rem", marginBottom: "1.75rem", maxWidth: "480px" }}>
                Use verified coupon code at checkout to unlock instant discounts. Valid across bestselling categories.
              </p>

              {/* Coupon Box & CTA */}
              <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "1rem" }}>
                <div
                  onClick={() => handleCopyCode("BIZMITRA20")}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "8px",
                    background: "rgba(0, 0, 0, 0.3)",
                    border: "2px dashed var(--soft-rose)",
                    padding: "0.65rem 1.2rem",
                    borderRadius: "var(--radius-md)",
                    cursor: "pointer",
                    userSelect: "none"
                  }}
                  title="Click to copy promo code"
                >
                  <span style={{ fontSize: "0.8rem", color: "var(--blush-pink)" }}>Coupon:</span>
                  <strong style={{ letterSpacing: "0.08em", color: "var(--soft-rose)", fontSize: "1.05rem" }}>
                    BIZMITRA20
                  </strong>
                  {copied ? <Check size={16} color="#10b981" /> : <Copy size={16} color="var(--soft-rose)" />}
                </div>

                <Link to="/shop?filter=sale" className="btn btn-accent btn-lg" style={{ fontWeight: 700 }}>
                  <span>Shop Mega Deals</span>
                  <ArrowRight size={17} />
                </Link>
              </div>
            </div>

            {/* Right: Countdown Timer Block */}
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
              <div
                style={{
                  background: "rgba(255, 255, 255, 0.08)",
                  border: "1px solid rgba(232, 197, 202, 0.28)",
                  backdropFilter: "blur(10px)",
                  borderRadius: "var(--radius-lg)",
                  padding: "1.75rem 2rem",
                  textAlign: "center",
                  maxWidth: "360px",
                  width: "100%"
                }}
              >
                <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "6px", fontSize: "0.85rem", fontWeight: 700, color: "var(--soft-rose)", marginBottom: "1rem" }}>
                  <Timer size={16} />
                  <span>DEAL EXPIRES IN</span>
                </div>

                {/* Countdown Grid */}
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "0.75rem" }}>
                  <div style={{ background: "#ffffff", color: "var(--primary)", padding: "0.75rem 0.5rem", borderRadius: "var(--radius-md)", textAlign: "center" }}>
                    <div style={{ fontSize: "1.75rem", fontWeight: 800, lineHeight: 1 }}>
                      {String(timeLeft.hours).padStart(2, "0")}
                    </div>
                    <div style={{ fontSize: "0.68rem", fontWeight: 700, color: "var(--text-muted)", marginTop: "4px" }}>
                      HOURS
                    </div>
                  </div>

                  <div style={{ background: "#ffffff", color: "var(--primary)", padding: "0.75rem 0.5rem", borderRadius: "var(--radius-md)", textAlign: "center" }}>
                    <div style={{ fontSize: "1.75rem", fontWeight: 800, lineHeight: 1 }}>
                      {String(timeLeft.minutes).padStart(2, "0")}
                    </div>
                    <div style={{ fontSize: "0.68rem", fontWeight: 700, color: "var(--text-muted)", marginTop: "4px" }}>
                      MINUTES
                    </div>
                  </div>

                  <div style={{ background: "#ffffff", color: "var(--primary)", padding: "0.75rem 0.5rem", borderRadius: "var(--radius-md)", textAlign: "center" }}>
                    <div style={{ fontSize: "1.75rem", fontWeight: 800, lineHeight: 1 }}>
                      {String(timeLeft.seconds).padStart(2, "0")}
                    </div>
                    <div style={{ fontSize: "0.68rem", fontWeight: 700, color: "var(--text-muted)", marginTop: "4px" }}>
                      SECONDS
                    </div>
                  </div>
                </div>

                <div style={{ fontSize: "0.78rem", color: "var(--blush-pink)", marginTop: "1rem" }}>
                  ⚡ Free shipping automatically unlocked at cart
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
