import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { AlertCircle, CheckCircle2, Loader2, PackageCheck, ShoppingBag } from "lucide-react";
import { checkoutApi } from "../services/checkoutApi";

const formatPrice = (price) => Number(price || 0).toLocaleString("en-IN");

export default function OrderConfirmationPage() {
  const { orderNumber } = useParams();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const loadOrder = async () => {
      setLoading(true);
      setError("");
      try {
        const savedOrder = await checkoutApi.getConfirmation(orderNumber);
        if (active) setOrder(savedOrder);
      } catch (requestError) {
        if (active) setError(requestError.message || "Unable to load order confirmation.");
      } finally {
        if (active) setLoading(false);
      }
    };

    loadOrder();
    return () => {
      active = false;
    };
  }, [orderNumber]);

  return (
    <main className="order-confirmation-page">
      <div className="container">
        {loading ? (
          <div className="confirmation-loading" role="status">
            <Loader2 size={30} className="confirmation-spinner" />
            <span>Loading your order confirmation…</span>
          </div>
        ) : error ? (
          <section className="confirmation-error" role="alert">
            <AlertCircle size={30} />
            <h1>Order confirmation unavailable</h1>
            <p>{error}</p>
            <Link to="/shop" className="btn btn-primary">Continue Shopping</Link>
          </section>
        ) : order && (
          <section className="confirmation-card">
            <div className="confirmation-success-icon"><CheckCircle2 size={38} /></div>
            <p className="confirmation-eyebrow">ORDER PLACED</p>
            <h1>Thank you for your order</h1>
            <p className="confirmation-intro">Your order has been saved successfully.</p>

            <div className="confirmation-order-number">
              <span>Order number</span>
              <strong>{order.orderNumber}</strong>
            </div>

            <div className="confirmation-status-grid">
              <div><span>Order status</span><strong>{order.orderStatus}</strong></div>
              <div><span>Payment</span><strong>{order.paymentMethod}</strong></div>
              <div><span>Payment status</span><strong>{order.paymentStatus}</strong></div>
              <div><span>Order date</span><strong>{new Date(order.orderDate).toLocaleString("en-IN")}</strong></div>
            </div>

            <div className="confirmation-content-grid">
              <div className="confirmation-section">
                <h2><ShoppingBag size={17} /> Items</h2>
                {order.products.map((item) => (
                  <div className="confirmation-product" key={item.productId}>
                    <div>
                      <strong>{item.productName}</strong>
                      <span>Qty {item.quantity} × ₹{formatPrice(item.productPrice)}</span>
                    </div>
                    <b>₹{formatPrice(item.subtotal)}</b>
                  </div>
                ))}
                <div className="confirmation-total">
                  <span>Total</span>
                  <strong>₹{formatPrice(order.totalAmount)}</strong>
                </div>
              </div>

              <div className="confirmation-section">
                <h2><PackageCheck size={17} /> Delivery address</h2>
                <address>
                  <strong>{order.deliveryAddress.fullName}</strong>
                  <span>{order.deliveryAddress.house}, {order.deliveryAddress.street}</span>
                  <span>{order.deliveryAddress.city}, {order.deliveryAddress.state} {order.deliveryAddress.pincode}</span>
                  <span>Phone: {order.deliveryAddress.phone}</span>
                  {order.deliveryAddress.instructions && <span>Note: {order.deliveryAddress.instructions}</span>}
                </address>
              </div>
            </div>

            <p className="confirmation-cod-note">Cash on Delivery — payment is due when your order arrives.</p>
            <Link to="/shop" className="btn btn-primary confirmation-shop-button">Continue Shopping</Link>
          </section>
        )}
      </div>

      <style>{`
        .order-confirmation-page { min-height: 75vh; padding: 3rem 0 4rem; background: var(--bg-main); }
        .confirmation-card, .confirmation-error { max-width: 860px; margin: 0 auto; padding: 2rem; border: 1px solid var(--border); border-radius: var(--radius-lg); background: #fff; box-shadow: var(--shadow-sm); }
        .confirmation-card { text-align: center; }
        .confirmation-success-icon { display: grid; width: 72px; height: 72px; margin: 0 auto .85rem; place-items: center; border-radius: 50%; background: #dcfce7; color: #15803d; }
        .confirmation-eyebrow { color: #15803d; font-size: .75rem; font-weight: 800; letter-spacing: .1em; }
        .confirmation-card h1, .confirmation-error h1 { margin-top: .35rem; color: var(--primary); font-size: 1.8rem; font-weight: 800; }
        .confirmation-intro { margin-top: .45rem; color: var(--text-muted); font-size: .9rem; }
        .confirmation-order-number { display: flex; flex-direction: column; gap: .3rem; margin: 1.5rem auto; padding: .9rem; border: 1px dashed var(--primary); border-radius: var(--radius-md); background: var(--primary-subtle); }
        .confirmation-order-number span, .confirmation-status-grid span { color: var(--text-muted); font-size: .76rem; }
        .confirmation-order-number strong { color: var(--primary); font-size: 1.12rem; letter-spacing: .04em; }
        .confirmation-status-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: .75rem; padding: 1rem 0; border-top: 1px solid var(--border); border-bottom: 1px solid var(--border); }
        .confirmation-status-grid div { display: flex; flex-direction: column; gap: .35rem; }
        .confirmation-status-grid strong { color: var(--text-main); font-size: .82rem; }
        .confirmation-content-grid { display: grid; grid-template-columns: 1.2fr 1fr; gap: 1rem; margin-top: 1.25rem; text-align: left; }
        .confirmation-section { padding: 1rem; border: 1px solid var(--border); border-radius: var(--radius-md); }
        .confirmation-section h2 { display: flex; align-items: center; gap: 7px; margin-bottom: .85rem; color: var(--primary); font-size: .96rem; font-weight: 800; }
        .confirmation-product { display: flex; justify-content: space-between; gap: 1rem; padding: .65rem 0; border-bottom: 1px solid var(--border); }
        .confirmation-product div, .confirmation-section address { display: flex; flex-direction: column; gap: 4px; }
        .confirmation-product strong, .confirmation-section address strong { color: var(--text-main); font-size: .84rem; }
        .confirmation-product span, .confirmation-section address span { color: var(--text-muted); font-size: .78rem; line-height: 1.4; }
        .confirmation-product b { color: var(--text-main); font-size: .82rem; white-space: nowrap; }
        .confirmation-total { display: flex; justify-content: space-between; padding-top: .85rem; color: var(--primary); font-weight: 800; }
        .confirmation-section address { font-style: normal; }
        .confirmation-cod-note { margin: 1.25rem 0; color: var(--text-muted); font-size: .83rem; }
        .confirmation-shop-button { justify-content: center; }
        .confirmation-error { display: flex; flex-direction: column; align-items: center; gap: .75rem; color: #b91c1c; text-align: center; }
        .confirmation-error p { margin-bottom: .5rem; color: var(--text-muted); font-size: .9rem; }
        .confirmation-loading { display: flex; min-height: 40vh; align-items: center; justify-content: center; gap: .75rem; color: var(--text-muted); }
        .confirmation-spinner { color: var(--primary); animation: confirmation-spin 1s linear infinite; }
        @keyframes confirmation-spin { to { transform: rotate(360deg); } }
        @media (max-width: 650px) {
          .order-confirmation-page { padding: 1.5rem 0 3rem; }
          .confirmation-card, .confirmation-error { padding: 1.1rem; }
          .confirmation-card h1, .confirmation-error h1 { font-size: 1.5rem; }
          .confirmation-status-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
          .confirmation-content-grid { grid-template-columns: 1fr; }
        }
      `}</style>
    </main>
  );
}
