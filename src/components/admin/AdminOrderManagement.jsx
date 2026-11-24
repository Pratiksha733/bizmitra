import React, { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { adminApi } from "../../services/adminApi";

const PAGE_LIMIT = 10;
const fieldStyle = {
  boxSizing: "border-box",
  padding: "0.65rem 0.75rem",
  border: "1px solid var(--border)",
  borderRadius: "var(--radius-md)",
  color: "var(--text-main)",
  background: "#ffffff",
  font: "inherit",
};
const money = (value) => `₹${Number(value || 0).toLocaleString("en-IN")}`;
const date = (value) => value ? new Date(value).toLocaleString("en-IN") : "—";

export default function AdminOrderManagement({ initialSelectedOrderId = "" }) {
  const [orders, setOrders] = useState([]);
  const [statuses, setStatuses] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, total: 0, totalPages: 0 });
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [selectedOrderId, setSelectedOrderId] = useState(initialSelectedOrderId);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [detailLoading, setDetailLoading] = useState(Boolean(initialSelectedOrderId));
  const [detailError, setDetailError] = useState("");
  const [savingStatus, setSavingStatus] = useState(false);
  const [nextStatus, setNextStatus] = useState("");

  useEffect(() => {
    let active = true;
    adminApi.getOrders({ search, status: statusFilter, page, limit: PAGE_LIMIT })
      .then((data) => {
        if (!active) return;
        setOrders(data.orders || []);
        setStatuses(data.statuses || []);
        setPagination(data.pagination || { page, total: 0, totalPages: 0 });
      })
      .catch((loadError) => {
        if (active) setError(loadError.message || "Failed to load orders.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [page, search, statusFilter]);

  useEffect(() => {
    if (!selectedOrderId) {
      return undefined;
    }
    let active = true;
    adminApi.getOrder(selectedOrderId)
      .then((data) => {
        if (!active) return;
        setSelectedOrder(data.order);
        setNextStatus(data.order.orderStatus);
      })
      .catch((loadError) => {
        if (active) setDetailError(loadError.message || "Failed to load order details.");
      })
      .finally(() => {
        if (active) setDetailLoading(false);
      });
    return () => { active = false; };
  }, [selectedOrderId]);

  const updateStatus = async () => {
    if (!selectedOrder || !nextStatus) return;
    setSavingStatus(true);
    setDetailError("");
    setNotice("");
    try {
      const data = await adminApi.updateOrderStatus(selectedOrder.orderId, nextStatus);
      setSelectedOrder(data.order);
      setNextStatus(data.order.orderStatus);
      setNotice(`Order ${data.order.orderNumber} status updated.`);
      const refreshed = await adminApi.getOrders({ search, status: statusFilter, page, limit: PAGE_LIMIT });
      setOrders(refreshed.orders || []);
      setPagination(refreshed.pagination || pagination);
    } catch (saveError) {
      setDetailError(saveError.message || "Failed to update order status.");
    } finally {
      setSavingStatus(false);
    }
  };

  return (
    <section style={{ display: "grid", gap: "1rem" }}>
      <div>
        <h2 style={{ color: "var(--primary)", margin: 0 }}>Order Management</h2>
        <p style={{ color: "var(--text-muted)", margin: "0.35rem 0 0" }}>Real customer orders. Status updates are restricted to authenticated administrators.</p>
      </div>
      {notice && <div role="status" style={{ color: "#166534", background: "#f0fdf4", padding: "0.75rem 1rem", borderRadius: "var(--radius-md)" }}>{notice}</div>}
      {error && <div role="alert" style={{ color: "#991b1b", background: "#fef2f2", padding: "0.75rem 1rem", borderRadius: "var(--radius-md)" }}>{error}</div>}

      <div style={{ display: "flex", gap: "0.65rem", flexWrap: "wrap" }}>
        <div style={{ position: "relative", flex: "1 1 260px", maxWidth: 440 }}>
          <Search size={16} style={{ position: "absolute", left: 12, top: 13, color: "var(--text-muted)" }} />
          <input aria-label="Search orders" placeholder="Search order or customer" value={search} onChange={(event) => { setLoading(true); setError(""); setSearch(event.target.value); setPage(1); }} style={{ ...fieldStyle, width: "100%", paddingLeft: 36 }} />
        </div>
        <select aria-label="Filter by order status" value={statusFilter} onChange={(event) => { setLoading(true); setError(""); setStatusFilter(event.target.value); setPage(1); }} style={fieldStyle}>
          <option value="">All statuses</option>
          {statuses.map((status) => <option key={status} value={status}>{status}</option>)}
        </select>
      </div>

      <div style={{ background: "#fff", border: "1px solid var(--border)", borderRadius: "var(--radius-lg)", overflow: "hidden", boxShadow: "var(--shadow-sm)" }}>
        {loading ? <p style={{ padding: "1rem" }}>Loading orders...</p> : error ? <p role="alert" style={{ padding: "1rem", color: "#991b1b" }}>{error}</p> : orders.length === 0 ? <p style={{ padding: "1rem", color: "var(--text-muted)" }}>No orders found.</p> : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
              <thead><tr style={{ background: "var(--bg-main)", color: "var(--text-muted)" }}><th style={{ padding: "0.8rem" }}>Order</th><th style={{ padding: "0.8rem" }}>Customer</th><th style={{ padding: "0.8rem" }}>Date</th><th style={{ padding: "0.8rem" }}>Items</th><th style={{ padding: "0.8rem" }}>Payment</th><th style={{ padding: "0.8rem" }}>Status</th><th style={{ padding: "0.8rem", textAlign: "right" }}>Amount</th></tr></thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.orderId} style={{ borderTop: "1px solid var(--border)", background: selectedOrderId === order.orderId ? "var(--bg-main)" : "#fff" }}>
                    <td style={{ padding: "0.75rem" }}><button type="button" onClick={() => { if (selectedOrderId === order.orderId) return; setDetailLoading(true); setDetailError(""); setSelectedOrder(null); setSelectedOrderId(order.orderId); }} style={{ border: 0, padding: 0, background: "transparent", color: "var(--primary)", cursor: "pointer", font: "inherit", fontWeight: 700 }}>{order.orderNumber}</button></td>
                    <td style={{ padding: "0.75rem" }}><div>{order.customerName}</div><div style={{ color: "var(--text-muted)", fontSize: "0.8rem" }}>{order.customerEmail}</div></td>
                    <td style={{ padding: "0.75rem", whiteSpace: "nowrap" }}>{date(order.orderDate)}</td>
                    <td style={{ padding: "0.75rem" }}>{order.products.reduce((sum, item) => sum + item.quantity, 0)}</td>
                    <td style={{ padding: "0.75rem" }}>{order.paymentMethod}<div style={{ color: "var(--text-muted)", fontSize: "0.8rem" }}>{order.paymentStatus}</div></td>
                    <td style={{ padding: "0.75rem" }}>{order.orderStatus}</td>
                    <td style={{ padding: "0.75rem", textAlign: "right", fontWeight: 700 }}>{money(order.totalAmount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "1rem" }}>
        <span style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>{pagination.total} orders</span>
        <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
          <button type="button" className="btn btn-outline" disabled={page <= 1 || loading} onClick={() => { setLoading(true); setPage((value) => value - 1); }}>Previous</button>
          <span>{pagination.totalPages ? `${page} / ${pagination.totalPages}` : "0 / 0"}</span>
          <button type="button" className="btn btn-outline" disabled={page >= pagination.totalPages || loading} onClick={() => { setLoading(true); setPage((value) => value + 1); }}>Next</button>
        </div>
      </div>

      {selectedOrderId && (
        <section style={{ background: "#fff", border: "1px solid var(--border)", borderRadius: "var(--radius-lg)", padding: "1.25rem", boxShadow: "var(--shadow-sm)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "1rem", flexWrap: "wrap" }}>
            <h3 style={{ margin: 0, color: "var(--primary)" }}>Order Details</h3>
            <button type="button" className="btn btn-outline" onClick={() => { setSelectedOrderId(""); setSelectedOrder(null); setNextStatus(""); setDetailError(""); }}>Close</button>
          </div>
          {detailLoading ? <p>Loading order details...</p> : detailError ? <p role="alert" style={{ color: "#991b1b" }}>{detailError}</p> : selectedOrder && (
            <>
              <div style={{ display: "flex", gap: "1rem 2rem", flexWrap: "wrap", margin: "1rem 0" }}>
                <span><strong>Order:</strong> {selectedOrder.orderNumber}</span>
                <span><strong>Customer:</strong> {selectedOrder.customerName} ({selectedOrder.customerEmail})</span>
                <span><strong>Date:</strong> {date(selectedOrder.orderDate)}</span>
                <span><strong>Payment:</strong> {selectedOrder.paymentMethod} / {selectedOrder.paymentStatus}</span>
                <span><strong>Total:</strong> {money(selectedOrder.totalAmount)}</span>
              </div>
              <h4 style={{ color: "var(--primary)", marginBottom: "0.5rem" }}>Items</h4>
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
                  <thead><tr style={{ background: "var(--bg-main)" }}><th style={{ padding: "0.65rem" }}>Product</th><th style={{ padding: "0.65rem" }}>Quantity</th><th style={{ padding: "0.65rem" }}>Price</th><th style={{ padding: "0.65rem" }}>Subtotal</th></tr></thead>
                  <tbody>{selectedOrder.products.map((item, index) => (
                    <tr key={`${item.productId}-${index}`} style={{ borderTop: "1px solid var(--border)" }}>
                      <td style={{ padding: "0.65rem" }}><div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>{item.productImage && <img src={item.productImage} alt="" style={{ width: 40, height: 40, objectFit: "contain" }} />}{item.productName}</div></td>
                      <td style={{ padding: "0.65rem" }}>{item.quantity}</td>
                      <td style={{ padding: "0.65rem" }}>{money(item.productPrice)}</td>
                      <td style={{ padding: "0.65rem" }}>{money(item.subtotal)}</td>
                    </tr>
                  ))}</tbody>
                </table>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "1.25rem", marginTop: "1.25rem" }}>
                <div>
                  <h4 style={{ color: "var(--primary)", margin: "0 0 0.5rem" }}>Delivery Address</h4>
                  <address style={{ color: "var(--text-main)", fontStyle: "normal", lineHeight: 1.6 }}>
                    {selectedOrder.deliveryAddress.fullName}<br />
                    {selectedOrder.deliveryAddress.house}, {selectedOrder.deliveryAddress.street}<br />
                    {selectedOrder.deliveryAddress.city}, {selectedOrder.deliveryAddress.state} {selectedOrder.deliveryAddress.pincode}<br />
                    Phone: {selectedOrder.deliveryAddress.phone}
                    {selectedOrder.deliveryAddress.instructions && <><br />Instructions: {selectedOrder.deliveryAddress.instructions}</>}
                  </address>
                </div>
                <div>
                  <h4 style={{ color: "var(--primary)", margin: "0 0 0.5rem" }}>Update Order Status</h4>
                  <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
                    <select aria-label="New order status" value={nextStatus} onChange={(event) => setNextStatus(event.target.value)} style={fieldStyle}>
                      {statuses.map((status) => <option key={status} value={status}>{status}</option>)}
                    </select>
                    <button type="button" className="btn btn-primary" disabled={savingStatus || nextStatus === selectedOrder.orderStatus} onClick={updateStatus}>{savingStatus ? "Saving..." : "Save Status"}</button>
                  </div>
                  <p style={{ color: "var(--text-muted)", fontSize: "0.82rem" }}>Payment status is read-only here and is not changed by order-status updates.</p>
                </div>
              </div>
            </>
          )}
        </section>
      )}
    </section>
  );
}
