import React, { useEffect, useState } from "react";
import { AlertCircle, ArrowRight, Loader2, Package, ShoppingBag } from "lucide-react";
import { Link } from "react-router-dom";
import { ordersApi } from "../services/ordersApi";
import OrderStatusProgress from "../components/orders/OrderStatusProgress";
import "./orders.css";

const formatPrice = (price) => Number(price || 0).toLocaleString("en-IN");
const formatDate = (date) => new Date(date).toLocaleDateString("en-IN", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

export default function MyOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;
    const loadOrders = async () => {
      setLoading(true);
      setError("");
      try {
        const customerOrders = await ordersApi.getOrders();
        if (active) setOrders(customerOrders);
      } catch (requestError) {
        if (active) setError(requestError.message || "Unable to load your orders.");
      } finally {
        if (active) setLoading(false);
      }
    };

    loadOrders();
    return () => {
      active = false;
    };
  }, [retry]);

  return (
    <main className="orders-page">
      <div className="container orders-container">
        <header className="orders-page-heading">
          <div>
            <p className="orders-eyebrow">YOUR ACCOUNT</p>
            <h1>My Orders</h1>
            <p>View your purchases, payment details, and order status.</p>
          </div>
          <Link className="btn btn-outline orders-shop-link" to="/shop">
            <ShoppingBag size={17} /> Continue shopping
          </Link>
        </header>

        {loading ? (
          <div className="orders-state" role="status">
            <Loader2 className="orders-spinner" size={30} />
            <span>Loading your orders…</span>
          </div>
        ) : error ? (
          <section className="orders-state orders-state-error" role="alert">
            <AlertCircle size={32} />
            <h2>We couldn’t load your orders</h2>
            <p>{error}</p>
            <button className="btn btn-primary" type="button" onClick={() => setRetry((value) => value + 1)}>
              Try again
            </button>
          </section>
        ) : orders.length === 0 ? (
          <section className="orders-state orders-empty-state">
            <div className="orders-empty-icon"><Package size={32} /></div>
            <h2>No orders yet</h2>
            <p>Your orders will appear here after you complete a purchase.</p>
            <Link className="btn btn-primary" to="/shop">Explore the shop</Link>
          </section>
        ) : (
          <div className="orders-list">
            {orders.map((order) => (
              <article className="order-card" key={order.orderId}>
                <header className="order-card-header">
                  <div className="order-card-number">
                    <span>Order number</span>
                    <strong>{order.orderNumber}</strong>
                  </div>
                  <div className="order-card-date">
                    <span>Order date</span>
                    <strong>{formatDate(order.orderDate)}</strong>
                  </div>
                  <span className={`order-status-badge order-status-${order.orderStatus.toLowerCase().replace(/\s+/g, "-")}`}>
                    {order.orderStatus}
                  </span>
                </header>

                <div className="order-card-progress">
                  <OrderStatusProgress status={order.orderStatus} compact />
                </div>

                <div className="order-card-products">
                  {order.products.map((item) => (
                    <div className="order-list-product" key={item.productId}>
                      {item.productImage ? (
                        <img src={item.productImage} alt={item.productName} />
                      ) : (
                        <div className="order-product-image-placeholder" aria-hidden="true"><Package size={22} /></div>
                      )}
                      <div className="order-list-product-info">
                        <strong>{item.productName}</strong>
                        <span>Qty {item.quantity} × ₹{formatPrice(item.productPrice)}</span>
                      </div>
                      <strong className="order-list-product-total">₹{formatPrice(item.subtotal)}</strong>
                    </div>
                  ))}
                </div>

                <footer className="order-card-footer">
                  <div className="order-card-payment">
                    <span>{order.paymentMethod}</span>
                    <span className={`payment-status payment-status-${order.paymentStatus.toLowerCase()}`}>
                      Payment {order.paymentStatus}
                    </span>
                  </div>
                  <div className="order-card-total">
                    <span>Total amount</span>
                    <strong>₹{formatPrice(order.totalAmount)}</strong>
                  </div>
                  <Link className="btn btn-primary btn-sm order-details-link" to={`/my-orders/${order.orderId}`}>
                    View details <ArrowRight size={15} />
                  </Link>
                </footer>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
