// src/pages/ProductDetailPage.jsx
import React, { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { 
  Star, 
  Heart, 
  ShoppingBag, 
  Truck, 
  RotateCcw, 
  ShieldCheck, 
  Check, 
  Minus, 
  Plus, 
  Share2, 
  ArrowRight,
  Zap,
  Info,
  Loader2
} from "lucide-react";
import { useProducts } from "../context/ProductContext";
import { useShop } from "../context/ShopContext";
import ProductCard from "../components/common/ProductCard";

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart, isInWishlist, toggleWishlist, showToast, wishlistLoading } = useShop();
  const { getProductById, products } = useProducts();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [selectedImgIndex, setSelectedImgIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState("description");

  // Fetch product from live backend
  useEffect(() => {
    let isMounted = true;
    window.scrollTo({ top: 0, behavior: "smooth" });
    setSelectedImgIndex(0);
    setQuantity(1);
    setLoading(true);
    setError(null);

    getProductById(id)
      .then((p) => {
        if (isMounted) {
          if (p) {
            setProduct(p);
          } else {
            setError("Product not found.");
          }
          setLoading(false);
        }
      })
      .catch((err) => {
        if (isMounted) {
          setError(err.message || "Failed to load product details.");
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [id, getProductById]);

  if (loading) {
    return (
      <div style={{ padding: "8rem 0", textAlign: "center", background: "var(--bg-main)", minHeight: "75vh" }}>
        <div className="container">
          <Loader2 size={40} color="var(--primary)" style={{ animation: "spin 1s linear infinite", margin: "0 auto 1rem" }} />
          <h2 style={{ fontSize: "1.3rem", color: "var(--primary)", fontWeight: 700 }}>
            Loading Product Details...
          </h2>
          <p style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>
            Retrieving live product specifications and availability
          </p>
          <style>{`@keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }`}</style>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div style={{ padding: "5rem 0", textAlign: "center", background: "var(--bg-main)", minHeight: "75vh" }}>
        <div className="container">
          <h2 style={{ fontSize: "1.8rem", color: "var(--primary)", fontWeight: 800 }}>
            Product Not Found
          </h2>
          <p style={{ color: "var(--text-muted)", margin: "1rem 0 2rem" }}>
            The item you are searching for might be out of stock or relocated.
          </p>
          <Link to="/shop" className="btn btn-primary">
            Back to Shop
          </Link>
        </div>
      </div>
    );
  }

  const inWishlist = isInWishlist(product.id || product._id);
  const images = product.images && product.images.length > 0 ? product.images : [product.image];
  const relatedProducts = products.filter((p) => p.category === product.category && String(p.id || p._id) !== String(product.id || product._id)).slice(0, 4);

  const handleAddToCart = () => {
    addToCart(product, quantity);
  };

  const handleBuyNow = () => {
    addToCart(product, quantity);
    navigate("/cart");
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    showToast("Product link copied to clipboard!", "info");
  };

  return (
    <div style={{ padding: "2.5rem 0 4rem 0", background: "var(--bg-main)" }}>
      <div className="container">
        {/* Breadcrumb Navigation */}
        <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "0.85rem", color: "var(--text-muted)", marginBottom: "2rem" }}>
          <Link to="/" style={{ color: "var(--text-muted)" }}>Home</Link>
          <span>/</span>
          <Link to={`/shop?category=${encodeURIComponent(product.category)}`} style={{ color: "var(--text-muted)" }}>
            {product.category}
          </Link>
          <span>/</span>
          <span style={{ color: "var(--primary)", fontWeight: 600, maxWidth: "300px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
            {product.name}
          </span>
        </div>

        {/* Product Hero Details Grid */}
        <div
          style={{
            background: "#ffffff",
            borderRadius: "var(--radius-lg)",
            border: "1px solid var(--border)",
            padding: "2rem",
            boxShadow: "var(--shadow-sm)",
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))",
            gap: "2.5rem",
            alignItems: "flex-start",
            marginBottom: "3rem"
          }}
        >
          {/* Left: Image Gallery */}
          <div>
            <div
              style={{
                position: "relative",
                borderRadius: "var(--radius-md)",
                overflow: "hidden",
                border: "1px solid var(--border)",
                background: "#F9EDEE",
                height: "440px"
              }}
            >
              <img
                src={images[selectedImgIndex] || product.image}
                alt={product.name}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />

              {product.discount && (
                <span
                  style={{
                    position: "absolute",
                    top: "16px",
                    left: "16px",
                    background: "#dc2626",
                    color: "#ffffff",
                    fontWeight: 700,
                    fontSize: "0.82rem",
                    padding: "4px 10px",
                    borderRadius: "4px"
                  }}
                >
                  {product.discount}% OFF
                </span>
              )}

              <button
                type="button"
                onClick={handleShare}
                style={{
                  position: "absolute",
                  top: "16px",
                  right: "16px",
                  background: "rgba(255, 255, 255, 0.9)",
                  width: "36px",
                  height: "36px",
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "var(--text-main)",
                  boxShadow: "var(--shadow-sm)"
                }}
                title="Share product"
              >
                <Share2 size={16} />
              </button>
            </div>

            {/* Thumbnail Navigation */}
            {images.length > 1 && (
              <div style={{ display: "flex", gap: "10px", marginTop: "14px" }}>
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedImgIndex(idx)}
                    style={{
                      width: "75px",
                      height: "75px",
                      borderRadius: "8px",
                      overflow: "hidden",
                      border: selectedImgIndex === idx ? "2.5px solid var(--primary)" : "1px solid var(--border)",
                      opacity: selectedImgIndex === idx ? 1 : 0.6,
                      padding: 0,
                      cursor: "pointer"
                    }}
                  >
                    <img src={img} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Buy Box & Specs */}
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.06em" }}>
              {product.category}
            </span>

            <h1 style={{ fontSize: "1.75rem", fontWeight: 800, color: "var(--primary)", lineHeight: 1.25, margin: "0.4rem 0 0.85rem 0" }}>
              {product.name}
            </h1>

            {/* Rating & Stock row */}
            <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap", marginBottom: "1.25rem" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "4px", color: "#f59e0b" }}>
                <Star size={17} fill="#f59e0b" />
                <span style={{ fontWeight: 800, color: "var(--text-main)", fontSize: "0.95rem" }}>
                  {product.rating}
                </span>
              </div>
              <span style={{ color: "var(--text-muted)", fontSize: "0.88rem" }}>
                ({product.reviewsCount} verified reviews)
              </span>
              <span style={{ color: "var(--border)" }}>•</span>
              <span style={{ color: "#16a34a", fontSize: "0.85rem", fontWeight: 700, display: "flex", alignItems: "center", gap: "4px" }}>
                <Check size={14} /> In Stock ({product.stockCount} left)
              </span>
            </div>

            {/* Price Box */}
            <div
              style={{
                background: "var(--bg-main)",
                borderRadius: "var(--radius-md)",
                padding: "1.1rem 1.25rem",
                marginBottom: "1.5rem"
              }}
            >
              <div style={{ display: "flex", alignItems: "baseline", gap: "12px", flexWrap: "wrap" }}>
                <span style={{ fontSize: "2rem", fontWeight: 800, color: "var(--primary)" }}>
                  ₹{product.price.toLocaleString("en-IN")}
                </span>
                {product.originalPrice && (
                  <span style={{ fontSize: "1.1rem", color: "var(--text-light)", textDecoration: "line-through" }}>
                    ₹{product.originalPrice.toLocaleString("en-IN")}
                  </span>
                )}
                {product.discount && (
                  <span className="discount-tag" style={{ fontSize: "0.85rem", padding: "0.2rem 0.6rem" }}>
                    Save {product.discount}%
                  </span>
                )}
              </div>
              <p style={{ fontSize: "0.78rem", color: "var(--text-muted)", marginTop: "4px" }}>
                Inclusive of all applicable GST taxes. Free express shipping on orders over ₹999.
              </p>
            </div>

            {/* Quick Description */}
            <p style={{ color: "var(--text-main)", fontSize: "0.95rem", lineHeight: 1.6, marginBottom: "1.5rem" }}>
              {product.description}
            </p>

            {/* Features Highlight */}
            {product.features && (
              <div style={{ marginBottom: "1.75rem" }}>
                <h4 style={{ fontSize: "0.88rem", fontWeight: 700, color: "var(--primary)", marginBottom: "0.6rem", textTransform: "uppercase" }}>
                  Key Highlights
                </h4>
                <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "6px" }}>
                  {product.features.map((feat, i) => (
                    <li key={i} style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "0.88rem", color: "var(--text-main)" }}>
                      <Check size={15} color="#10b981" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Quantity Selector & Action Buttons */}
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem", marginTop: "auto", borderTop: "1px solid var(--border)", paddingTop: "1.5rem" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                <div style={{ display: "flex", alignItems: "center", border: "1.5px solid var(--border)", borderRadius: "var(--radius-md)", background: "#ffffff" }}>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    style={{ padding: "0.65rem 0.9rem", color: "var(--text-main)" }}
                    aria-label="Decrease quantity"
                  >
                    <Minus size={15} />
                  </button>
                  <span style={{ minWidth: "36px", textAlign: "center", fontWeight: 800, fontSize: "1rem" }}>
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => q + 1)}
                    style={{ padding: "0.65rem 0.9rem", color: "var(--text-main)" }}
                    aria-label="Increase quantity"
                  >
                    <Plus size={15} />
                  </button>
                </div>

                {/* Add to Cart */}
                <button
                  type="button"
                  className="btn btn-primary btn-lg"
                  onClick={handleAddToCart}
                  style={{ flex: 1 }}
                >
                  <ShoppingBag size={18} />
                  <span>Add to Cart</span>
                </button>

                {/* Wishlist Toggle */}
                <button
                  type="button"
                  disabled={wishlistLoading}
                  onClick={() => toggleWishlist(product)}
                  aria-label={inWishlist ? "Remove from wishlist" : "Add to wishlist"}
                  aria-pressed={inWishlist}
                  style={{
                    width: "50px",
                    height: "50px",
                    borderRadius: "var(--radius-md)",
                    border: "1.5px solid var(--border)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: inWishlist ? "#ef4444" : "var(--text-main)",
                    background: inWishlist ? "#fee2e2" : "#ffffff",
                    borderColor: inWishlist ? "#fca5a5" : "var(--border)",
                    cursor: "pointer"
                  }}
                  title={inWishlist ? "Remove from wishlist" : "Add to wishlist"}
                >
                  <Heart size={20} fill={inWishlist ? "#ef4444" : "none"} />
                </button>
              </div>

              {/* Instant Buy Now Button */}
              <button
                type="button"
                className="btn btn-accent btn-lg"
                onClick={handleBuyNow}
                style={{ width: "100%", fontWeight: 700 }}
              >
                <Zap size={18} />
                <span>Buy Now with 1-Click</span>
              </button>
            </div>

            {/* Trust Assurances */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "0.75rem",
                marginTop: "1.5rem",
                paddingTop: "1.25rem",
                borderTop: "1px solid var(--border)",
                fontSize: "0.82rem",
                color: "var(--text-muted)"
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                <Truck size={16} color="var(--primary)" />
                <span>Dispatches in 24 Hours</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                <RotateCcw size={16} color="var(--primary)" />
                <span>7-Day Return / Replacement</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                <ShieldCheck size={16} color="var(--primary)" />
                <span>1 Year BizMitra Warranty</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                <Info size={16} color="var(--primary)" />
                <span>100% Genuine Authenticated</span>
              </div>
            </div>
          </div>
        </div>

        {/* Tabbed Detailed Information */}
        <div
          style={{
            background: "#ffffff",
            borderRadius: "var(--radius-lg)",
            border: "1px solid var(--border)",
            overflow: "hidden",
            boxShadow: "var(--shadow-sm)",
            marginBottom: "3.5rem"
          }}
        >
          {/* Tab Navigation */}
          <div style={{ display: "flex", borderBottom: "1px solid var(--border)", background: "var(--bg-main)" }}>
            {[
              { id: "description", label: "Product Description" },
              { id: "specs", label: "Specifications & Details" },
              { id: "shipping", label: "Shipping & Returns" },
              { id: "reviews", label: `Customer Reviews (${product.reviewsCount})` }
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                style={{
                  padding: "1rem 1.5rem",
                  fontSize: "0.92rem",
                  fontWeight: activeTab === tab.id ? 700 : 500,
                  color: activeTab === tab.id ? "var(--primary)" : "var(--text-muted)",
                  borderBottom: activeTab === tab.id ? "3px solid var(--accent)" : "3px solid transparent",
                  background: activeTab === tab.id ? "#ffffff" : "transparent",
                  cursor: "pointer"
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab Contents */}
          <div style={{ padding: "2rem" }}>
            {activeTab === "description" && (
              <div>
                <h3 style={{ fontSize: "1.2rem", fontWeight: 700, color: "var(--primary)", marginBottom: "1rem" }}>
                  About the {product.name}
                </h3>
                <p style={{ lineHeight: 1.7, color: "var(--text-main)", marginBottom: "1.5rem", fontSize: "0.95rem" }}>
                  {product.description}
                </p>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "1.5rem" }}>
                  <div style={{ background: "var(--bg-main)", padding: "1.25rem", borderRadius: "var(--radius-md)" }}>
                    <h4 style={{ fontWeight: 700, color: "var(--primary)", marginBottom: "0.5rem" }}>Why Choose BizMitra Verified Goods?</h4>
                    <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", lineHeight: 1.6 }}>
                      Every batch undergoes our rigorous 12-point quality verification protocol to ensure maximum performance, authenticity, and long-term durability.
                    </p>
                  </div>
                  <div style={{ background: "var(--bg-main)", padding: "1.25rem", borderRadius: "var(--radius-md)" }}>
                    <h4 style={{ fontWeight: 700, color: "var(--primary)", marginBottom: "0.5rem" }}>Care & Usage Guidelines</h4>
                    <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", lineHeight: 1.6 }}>
                      Store in a cool dry space away from direct moisture unless specified as waterproof. Keep manufacturer warranty invoice safe for hassle-free claims.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "specs" && (
              <div>
                <h3 style={{ fontSize: "1.2rem", fontWeight: 700, color: "var(--primary)", marginBottom: "1.25rem" }}>
                  Technical Specifications
                </h3>
                {product.specifications ? (
                  <div style={{ border: "1px solid var(--border)", borderRadius: "var(--radius-md)", overflow: "hidden" }}>
                    {Object.entries(product.specifications).map(([key, val], idx) => (
                      <div
                        key={key}
                        style={{
                          display: "grid",
                          gridTemplateColumns: "1fr 2fr",
                          padding: "0.85rem 1.25rem",
                          background: idx % 2 === 0 ? "var(--bg-main)" : "#ffffff",
                          borderBottom: idx !== Object.keys(product.specifications).length - 1 ? "1px solid var(--border)" : "none",
                          fontSize: "0.88rem"
                        }}
                      >
                        <span style={{ fontWeight: 600, color: "var(--text-muted)" }}>{key}</span>
                        <span style={{ fontWeight: 600, color: "var(--text-main)" }}>{val}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p style={{ color: "var(--text-muted)" }}>Standard product specifications apply.</p>
                )}
              </div>
            )}

            {activeTab === "shipping" && (
              <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
                <div>
                  <h4 style={{ fontWeight: 700, color: "var(--primary)", marginBottom: "0.5rem" }}>Shipping & Delivery Timeframes</h4>
                  <p style={{ fontSize: "0.9rem", color: "var(--text-main)", lineHeight: 1.6 }}>
                    All orders are packed and dispatched within 24 business hours from our temperature-controlled fulfilment warehouses in Gurugram and Bengaluru. Delivery to metro regions takes 24-48 hours, while other zones take 2-4 business days.
                  </p>
                </div>
                <div>
                  <h4 style={{ fontWeight: 700, color: "var(--primary)", marginBottom: "0.5rem" }}>7-Day Hassle-Free Returns</h4>
                  <p style={{ fontSize: "0.9rem", color: "var(--text-main)", lineHeight: 1.6 }}>
                    If you are not completely delighted with your purchase, you can request an instant return or exchange within 7 days of package delivery. Reverse pick-up is arranged at zero cost to you.
                  </p>
                </div>
              </div>
            )}

            {activeTab === "reviews" && (
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: "2rem", flexWrap: "wrap", marginBottom: "2rem" }}>
                  <div style={{ textAlign: "center", padding: "1rem 2rem", background: "var(--bg-main)", borderRadius: "var(--radius-md)" }}>
                    <div style={{ fontSize: "2.5rem", fontWeight: 800, color: "var(--primary)", lineHeight: 1 }}>
                      {product.rating}
                    </div>
                    <div style={{ display: "flex", justifyContent: "center", color: "#f59e0b", margin: "6px 0" }}>
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} size={16} fill="#f59e0b" />
                      ))}
                    </div>
                    <div style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>
                      Based on {product.reviewsCount} reviews
                    </div>
                  </div>

                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: "0.95rem", fontWeight: 700, color: "var(--primary)", marginBottom: "0.5rem" }}>
                      98% of customers recommend this product
                    </div>
                    <p style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>
                      Verified ratings aggregated across genuine online purchases through BizMitra.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Related Products Section */}
        {relatedProducts.length > 0 && (
          <div>
            <div className="section-title-wrap">
              <div>
                <span className="section-tag">SIMILAR FINDS</span>
                <h2 className="section-title">You May Also Like</h2>
              </div>
              <Link to={`/shop?category=${encodeURIComponent(product.category)}`} className="view-all-link">
                <span>More in {product.category}</span>
                <ArrowRight size={15} />
              </Link>
            </div>

            <div className="grid-cols-4">
              {relatedProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
