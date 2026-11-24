// src/pages/AboutPage.jsx
import React from "react";
import { Link } from "react-router-dom";
import { 
  ShoppingBag, 
  ShieldCheck, 
  Truck, 
  Users, 
  Award, 
  Sparkles, 
  ArrowRight,
  HeartHandshake
} from "lucide-react";

export default function AboutPage() {
  return (
    <div style={{ background: "var(--bg-main)", minHeight: "85vh", paddingBottom: "4rem" }}>
      {/* Hero Header */}
      <section
        style={{
          background: "var(--deep-burgundy)",
          color: "#ffffff",
          padding: "4rem 0 5rem 0",
          textAlign: "center",
          position: "relative"
        }}
      >
        <div className="container" style={{ maxWidth: "800px" }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              background: "rgba(196, 135, 146, 0.15)",
              border: "1px solid rgba(196, 135, 146, 0.3)",
              padding: "0.35rem 0.85rem",
              borderRadius: "var(--radius-full)",
              fontSize: "0.85rem",
              color: "var(--accent)",
              fontWeight: 700,
              marginBottom: "1rem"
            }}
          >
            <Sparkles size={16} />
            <span>OUR STORY & VALUES</span>
          </div>

          <h1 style={{ fontSize: "clamp(2.2rem, 4vw, 3.2rem)", fontWeight: 800, marginBottom: "1rem", lineHeight: 1.15 }}>
            Empowering Modern Commerce Across India
          </h1>
          <p style={{ fontSize: "1.1rem", color: "#E8C5CA", lineHeight: 1.6 }}>
            At <strong>BizMitra</strong>, we live by a singular promise: <em>Everything You Need, All in One Place.</em> We bring together certified electronics, fashion trends, premium home appliances, and daily essentials under one trusted digital roof.
          </p>
        </div>
      </section>

      {/* Stats Counter Bar */}
      <div className="container" style={{ marginTop: "-2.5rem", position: "relative", zIndex: 10 }}>
        <div
          style={{
            background: "#ffffff",
            borderRadius: "var(--radius-lg)",
            border: "1px solid var(--border)",
            boxShadow: "var(--shadow-lg)",
            padding: "2rem",
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            gap: "1.5rem",
            textAlign: "center"
          }}
        >
          <div>
            <div style={{ fontSize: "2.2rem", fontWeight: 800, color: "var(--primary)" }}>50,000+</div>
            <div style={{ fontSize: "0.88rem", fontWeight: 600, color: "var(--text-muted)", marginTop: "4px" }}>
              Delighted Shoppers
            </div>
          </div>
          <div>
            <div style={{ fontSize: "2.2rem", fontWeight: 800, color: "var(--accent)" }}>10,000+</div>
            <div style={{ fontSize: "0.88rem", fontWeight: 600, color: "var(--text-muted)", marginTop: "4px" }}>
              Verified Products
            </div>
          </div>
          <div>
            <div style={{ fontSize: "2.2rem", fontWeight: 800, color: "var(--primary)" }}>99.4%</div>
            <div style={{ fontSize: "0.88rem", fontWeight: 600, color: "var(--text-muted)", marginTop: "4px" }}>
              On-Time Express Dispatch
            </div>
          </div>
          <div>
            <div style={{ fontSize: "2.2rem", fontWeight: 800, color: "var(--accent)" }}>4.9 / 5</div>
            <div style={{ fontSize: "0.88rem", fontWeight: 600, color: "var(--text-muted)", marginTop: "4px" }}>
              Customer Satisfaction Score
            </div>
          </div>
        </div>
      </div>

      {/* Mission & Brand Narrative */}
      <section style={{ padding: "4rem 0" }}>
        <div className="container">
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "3rem", alignItems: "center" }}>
            <div>
              <span className="section-tag">WHO WE ARE</span>
              <h2 style={{ fontSize: "2.1rem", fontWeight: 800, color: "var(--primary)", lineHeight: 1.25, marginBottom: "1.25rem" }}>
                Built on Trust, Efficiency & Uncompromising Quality
              </h2>
              <p style={{ color: "var(--text-main)", fontSize: "0.98rem", lineHeight: 1.7, marginBottom: "1.25rem" }}>
                Founded with a mission to eliminate fragmented online shopping experiences, <strong>BizMitra</strong> (meaning <em>"Your Commerce Friend"</em>) connects Indian households and enterprises directly with authenticated manufacturers, premium lifestyle brands, and certified local artisans.
              </p>
              <p style={{ color: "var(--text-muted)", fontSize: "0.95rem", lineHeight: 1.7, marginBottom: "1.75rem" }}>
                Whether you are setting up a state-of-the-art home barista station, equipping your workspace with ergonomic accessories, or curating your seasonal wardrobe, our platform ensures authentic products, transparent pricing, and rapid delivery right to your door.
              </p>

              <Link to="/shop" className="btn btn-primary btn-lg">
                <span>Explore Our Catalogue</span>
                <ArrowRight size={18} />
              </Link>
            </div>

            <div style={{ position: "relative" }}>
              <div
                style={{
                  borderRadius: "var(--radius-lg)",
                  overflow: "hidden",
                  boxShadow: "var(--shadow-xl)",
                  border: "1px solid var(--border)",
                  height: "400px"
                }}
              >
                <img
                  src="https://images.unsplash.com/photo-1556740758-90de374c12ad?w=800&auto=format&fit=crop&q=80"
                  alt="BizMitra Fulfillment Operations"
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Pillars */}
      <section style={{ padding: "3rem 0 4rem 0" }}>
        <div className="container">
          <div className="section-title-wrap" style={{ textAlign: "center", display: "block" }}>
            <span className="section-tag">THE BIZMITRA PROMISE</span>
            <h2 className="section-title">What Sets BizMitra Apart</h2>
            <p className="section-desc" style={{ maxWidth: "600px", margin: "0.5rem auto 0 auto" }}>
              Our customer-first architecture ensures reliability across every single touchpoint.
            </p>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "1.75rem", marginTop: "2.5rem" }}>
            <div style={{ background: "#ffffff", padding: "2rem", borderRadius: "var(--radius-lg)", border: "1px solid var(--border)", boxShadow: "var(--shadow-sm)" }}>
              <div style={{ width: "52px", height: "52px", borderRadius: "12px", background: "var(--primary-subtle)", color: "var(--primary)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "1.25rem" }}>
                <ShieldCheck size={28} />
              </div>
              <h3 style={{ fontSize: "1.15rem", fontWeight: 700, color: "var(--primary)", marginBottom: "0.6rem" }}>
                100% Genuine Certified
              </h3>
              <p style={{ color: "var(--text-muted)", fontSize: "0.9rem", lineHeight: 1.6 }}>
                Every item is sourced straight from brand-authorized distributors with guaranteed manufacturer warranties and seals intact.
              </p>
            </div>

            <div style={{ background: "#ffffff", padding: "2rem", borderRadius: "var(--radius-lg)", border: "1px solid var(--border)", boxShadow: "var(--shadow-sm)" }}>
              <div style={{ width: "52px", height: "52px", borderRadius: "12px", background: "var(--accent-light)", color: "var(--accent)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "1.25rem" }}>
                <Truck size={28} />
              </div>
              <h3 style={{ fontSize: "1.15rem", fontWeight: 700, color: "var(--primary)", marginBottom: "0.6rem" }}>
                Rapid Dispatch Logistics
              </h3>
              <p style={{ color: "var(--text-muted)", fontSize: "0.9rem", lineHeight: 1.6 }}>
                Our temperature-controlled fulfilment hubs deliver across 19,000+ PIN codes with real-time SMS and WhatsApp notifications.
              </p>
            </div>

            <div style={{ background: "#ffffff", padding: "2rem", borderRadius: "var(--radius-lg)", border: "1px solid var(--border)", boxShadow: "var(--shadow-sm)" }}>
              <div style={{ width: "52px", height: "52px", borderRadius: "12px", background: "var(--primary-subtle)", color: "var(--primary)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "1.25rem" }}>
                <HeartHandshake size={28} />
              </div>
              <h3 style={{ fontSize: "1.15rem", fontWeight: 700, color: "var(--primary)", marginBottom: "0.6rem" }}>
                Frictionless 7-Day Returns
              </h3>
              <p style={{ color: "var(--text-muted)", fontSize: "0.9rem", lineHeight: 1.6 }}>
                Enjoy complete peace of mind with doorstep pick-up and instant refunds or replacements for any manufacturing defects.
              </p>
            </div>

            <div style={{ background: "#ffffff", padding: "2rem", borderRadius: "var(--radius-lg)", border: "1px solid var(--border)", boxShadow: "var(--shadow-sm)" }}>
              <div style={{ width: "52px", height: "52px", borderRadius: "12px", background: "var(--accent-light)", color: "var(--accent)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "1.25rem" }}>
                <Award size={28} />
              </div>
              <h3 style={{ fontSize: "1.15rem", fontWeight: 700, color: "var(--primary)", marginBottom: "0.6rem" }}>
                Fair Value Everyday
              </h3>
              <p style={{ color: "var(--text-muted)", fontSize: "0.9rem", lineHeight: 1.6 }}>
                We work directly with supply chains to pass bulk price advantages and exclusive promotional coupon codes directly to you.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
