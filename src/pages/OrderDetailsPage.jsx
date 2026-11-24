import React, { useEffect, useState } from "react";
import { AlertCircle, ArrowLeft, Loader2, PackageCheck, Package } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { ordersApi } from "../services/ordersApi";
import OrderStatusProgress from "../components/orders/OrderStatusProgress";
import "./orders.css";

const formatPrice = (price) => Number(price || 0).toLocaleString("en-IN");
const formatDate = (date) => new Date(date).toLocaleString("en-IN", {
  day: "numeric",
  month: "long",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

export default function OrderDetailsPage() {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;
    const loadOrder = async () => {
      setLoading(true);
      setError("");
      try {
        const customerOrder = await ordersApi.getOrder(orderId);
        if (active) setOrder(customerOrder);
      } catch (requestError) {
        if (active) setError(requestError.message || "Unable to load this order.");
      } finally {
        if (active) setLoading(false);
      }
    };

    loadOrder();
    return () => {
      active = false;
    };
  }, [orderId, retry]);

  return (
    <main className="orders-page">
      <div className="container orders-container orders-detail-container">
        <Link className="orders-back-link" to="/my-orders"><ArrowLeft size={17} /> Back to My Orders</Link>
        {loading ? (
          <div className="orders-state" role="status">
            <Loader2 className="orders-spinner" size={30} />
            <span>Loading order details…</span>
          </div>
        ) : error ? (
          <section className="orders-state orders-state-error" role="alert">
            <AlertCircle size={32} />
            <h1>Order details unavailable</h1>
            <p>{error}</p>
            <button className="btn btn-primary" type="button" onClick={() => setRetry((value) => value + 1)}>
              Try again
            </button>
          </section>
        ) : order && (
          <article className="order-detail-card">
            <header className="order-detail-header">
              <div>
                <p className="orders-eyebrow">ORDER DETAILS</p>
                <h1>{order.orderNumber}</h1>
                <p>Placed on {formatDate(order.orderDate)}</p>
              </div>
              <span className={`order-status-badge order-status-${order.orderStatus.toLowerCase().replace(/\s+/g, "-")}`}>
                {order.orderStatus}
              </span>
            </header>

            <section className="order-detail-tracking">
              <h2>Delivery progress</h2>
              <OrderStatusProgress status={order.orderStatus} />
            </section>

            <section className="order-detail-section">
              <h2><PackageCheck size={19} /> Items in this order</h2>
              <div className="order-detail-products">
                {order.products.map((item) => (
                  <div className="order-detail-product" key={item.productId}>
                    {item.productImage ? (
                      <img src={item.productImage} alt={item.productName} />
                    ) : (
                      <div className="order-product-image-placeholder" aria-hidden="true"><Package size={22} /></div>
                    )}
                    <div className="order-detail-product-info">
                      <strong>{item.productName}</strong>
                      <span>Quantity: {item.quantity}</span>
                      <span>₹{formatPrice(item.productPrice)} each</span>
                    </div>
                    <strong className="order-detail-product-total">₹{formatPrice(item.subtotal)}</strong>
                  </div>
                ))}
              </div>
              <div className="order-detail-total">
                <span>Total amount</span>
                <strong>₹{formatPrice(order.totalAmount)}</strong>
              </div>
            </section>

            <section className="order-detail-info-grid">
              <div className="order-detail-info">
                <h2>Payment</h2>
                <p>{order.paymentMethod}</p>
                <span className={`payment-status payment-status-${order.paymentStatus.toLowerCase()}`}>
                  {order.paymentStatus}
                </span>
              </div>
              <div className="order-detail-info">
                <h2>Order status</h2>
                <span className={`order-status-badge order-status-${order.orderStatus.toLowerCase().replace(/\s+/g, "-")}`}>
                  {order.orderStatus}
                </span>
              </div>
              {order.deliveryAddress && (
                <div className="order-detail-info order-delivery-address">
                  <h2>Delivery address</h2>
                  <address>
                    <strong>{order.deliveryAddress.fullName}</strong>
                    <span>{order.deliveryAddress.house}, {order.deliveryAddress.street}</span>
                    <span>{order.deliveryAddress.city}, {order.deliveryAddress.state} {order.deliveryAddress.pincode}</span>
                    <span>Phone: {order.deliveryAddress.phone}</span>
                    {order.deliveryAddress.instructions && <span>Note: {order.deliveryAddress.instructions}</span>}
                  </address>
                </div>
              )}
            </section>
          </article>
        )}
      </div>
    </main>
  );
}
