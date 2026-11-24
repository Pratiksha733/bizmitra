import React from "react";
import { AlertCircle, ArrowRight, Heart, Loader2, Package, ShoppingBag, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import { useShop } from "../context/ShopContext";
import "./wishlist.css";

const isProductAvailable = (product) =>
  product.available !== false
  && product.inStock !== false
  && !(Number.isFinite(product.stockCount) && product.stockCount < 1);

const formatPrice = (price) => Number(price || 0).toLocaleString("en-IN");

export default function WishlistPage() {
  const {
    wishlist,
    wishlistCount,
    wishlistLoading,
    wishlistError,
    retryWishlistLoad,
    removeFromWishlist,
    moveWishlistToCart,
    showToast,
  } = useShop();

  const handleAddAllToCart = async () => {
    const availableItems = wishlist.filter(isProductAvailable);
    if (availableItems.length === 0) {
      showToast("There are no available wishlist products to move.", "warning");
      return;
    }
    for (const item of availableItems) {
      await moveWishlistToCart(item);
    }
  };

  return (
    <main className="wishlist-page">
      <div className="container wishlist-container">
        <div className="wishlist-breadcrumb">
          <Link to="/">Home</Link>
          <span>/</span>
          <span>My Wishlist</span>
        </div>

        <header className="wishlist-header">
          <div>
            <p className="wishlist-eyebrow">YOUR SAVED PICKS</p>
            <h1>My Wishlist</h1>
            <p>{wishlistCount} {wishlistCount === 1 ? "item" : "items"} saved for later</p>
          </div>
          {wishlistCount > 0 && !wishlistLoading && (
            <button type="button" className="btn btn-primary" onClick={handleAddAllToCart}>
              <ShoppingBag size={17} />
              <span>Move Available to Cart</span>
            </button>
          )}
        </header>

        {wishlistLoading ? (
          <section className="wishlist-state" role="status">
            <Loader2 className="wishlist-spinner" size={30} />
            <p>Loading your saved products…</p>
          </section>
        ) : wishlistError ? (
          <section className="wishlist-state wishlist-error" role="alert">
            <AlertCircle size={32} />
            <h2>Wishlist unavailable</h2>
            <p>{wishlistError}</p>
            <button type="button" className="btn btn-primary" onClick={retryWishlistLoad}>
              Try again
            </button>
          </section>
        ) : wishlistCount === 0 ? (
          <section className="wishlist-state wishlist-empty">
            <div className="wishlist-empty-icon"><Heart size={34} fill="currentColor" /></div>
            <h2>Your Wishlist is Empty</h2>
            <p>Save products you love and they’ll be waiting here when you’re ready.</p>
            <Link to="/shop" className="btn btn-primary btn-lg">
              Start exploring <ArrowRight size={18} />
            </Link>
          </section>
        ) : (
          <div className="wishlist-grid">
            {wishlist.map((item) => {
              const available = isProductAvailable(item);
              const itemId = item.id ?? item.productId;
              return (
                <article className={`wishlist-card${available ? "" : " wishlist-card-unavailable"}`} key={itemId}>
                  <div className="wishlist-image-wrap">
                    {item.image ? (
                      <img src={item.image} alt={item.name} />
                    ) : (
                      <div className="wishlist-image-placeholder" aria-hidden="true"><Package size={32} /></div>
                    )}
                    <button
                      type="button"
                      className="wishlist-remove"
                      onClick={() => removeFromWishlist(itemId)}
                      title="Remove from wishlist"
                      aria-label={`Remove ${item.name} from wishlist`}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                  <div className="wishlist-card-body">
                    {item.category && <span className="wishlist-category">{item.category}</span>}
                    {available ? (
                      <Link to={`/product/${itemId}`} className="wishlist-product-name">{item.name}</Link>
                    ) : (
                      <h2 className="wishlist-product-name">{item.name}</h2>
                    )}
                    <span className={`wishlist-availability ${available ? "is-available" : "is-unavailable"}`}>
                      {item.availability || (available ? "In stock" : "Out of stock")}
                    </span>
                    <div className="wishlist-price-row">
                      <strong>₹{formatPrice(item.price)}</strong>
                      {item.originalPrice > item.price && (
                        <del>₹{formatPrice(item.originalPrice)}</del>
                      )}
                    </div>
                    <button
                      type="button"
                      className="btn btn-primary wishlist-move-button"
                      onClick={() => moveWishlistToCart(item)}
                      disabled={!available}
                    >
                      <ShoppingBag size={16} />
                      <span>{available ? "Move to Cart" : "Unavailable"}</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
