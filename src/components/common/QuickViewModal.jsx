// src/components/common/QuickViewModal.jsx
import React, { useState } from "react";
import { Link } from "react-router-dom";
import { X, Star, Heart, ShoppingBag, Check, ArrowRight, Minus, Plus } from "lucide-react";
import { useShop } from "../../context/ShopContext";

export default function QuickViewModal() {
  const { quickViewProduct, closeQuickView, addToCart, isInWishlist, toggleWishlist } = useShop();
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);

  if (!quickViewProduct) return null;

  const product = quickViewProduct;
  const inWishlist = isInWishlist(product.id);
  const images = product.images && product.images.length > 0 ? product.images : [product.image];

  const handleAddToCart = () => {
    addToCart(product, quantity);
    closeQuickView();
  };

  return (
    <div className="modal-overlay" onClick={closeQuickView}>
      <div
        className="modal-card"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: "860px", maxHeight: "92vh", overflowY: "auto" }}
      >
        <button className="modal-close-btn" onClick={closeQuickView} aria-label="Close modal">
          <X size={18} />
        </button>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))", gap: "2rem", padding: "2rem" }}>
          {/* Left: Images */}
          <div>
            <div
              style={{
                borderRadius: "var(--radius-md)",
                overflow: "hidden",
                background: "#F9EDEE",
                height: "320px",
                position: "relative",
                border: "1px solid var(--border)"
              }}
            >
              <img
                src={images[selectedImageIndex] || product.image}
                alt={product.name}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
              {product.discount && (
                <span
                  style={{
                    position: "absolute",
                    top: "12px",
                    left: "12px",
                    background: "#dc2626",
                    color: "#fff",
                    fontWeight: 700,
                    fontSize: "0.78rem",
                    padding: "3px 8px",
                    borderRadius: "4px"
                  }}
                >
                  {product.discount}% OFF
                </span>
              )}
            </div>

            {/* Thumbnail selector */}
            {images.length > 1 && (
              <div style={{ display: "flex", gap: "8px", marginTop: "12px" }}>
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedImageIndex(idx)}
                    style={{
                      width: "60px",
                      height: "60px",
                      borderRadius: "6px",
                      overflow: "hidden",
                      border: selectedImageIndex === idx ? "2px solid var(--primary)" : "1px solid var(--border)",
                      opacity: selectedImageIndex === idx ? 1 : 0.65,
                      padding: 0
                    }}
                  >
                    <img src={img} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Info */}
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
              {product.category}
            </span>

            <h2 style={{ fontSize: "1.35rem", fontWeight: 800, color: "var(--primary)", margin: "0.35rem 0 0.75rem", lineHeight: 1.3 }}>
              {product.name}
            </h2>

            {/* Rating */}
            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "1rem" }}>
              <div style={{ display: "flex", alignItems: "center", color: "#f59e0b" }}>
                <Star size={16} fill="#f59e0b" />
                <span style={{ fontWeight: 700, fontSize: "0.9rem", marginLeft: "4px", color: "var(--text-main)" }}>
                  {product.rating}
                </span>
              </div>
              <span style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>
                ({product.reviewsCount} customer reviews)
              </span>
              <span style={{ color: "var(--border)" }}>|</span>
              <span style={{ color: "#10b981", fontSize: "0.82rem", fontWeight: 700 }}>
                ✓ In Stock ({product.stockCount} left)
              </span>
            </div>

            {/* Price */}
            <div style={{ display: "flex", alignItems: "baseline", gap: "10px", marginBottom: "1.25rem", padding: "0.75rem", background: "var(--bg-main)", borderRadius: "var(--radius-md)" }}>
              <span style={{ fontSize: "1.65rem", fontWeight: 800, color: "var(--primary)" }}>
                ₹{product.price.toLocaleString("en-IN")}
              </span>
              {product.originalPrice && (
                <span style={{ fontSize: "1rem", color: "var(--text-light)", textDecoration: "line-through" }}>
                  ₹{product.originalPrice.toLocaleString("en-IN")}
                </span>
              )}
              {product.discount && (
                <span className="discount-tag">
                  Save {product.discount}%
                </span>
              )}
              <span style={{ marginLeft: "auto", fontSize: "0.75rem", color: "var(--text-muted)" }}>
                Incl. all taxes
              </span>
            </div>

            {/* Description */}
            <p style={{ fontSize: "0.9rem", color: "var(--text-muted)", marginBottom: "1.25rem", lineHeight: 1.55 }}>
              {product.description}
            </p>

            {/* Features preview */}
            {product.features && (
              <div style={{ marginBottom: "1.5rem" }}>
                <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "6px" }}>
                  {product.features.slice(0, 3).map((feat, i) => (
                    <li key={i} style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "0.84rem", color: "var(--text-main)" }}>
                      <Check size={14} color="#10b981" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Quantity & Actions */}
            <div style={{ marginTop: "auto", display: "flex", flexDirection: "column", gap: "1rem" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                {/* Quantity */}
                <div style={{ display: "inline-flex", alignItems: "center", border: "1.5px solid var(--border)", borderRadius: "var(--radius-md)", background: "var(--secondary)" }}>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    style={{ padding: "0.5rem 0.75rem", color: "var(--text-main)" }}
                    aria-label="Decrease quantity"
                  >
                    <Minus size={14} />
                  </button>
                  <span style={{ minWidth: "32px", textAlign: "center", fontWeight: 700, fontSize: "0.95rem" }}>
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => q + 1)}
                    style={{ padding: "0.5rem 0.75rem", color: "var(--text-main)" }}
                    aria-label="Increase quantity"
                  >
                    <Plus size={14} />
                  </button>
                </div>

                {/* Add to Cart */}
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleAddToCart}
                  style={{ flex: 1 }}
                >
                  <ShoppingBag size={17} /> Add to Cart
                </button>

                {/* Wishlist */}
                <button
                  type="button"
                  onClick={() => toggleWishlist(product)}
                  style={{
                    width: "44px",
                    height: "44px",
                    borderRadius: "var(--radius-md)",
                    border: "1.5px solid var(--border)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: inWishlist ? "#ef4444" : "var(--text-main)",
                    background: inWishlist ? "#fee2e2" : "var(--secondary)",
                    borderColor: inWishlist ? "#fca5a5" : "var(--border)"
                  }}
                  title={inWishlist ? "Remove from Wishlist" : "Add to Wishlist"}
                >
                  <Heart size={18} fill={inWishlist ? "#ef4444" : "none"} />
                </button>
              </div>

              {/* View full details page link */}
              <Link
                to={`/product/${product.id}`}
                onClick={closeQuickView}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "6px",
                  fontSize: "0.88rem",
                  fontWeight: 600,
                  color: "var(--primary)",
                  padding: "0.45rem",
                  textAlign: "center"
                }}
              >
                <span>View Full Product Specifications & Reviews</span>
                <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
