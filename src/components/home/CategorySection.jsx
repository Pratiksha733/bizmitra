// src/components/home/CategorySection.jsx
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
  ArrowRight 
} from "lucide-react";
import { CATEGORIES as FALLBACK_CATEGORIES } from "../../data/products";
import { useProducts } from "../../context/ProductContext";

// Map string icon names to Lucide icon components
const ICON_MAP = {
  Laptop: Laptop,
  Shirt: Shirt,
  Utensils: Utensils,
  Sparkles: Sparkles,
  ShoppingBasket: ShoppingBasket,
  Watch: Watch,
  BookOpen: BookOpen
};

export default function CategorySection() {
  const { categories } = useProducts();
  const displayCategories = categories && categories.length > 0 ? categories : FALLBACK_CATEGORIES;

  return (
    <section style={{ padding: "3.5rem 0", background: "var(--bg-main)" }}>
      <div className="container">
        {/* Section Header */}
        <div className="section-title-wrap">
          <div>
            <span className="section-tag">Explore Collections</span>
            <h2 className="section-title">Shop by Category</h2>
            <p className="section-desc">
              Browse through our hand-picked catalogue of premium products across all life essentials.
            </p>
          </div>
          <Link to="/categories" className="view-all-link">
            <span>All Categories</span>
            <ArrowRight size={15} />
          </Link>
        </div>

        {/* Categories Grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
            gap: "1.25rem"
          }}
        >
          {displayCategories.map((cat) => {
            const IconComponent = ICON_MAP[cat.icon] || Sparkles;

            return (
              <Link
                key={cat.id}
                to={`/shop?category=${encodeURIComponent(cat.name)}`}
                style={{
                  background: "var(--card-bg)",
                  borderRadius: "var(--radius-lg)",
                  border: "1px solid var(--border)",
                  padding: "1.5rem 1rem",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  textAlign: "center",
                  transition: "var(--transition)",
                  position: "relative",
                  overflow: "hidden"
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "translateY(-2px)";
                  e.currentTarget.style.borderColor = "var(--primary)";
                  e.currentTarget.style.boxShadow = "var(--shadow-md)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.borderColor = "var(--border)";
                  e.currentTarget.style.boxShadow = "none";
                }}
              >
                {/* Category Icon Container */}
                <div
                  style={{
                    width: "64px",
                    height: "64px",
                    borderRadius: "50%",
                    background: "var(--soft-rose)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "var(--primary)",
                    marginBottom: "1rem",
                    transition: "var(--transition)"
                  }}
                >
                  <IconComponent size={28} />
                </div>

                <h3
                  style={{
                    fontSize: "0.98rem",
                    fontWeight: 700,
                    color: "var(--text-main)",
                    marginBottom: "0.35rem"
                  }}
                >
                  {cat.name}
                </h3>

                <span
                  style={{
                    fontSize: "0.78rem",
                    fontWeight: 600,
                    color: "var(--text-muted)"
                  }}
                >
                  {cat.itemCount}+ Products
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
