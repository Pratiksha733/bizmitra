// src/pages/HomePage.jsx
import React from "react";
import HeroBanner from "../components/home/HeroBanner";
import CategorySection from "../components/home/CategorySection";
import ProductGridSection from "../components/home/ProductGridSection";
import PromoBanner from "../components/home/PromoBanner";
import Newsletter from "../components/home/Newsletter";
import { TESTIMONIALS } from "../data/products";
import { useProducts } from "../context/ProductContext";
import { Star, CheckCircle } from "lucide-react";

export default function HomePage() {
  const { products } = useProducts();

  // Filter products for homepage sections from live backend/MongoDB catalog
  const catalog = products || [];
  const featuredProducts = catalog.filter((p) => p.isFeatured).slice(0, 4);
  const bestSellerProducts = catalog.filter((p) => p.isBestSeller).slice(0, 4);
  const recentlyAddedProducts = catalog.filter((p) => p.isRecentlyAdded).slice(0, 4);

  return (
    <main>
      {/* 3. Hero banner with promotional text and Shop Now button */}
      <HeroBanner />

      {/* 4. Shop by Category section */}
      <CategorySection />

      {/* 5. Featured Products section */}
      <ProductGridSection
        tag="Handpicked Highlights"
        title="Featured Products"
        description="Discover top-tier innovations and customer favorites carefully curated for your home and lifestyle."
        products={featuredProducts}
        viewAllUrl="/shop?filter=featured"
        viewAllText="View All Featured"
      />

      {/* 6. Best Selling Products section */}
      <ProductGridSection
        tag="Most Loved By Customers"
        title="Best Selling Products"
        description="The highest-rated and most-purchased essentials with proven reliability and performance."
        products={bestSellerProducts}
        viewAllUrl="/shop?filter=bestseller"
        viewAllText="View All Bestsellers"
        backgroundColor="rgba(135, 62, 80, 0.03)"
      />

      {/* 7. Promotional offer banner */}
      <PromoBanner />

      {/* 8. Recently Added Products section */}
      <ProductGridSection
        tag="Fresh Arrivals"
        title="Recently Added Products"
        description="Explore the latest additions to our expanding catalogue of handmade accessories and everyday essentials."
        products={recentlyAddedProducts}
        viewAllUrl="/shop?filter=new"
        viewAllText="View All New Arrivals"
      />

      {/* Social Proof / Customer Testimonials Section */}
      <section style={{ padding: "3.5rem 0", background: "var(--bg-main)" }}>
        <div className="container">
          <div className="section-title-wrap" style={{ textAlign: "center", display: "block" }}>
            <span className="section-tag">REAL CUSTOMER REVIEWS</span>
            <h2 className="section-title">Trusted by Thousands Across India</h2>
            <p className="section-desc" style={{ maxWidth: "600px", margin: "0.5rem auto 0 auto" }}>
              See what verified shoppers love about their experience with BizMitra.
            </p>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
              gap: "1.5rem",
              marginTop: "2.5rem"
            }}
          >
            {TESTIMONIALS.map((t) => (
              <div
                key={t.id}
                style={{
                  background: "#ffffff",
                  padding: "1.75rem",
                  borderRadius: "var(--radius-lg)",
                  border: "1px solid var(--border)",
                  boxShadow: "var(--shadow-sm)",
                  display: "flex",
                  flexDirection: "column"
                }}
              >
                <div style={{ display: "flex", color: "#f59e0b", marginBottom: "1rem" }}>
                  {[...Array(t.rating)].map((_, i) => (
                    <Star key={i} size={16} fill="#f59e0b" />
                  ))}
                </div>

                <p style={{ fontSize: "0.92rem", lineHeight: 1.6, color: "var(--text-main)", marginBottom: "1.5rem", fontStyle: "italic", flex: 1 }}>
                  "{t.comment}"
                </p>

                <div style={{ display: "flex", alignItems: "center", gap: "12px", borderTop: "1px solid var(--border)", paddingTop: "1rem" }}>
                  <img
                    src={t.avatar}
                    alt={t.name}
                    style={{ width: "44px", height: "44px", borderRadius: "50%", objectFit: "cover" }}
                  />
                  <div>
                    <h4 style={{ fontSize: "0.92rem", fontWeight: 700, color: "var(--primary)" }}>
                      {t.name}
                    </h4>
                    <span style={{ fontSize: "0.78rem", color: "var(--text-muted)", display: "flex", alignItems: "center", gap: "4px" }}>
                      <CheckCircle size={12} color="#10b981" /> {t.role}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 9. Newsletter subscription section */}
      <Newsletter />
    </main>
  );
}
