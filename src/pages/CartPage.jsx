import React from "react";
import { Link } from "react-router-dom";
import { AlertCircle, ArrowLeft, ArrowRight, Loader2, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useShop } from "../context/ShopContext";

const formatPrice = (price) => Number(price || 0).toLocaleString("en-IN");

export default function CartPage() {
  const {
    cart,
    cartCount,
    cartSubtotal,
    cartLoading,
    cartError,
    retryCartLoad,
    updateQuantity,
    removeFromCart,
    clearCart,
  } = useShop();
  const hasUnavailableItems = cart.some((item) => item.product?.isActive === false);

  const handleQuantityChange = (productId, delta) => {
    updateQuantity(productId, delta);
  };

  return (
    <main className="cart-page">
      <div className="container">
        <div className="cart-heading">
          <div className="cart-breadcrumb">
            <Link to="/">Home</Link>
            <span>/</span>
            <span>Shopping Cart</span>
          </div>
          <h1>
            Shopping Cart{" "}
            {!cartLoading && cartCount > 0 && <span>({cartCount} items)</span>}
          </h1>
        </div>

        {cartLoading ? (
          <div className="cart-loading" role="status">
            <Loader2 size={30} className="cart-spinner" />
            <span>Loading your cart…</span>
          </div>
        ) : cartError ? (
          <section className="cart-empty cart-load-error" role="alert">
            <AlertCircle size={34} />
            <h2>We couldn’t load your cart</h2>
            <p>{cartError}</p>
            <button type="button" className="btn btn-primary" onClick={retryCartLoad}>
              Try Again
            </button>
          </section>
        ) : cart.length === 0 ? (
          <section className="cart-empty">
            <div className="cart-empty-icon"><ShoppingBag size={36} /></div>
            <h2>Your shopping cart is empty</h2>
            <p>Explore the store and add something you love to your cart.</p>
            <Link to="/shop" className="btn btn-primary btn-lg">
              <span>Explore Products</span>
              <ArrowRight size={18} />
            </Link>
          </section>
        ) : (
          <div className="cart-layout">
            <section className="cart-items-panel" aria-label="Cart items">
              <div className="cart-table-header">
                <span>Product</span>
                <span>Unit Price</span>
                <span>Quantity</span>
                <span>Subtotal</span>
                <span aria-hidden="true"></span>
              </div>

              {cart.map((item) => {
                const product = item.product;
                const productId = product.id;
                const productAvailable = product.isActive !== false;
                const stockCount = productAvailable && Number.isFinite(product.stockCount) ? product.stockCount : 0;
                return (
                  <article className="cart-item-row" key={productId}>
                    <div className="cart-product">
                      <Link to={`/product/${productId}`} className="cart-product-image">
                        <img src={product.image} alt={product.name} />
                      </Link>
                      <div className="cart-product-details">
                        <span className="cart-product-category">{productAvailable ? product.category : "Unavailable"}</span>
                        <Link to={`/product/${productId}`} className="cart-product-name">
                          {product.name}
                        </Link>
                        {!productAvailable && <span className="cart-product-unavailable">No longer available. Remove this item before checkout.</span>}
                      </div>
                    </div>

                    <div className="cart-unit-price">
                      <span className="cart-mobile-label">Price</span>
                      ₹{formatPrice(product.price)}
                    </div>

                    <div className="cart-quantity">
                      <span className="cart-mobile-label">Quantity</span>
                      <div className="cart-quantity-control">
                        <button
                          type="button"
                          onClick={() => handleQuantityChange(productId, -1)}
                          disabled={!productAvailable || item.quantity <= 1}
                          aria-label={`Decrease ${product.name} quantity`}
                        >
                          <Minus size={14} />
                        </button>
                        <span aria-live="polite">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => handleQuantityChange(productId, 1)}
                          disabled={!productAvailable || item.quantity >= stockCount}
                          aria-label={`Increase ${product.name} quantity`}
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                    </div>

                    <div className="cart-item-subtotal">
                      <span className="cart-mobile-label">Subtotal</span>
                      ₹{formatPrice(item.subtotal ?? product.price * item.quantity)}
                    </div>

                    <button
                      type="button"
                      className="cart-remove-button"
                      onClick={() => removeFromCart(productId)}
                      title="Remove item"
                      aria-label={`Remove ${product.name} from cart`}
                    >
                      <Trash2 size={17} />
                    </button>
                  </article>
                );
              })}

              <div className="cart-panel-actions">
                <Link to="/shop" className="cart-continue-link">
                  <ArrowLeft size={16} />
                  Continue Shopping
                </Link>
                <button type="button" className="cart-clear-button" onClick={clearCart}>
                  <Trash2 size={15} />
                  Clear Cart
                </button>
              </div>
            </section>

            <aside className="cart-summary">
              <h2>Cart Summary</h2>
              <div className="cart-summary-total">
                <span>Total ({cartCount} items)</span>
                <strong>₹{formatPrice(cartSubtotal)}</strong>
              </div>
              <p>{hasUnavailableItems ? "Remove unavailable products before continuing to checkout." : "Prices and totals are based on current product information."}</p>
              <Link
                to="/checkout"
                aria-disabled={hasUnavailableItems}
                onClick={(event) => {
                  if (hasUnavailableItems) event.preventDefault();
                }}
                className="btn btn-primary cart-summary-button"
              >
                Proceed to Checkout
                <ArrowRight size={17} />
              </Link>
            </aside>
          </div>
        )}
      </div>

      <style>{`
        .cart-page { min-height: 80vh; padding: 2.5rem 0 4rem; background: var(--bg-main); }
        .cart-heading { margin-bottom: 2rem; }
        .cart-breadcrumb { display: flex; align-items: center; gap: 8px; margin-bottom: .5rem; color: var(--text-muted); font-size: .85rem; }
        .cart-breadcrumb a { color: inherit; }
        .cart-breadcrumb > :last-child { color: var(--primary); font-weight: 600; }
        .cart-heading h1 { color: var(--primary); font-size: 2rem; font-weight: 800; }
        .cart-heading h1 span { color: var(--text-muted); font-size: 1.1rem; font-weight: 600; }
        .cart-layout { display: grid; grid-template-columns: minmax(0, 1.8fr) minmax(260px, .8fr); gap: 1.5rem; align-items: start; }
        .cart-items-panel, .cart-summary, .cart-empty { overflow: hidden; border: 1px solid var(--border); border-radius: var(--radius-lg); background: #fff; box-shadow: var(--shadow-sm); }
        .cart-table-header, .cart-item-row { display: grid; grid-template-columns: minmax(220px, 2.5fr) minmax(85px, .8fr) minmax(115px, 1fr) minmax(95px, .9fr) 32px; align-items: center; gap: .75rem; }
        .cart-table-header { padding: .9rem 1.25rem; border-bottom: 1px solid var(--border); background: var(--bg-main); color: var(--text-muted); font-size: .75rem; font-weight: 700; letter-spacing: .04em; text-transform: uppercase; }
        .cart-table-header > :not(:first-child) { text-align: center; }
        .cart-table-header > :nth-last-child(2) { text-align: right; }
        .cart-item-row { padding: 1.1rem 1.25rem; border-bottom: 1px solid var(--border); }
        .cart-product { display: flex; min-width: 0; align-items: center; gap: .85rem; }
        .cart-product-image { width: 68px; height: 68px; flex: 0 0 68px; overflow: hidden; border: 1px solid var(--border); border-radius: var(--radius-sm); }
        .cart-product-image img { width: 100%; height: 100%; object-fit: cover; }
        .cart-product-details { min-width: 0; }
        .cart-product-category { display: block; overflow: hidden; color: var(--text-muted); font-size: .7rem; font-weight: 700; text-overflow: ellipsis; text-transform: uppercase; white-space: nowrap; }
        .cart-product-name { display: block; margin-top: 3px; color: var(--text-main); font-size: .9rem; font-weight: 700; line-height: 1.35; }
        .cart-product-unavailable { display: block; margin-top: .25rem; color: #b91c1c; font-size: .75rem; }
        .cart-unit-price, .cart-quantity, .cart-item-subtotal { text-align: center; font-size: .9rem; font-weight: 600; }
        .cart-item-subtotal { color: var(--primary); font-weight: 800; text-align: right; }
        .cart-quantity-control { display: inline-flex; align-items: center; border: 1px solid var(--border); border-radius: var(--radius-sm); background: var(--bg-main); }
        .cart-quantity-control button { display: grid; width: 32px; height: 34px; place-items: center; color: var(--text-main); }
        .cart-quantity-control button:disabled { color: var(--text-light); cursor: not-allowed; }
        .cart-quantity-control span { min-width: 28px; text-align: center; font-size: .86rem; font-weight: 700; }
        .cart-remove-button { justify-self: end; padding: 6px; color: var(--text-light); }
        .cart-remove-button:hover { color: #ef4444; }
        .cart-panel-actions { display: flex; justify-content: space-between; align-items: center; gap: 1rem; padding: 1rem 1.25rem; background: #F9EDEE; }
        .cart-continue-link, .cart-clear-button { display: inline-flex; align-items: center; gap: 6px; font-size: .85rem; font-weight: 600; }
        .cart-continue-link { color: var(--primary); }
        .cart-clear-button { color: #ef4444; }
        .cart-summary { padding: 1.5rem; }
        .cart-summary h2 { margin-bottom: 1.25rem; color: var(--primary); font-size: 1.15rem; font-weight: 800; }
        .cart-summary-total { display: flex; justify-content: space-between; gap: 1rem; border-top: 1px solid var(--border); border-bottom: 1px solid var(--border); padding: 1rem 0; color: var(--text-muted); font-size: .9rem; }
        .cart-summary-total strong { color: var(--primary); font-size: 1.1rem; }
        .cart-summary p { margin: 1rem 0 1.25rem; color: var(--text-muted); font-size: .8rem; line-height: 1.5; }
        .cart-summary-button { width: 100%; justify-content: center; }
        .cart-summary-button[aria-disabled="true"] { cursor: not-allowed; opacity: .55; }
        .cart-empty { max-width: 560px; margin: 2rem auto; padding: 4rem 2rem; text-align: center; }
        .cart-empty-icon { display: grid; width: 76px; height: 76px; margin: 0 auto 1.25rem; place-items: center; border-radius: 50%; background: var(--primary-subtle); color: var(--primary); }
        .cart-empty h2 { margin-bottom: .5rem; color: var(--primary); font-size: 1.4rem; font-weight: 800; }
        .cart-empty p { margin-bottom: 1.5rem; color: var(--text-muted); font-size: .9rem; }
        .cart-loading { display: flex; min-height: 35vh; align-items: center; justify-content: center; gap: .75rem; color: var(--text-muted); }
        .cart-load-error { color: #b91c1c; }
        .cart-load-error h2 { margin-top: .75rem; }
        .cart-load-error p { overflow-wrap: anywhere; }
        .cart-spinner { color: var(--primary); animation: cart-spin 1s linear infinite; }
        .cart-mobile-label { display: none; }
        @keyframes cart-spin { to { transform: rotate(360deg); } }
        @media (max-width: 850px) {
          .cart-layout { grid-template-columns: 1fr; }
          .cart-summary { max-width: none; }
        }
        @media (max-width: 620px) {
          .cart-page { padding: 1.5rem 0 3rem; }
          .cart-heading h1 { font-size: 1.65rem; }
          .cart-table-header { display: none; }
          .cart-item-row { grid-template-columns: minmax(0, 1fr) auto; gap: .85rem; padding: 1rem; }
          .cart-product { grid-column: 1 / -1; }
          .cart-product-image { width: 62px; height: 62px; flex-basis: 62px; }
          .cart-unit-price, .cart-quantity, .cart-item-subtotal { display: flex; align-items: center; justify-content: space-between; gap: .5rem; text-align: left; }
          .cart-mobile-label { display: inline; color: var(--text-muted); font-size: .77rem; font-weight: 600; }
          .cart-item-subtotal { color: var(--primary); }
          .cart-remove-button { grid-column: 2; grid-row: 2; }
          .cart-panel-actions { align-items: flex-start; padding: .9rem 1rem; }
          .cart-continue-link, .cart-clear-button { font-size: .78rem; }
          .cart-empty { padding: 3rem 1.25rem; }
        }
      `}</style>
    </main>
  );
}
