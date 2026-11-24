// src/components/common/ProductCard.jsx
import React from "react";
import { Link } from "react-router-dom";
import { Star, Heart, ShoppingBag, Eye } from "lucide-react";
import { useShop } from "../../context/ShopContext";

export default function ProductCard({ product }) {
  const { addToCart, isInWishlist, toggleWishlist, openQuickView, wishlistLoading } = useShop();
  const inWishlist = isInWishlist(product.id);

  return (
    <div className="product-card">
      <div className="product-image-wrap">
        <Link to={`/product/${product.id}`} aria-label={product.name}>
          <img
            src={product.image}
            alt={product.name}
            className="product-image"
            loading="lazy"
          />
        </Link>

        {/* Badges */}
        <div className="card-top-badges">
          {product.badge && (
            <span className="badge badge-accent">
              {product.badge}
            </span>
          )}
          {product.discount && (
            <span className="badge badge-sale">
              -{product.discount}%
            </span>
          )}
        </div>

        {/* Quick action buttons */}
        <div className="card-action-btns">
          <button
            type="button"
            className={`card-icon-btn ${inWishlist ? "active" : ""}`}
            disabled={wishlistLoading}
            onClick={(e) => {
              e.preventDefault();
              toggleWishlist(product);
            }}
            title={inWishlist ? "Remove from wishlist" : "Add to wishlist"}
            aria-label={inWishlist ? "Remove from wishlist" : "Add to wishlist"}
            aria-pressed={inWishlist}
          >
            <Heart size={16} fill={inWishlist ? "#ef4444" : "none"} />
          </button>

          <button
            type="button"
            className="card-icon-btn"
            onClick={(e) => {
              e.preventDefault();
              openQuickView(product);
            }}
            title="Quick preview"
            aria-label="Quick preview"
          >
            <Eye size={16} />
          </button>
        </div>
      </div>

      <div className="card-body">
        <div className="product-category-label">{product.category}</div>

        <Link to={`/product/${product.id}`}>
          <h3 className="product-title" title={product.name}>
            {product.name}
          </h3>
        </Link>

        {/* Rating */}
        <div className="product-rating">
          <div className="stars-row">
            <Star size={14} fill="#f59e0b" />
            <span style={{ fontWeight: 700, marginLeft: "3px", color: "var(--text-main)" }}>
              {product.rating}
            </span>
          </div>
          <span className="rating-count">
            ({product.reviewsCount})
          </span>
        </div>

        {/* Price Row */}
        <div className="price-row">
          <span className="current-price">
            ₹{product.price.toLocaleString("en-IN")}
          </span>
          {product.originalPrice && (
            <span className="original-price">
              ₹{product.originalPrice.toLocaleString("en-IN")}
            </span>
          )}
          {product.discount && (
            <span className="discount-tag">
              {product.discount}% OFF
            </span>
          )}
        </div>

        {/* Footer Add To Cart */}
        <div className="card-footer">
          <button
            type="button"
            className="btn-add-cart"
            onClick={() => addToCart(product, 1)}
          >
            <ShoppingBag size={16} />
            <span>Add to Cart</span>
          </button>
        </div>
      </div>
    </div>
  );
}
