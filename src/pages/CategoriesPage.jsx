// src/pages/CategoriesPage.jsx
import React from "react";
import { Link } from "react-router-dom";
import { 
  Laptop, 
  Shirt, 
  Utensils, 
  Sparkles, 
  ShoppingBasket, 
  Watch, 
  BookOpen, 
  ArrowRight,
  CheckCircle2
} from "lucide-react";
import { CATEGORIES as FALLBACK_CATEGORIES, PRODUCTS as FALLBACK_PRODUCTS } from "../data/products";
import { useProducts } from "../context/ProductContext";

const ICON_MAP = {
  Laptop,
  Shirt,
  Utensils,
  Sparkles,
  ShoppingBasket,
  Watch,
  BookOpen
};

export default function CategoriesPage() {
  const { categories, products } = useProducts();
  const displayCategories = categories && categories.length > 0 ? categories : FALLBACK_CATEGORIES;
  const displayProducts = products && products.length > 0 ? products : FALLBACK_PRODUCTS;

  return (
    <div style={{ padding: "2.5rem 0 4.5rem 0", background: "var(--bg-main)", minHeight: "85vh" }}>
      <div className="container">
        {/* Header Breadcrumb */}
        <div style={{ marginBottom: "2.5rem", textAlign: "center" }}>
          <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: "8px", fontSize: "0.85rem", color: "var(--text-muted)", marginBottom: "0.5rem" }}>
            <Link to="/" style={{ color: "var(--text-muted)" }}>Home</Link>
            <span>/</span>
            <span style={{ color: "var(--primary)", fontWeight: 600 }}>All Categories</span>
          </div>

          <span className="section-tag">COMPREHENSIVE CATALOGUE</span>
          <h1 style={{ fontSize: "2.4rem", fontWeight: 800, color: "var(--primary)", marginBottom: "0.5rem" }}>
            Explore All Categories
          </h1>
          <p style={{ color: "var(--text-muted)", fontSize: "1rem", maxWidth: "620px", margin: "0 auto" }}>
            From high-performance electronics to designer fashion and organic kitchen staples, discover certified commercial-grade essentials for every part of your day.
          </p>
        </div>

        {/* Categories Grid */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "2rem" }}>
          {displayCategories.map((cat) => {
            const Icon = ICON_MAP[cat.icon] || Sparkles;
            const categoryProducts = displayProducts.filter((p) => p.category?.toLowerCase() === cat.name?.toLowerCase());

            return (
              <div
                key={cat.id}
                style={{
                  background: "#ffffff",
                  borderRadius: "var(--radius-lg)",
                  border: "1px solid var(--border)",
                  overflow: "hidden",
                  boxShadow: "var(--shadow-sm)",
                  display: "flex",
                  flexDirection: "column",
                  transition: "var(--transition)"
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "translateY(-6px)";
                  e.currentTarget.style.boxShadow = "var(--shadow-lg)";
                  e.currentTarget.style.borderColor = "var(--primary)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.boxShadow = "var(--shadow-sm)";
                  e.currentTarget.style.borderColor = "var(--border)";
                }}
              >
                {/* Category Banner Image */}
                <div style={{ height: "180px", position: "relative", overflow: "hidden" }}>
                  <img
                    src={cat.image}
                    alt={cat.name}
                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                  />
                  <div
                    style={{
                      position: "absolute",
                      inset: 0,
                      background: "linear-gradient(to top, rgba(135, 62, 80, 0.8) 0%, transparent 60%)"
                    }}
                  />
                  <div
                    style={{
                      position: "absolute",
                      bottom: "16px",
                      left: "16px",
                      display: "flex",
                      alignItems: "center",
                      gap: "10px"
                    }}
                  >
                    <div
                      style={{
                        width: "44px",
                        height: "44px",
                        borderRadius: "10px",
                        background: "#ffffff",
                        color: "var(--primary)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        boxShadow: "var(--shadow-md)"
                      }}
                    >
                      <Icon size={22} />
                    </div>
                    <div>
                      <h3 style={{ fontSize: "1.25rem", fontWeight: 800, color: "#ffffff", lineHeight: 1.1 }}>
                        {cat.name}
                      </h3>
                      <span style={{ fontSize: "0.78rem", color: "var(--accent)", fontWeight: 700 }}>
                        {cat.itemCount}+ Products Listed
                      </span>
                    </div>
                  </div>
                </div>

                {/* Card Body */}
                <div style={{ padding: "1.5rem", display: "flex", flexDirection: "column", flex: 1 }}>
                  <p style={{ color: "var(--text-muted)", fontSize: "0.92rem", lineHeight: 1.5, marginBottom: "1.25rem" }}>
                    {cat.description}
                  </p>

                  {/* Sample items preview */}
                  <div style={{ marginBottom: "1.5rem" }}>
                    <span style={{ fontSize: "0.76rem", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.05em", display: "block", marginBottom: "0.5rem" }}>
                      Popular in this category:
                    </span>
                    <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "6px" }}>
                      {categoryProducts.slice(0, 2).map((item) => (
                        <li key={item.id} style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "0.84rem", color: "var(--text-main)" }}>
                          <CheckCircle2 size={13} color="#10b981" />
                          <span style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                            {item.name}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* CTA Link */}
                  <div style={{ marginTop: "auto" }}>
                    <Link
                      to={`/shop?category=${encodeURIComponent(cat.name)}`}
                      className="btn btn-primary"
                      style={{ width: "100%", justifyContent: "space-between" }}
                    >
                      <span>Explore {cat.name}</span>
                      <ArrowRight size={16} />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
