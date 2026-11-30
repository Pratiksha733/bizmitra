// src/components/home/HeroBanner.jsx
import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Sparkles, ShieldCheck, Truck, Clock, Star } from "lucide-react";

export default function HeroBanner() {
  return (
    <section
      style={{
        background: "var(--blush-pink)",
        color: "var(--text-main)",
        position: "relative",
        overflow: "hidden",
        padding: "3.5rem 0 4.5rem 0"
      }}
    >
      {/* Subtle Background Glows */}
      <div
        style={{
          position: "absolute",
          top: "-20%",
          right: "-10%",
          width: "500px",
          height: "500px",
          background: "radial-gradient(circle, rgba(196, 135, 146, 0.14) 0%, transparent 70%)",
          filter: "blur(60px)",
          pointerEvents: "none"
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: "-15%",
          left: "5%",
          width: "400px",
          height: "400px",
          background: "radial-gradient(circle, rgba(232, 197, 202, 0.35) 0%, transparent 70%)",
          filter: "blur(60px)",
          pointerEvents: "none"
        }}
      />

      <div className="container" style={{ position: "relative", zIndex: 2 }}>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
            gap: "3rem",
            alignItems: "center"
          }}
        >
          {/* Left Text Column */}
          <div>
            {/* Pill Tag */}
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                background: "rgba(196, 135, 146, 0.14)",
                border: "1px solid rgba(196, 135, 146, 0.35)",
                padding: "0.35rem 0.85rem",
                borderRadius: "var(--radius-full)",
                fontSize: "0.84rem",
                color: "var(--primary)",
                fontWeight: 700,
                marginBottom: "1.25rem"
              }}
            >
              <Sparkles size={15} />
              <span>Big Festive Carnival • Up to 60% OFF</span>
            </div>

            <h1
              style={{
                color: "var(--primary)",
                fontSize: "clamp(2.1rem, 4.5vw, 3.4rem)",
                fontWeight: 800,
                lineHeight: 1.15,
                letterSpacing: "-0.02em",
                marginBottom: "1rem"
              }}
            >
              Where Creativity <br />
              <span style={{ color: "var(--deep-burgundy)" }}>
                Meets Craftsmanship.
              </span>
            </h1>

            <p
              style={{
                fontSize: "1.05rem",
                lineHeight: 1.6,
                color: "var(--text-muted)",
                marginBottom: "2rem",
                maxWidth: "520px"
              }}
            >
              Discover unique handmade creations, artistic paintings, beautiful candles, accessories, and thoughtfully crafted products that make every moment special.
            </p>

            {/* CTAs */}
            <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem", marginBottom: "2.5rem" }}>
              <Link to="/shop" className="btn btn-primary btn-lg" style={{ fontWeight: 700 }}>
                <span>Shop Now</span>
                <ArrowRight size={18} />
              </Link>
              <Link
                to="/categories"
                className="btn btn-outline btn-lg"
                style={{
                  background: "#ffffff",
                  color: "var(--primary)",
                  borderColor: "var(--primary)"
                }}
              >
                <span>Explore Categories</span>
              </Link>
            </div>

            {/* Micro Highlights */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(3, 1fr)",
                gap: "1rem",
                borderTop: "1px solid rgba(85, 35, 51, 0.16)",
                paddingTop: "1.5rem"
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <Truck size={18} color="var(--primary)" />
                <span style={{ fontSize: "0.82rem", fontWeight: 600, color: "var(--text-main)" }}>
                  Free Express Delivery
                </span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <Clock size={18} color="var(--primary)" />
                <span style={{ fontSize: "0.82rem", fontWeight: 600, color: "var(--text-main)" }}>
                  7 Days Easy Return
                </span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <ShieldCheck size={18} color="var(--primary)" />
                <span style={{ fontSize: "0.82rem", fontWeight: 600, color: "var(--text-main)" }}>
                  100% Genuine Quality
                </span>
              </div>
            </div>
          </div>

          {/* Right Showcase Card */}
          <div style={{ position: "relative" }}>
            <div
              style={{
                background: "#ffffff",
                border: "1px solid var(--border)",
                borderRadius: "var(--radius-lg)",
                padding: "1.25rem",
                boxShadow: "var(--shadow-xl)",
                position: "relative"
              }}
            >
              <div
                style={{
                  position: "relative",
                  borderRadius: "var(--radius-md)",
                  overflow: "hidden",
                  height: "360px"
                }}
              >
                <img
                  src="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80"
                  alt="Featured Showcase"
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />

                {/* Floating Product Badge */}
                <div
                  style={{
                    position: "absolute",
                    bottom: "16px",
                    left: "16px",
                    right: "16px",
                    background: "rgba(85, 35, 51, 0.94)",
                    backdropFilter: "blur(8px)",
                    border: "1px solid rgba(255, 255, 255, 0.2)",
                    borderRadius: "var(--radius-md)",
                    padding: "0.85rem 1rem",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center"
                  }}
                >
                  <div>
                    <span style={{ fontSize: "0.72rem", color: "var(--soft-rose)", fontWeight: 700, textTransform: "uppercase" }}>
                      Featured Deal of the Day
                    </span>
                    <h3 style={{ fontSize: "0.95rem", color: "#fff", fontWeight: 700 }}>
                      Handmade Kundan Pearl Necklace Set
                    </h3>
                    <div style={{ display: "flex", alignItems: "center", gap: "6px", marginTop: "2px" }}>
                      <span style={{ fontWeight: 800, color: "var(--soft-rose)", fontSize: "1.1rem" }}>
                        ₹1,899
                      </span>
                      <span style={{ textDecoration: "line-through", color: "var(--soft-rose)", fontSize: "0.82rem" }}>
                        ₹2,499
                      </span>
                    </div>
                  </div>

                  <Link to="/product/25" className="btn btn-accent btn-sm">
                    View Deal
                  </Link>
                </div>
              </div>

              {/* Floating Social Proof Pill */}
              <div
                style={{
                  position: "absolute",
                  top: "-15px",
                  right: "-10px",
                  background: "#ffffff",
                  color: "var(--text-main)",
                  padding: "0.6rem 0.9rem",
                  borderRadius: "var(--radius-md)",
                  boxShadow: "var(--shadow-xl)",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px"
                }}
              >
                <div style={{ display: "flex", color: "#f59e0b" }}>
                  <Star size={16} fill="#f59e0b" />
                </div>
                <div>
                  <div style={{ fontSize: "0.82rem", fontWeight: 800, color: "var(--primary)" }}>
                    4.9 / 5 Rating
                  </div>
                  <div style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}>
                    from 50,000+ buyers
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
