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
const date = (value) => value ? new Date(value).toLocaleDateString("en-IN") : "—";

export default function AdminCustomerManagement() {
  const [customers, setCustomers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, total: 0, totalPages: 0 });
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedCustomerId, setSelectedCustomerId] = useState("");
  const [customerDetail, setCustomerDetail] = useState(null);
  const [detailPage, setDetailPage] = useState(1);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState("");

  useEffect(() => {
    let active = true;
    adminApi.getCustomers({ search, page, limit: PAGE_LIMIT })
      .then((data) => {
        if (!active) return;
        setCustomers(data.customers || []);
        setPagination(data.pagination || { page, total: 0, totalPages: 0 });
      })
      .catch((loadError) => {
        if (active) setError(loadError.message || "Failed to load customers.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [page, search]);

  useEffect(() => {
    if (!selectedCustomerId) {
      return undefined;
    }
    let active = true;
    adminApi.getCustomer(selectedCustomerId, { page: detailPage, limit: PAGE_LIMIT })
      .then((data) => {
        if (active) setCustomerDetail(data);
      })
      .catch((loadError) => {
        if (active) setDetailError(loadError.message || "Failed to load customer details.");
      })
      .finally(() => {
        if (active) setDetailLoading(false);
      });
    return () => { active = false; };
  }, [detailPage, selectedCustomerId]);

  return (
    <section style={{ display: "grid", gap: "1rem" }}>
      <div>
        <h2 style={{ color: "var(--primary)", margin: 0 }}>Customer Management</h2>
        <p style={{ color: "var(--text-muted)", margin: "0.35rem 0 0" }}>Registered customer accounts and order totals from MongoDB.</p>
      </div>

      <div style={{ position: "relative", maxWidth: 440 }}>
        <Search size={16} style={{ position: "absolute", left: 12, top: 13, color: "var(--text-muted)" }} />
        <input aria-label="Search customers" placeholder="Search name or email" value={search} onChange={(event) => { setLoading(true); setError(""); setSearch(event.target.value); setPage(1); }} style={{ ...fieldStyle, width: "100%", paddingLeft: 36 }} />
      </div>
      {error && <div role="alert" style={{ color: "#991b1b", background: "#fef2f2", padding: "0.75rem 1rem", borderRadius: "var(--radius-md)" }}>{error}</div>}

      <div style={{ background: "#fff", border: "1px solid var(--border)", borderRadius: "var(--radius-lg)", overflow: "hidden", boxShadow: "var(--shadow-sm)" }}>
        {loading ? <p style={{ padding: "1rem" }}>Loading customers...</p> : error ? <p role="alert" style={{ padding: "1rem", color: "#991b1b" }}>{error}</p> : customers.length === 0 ? <p style={{ padding: "1rem", color: "var(--text-muted)" }}>No customers found.</p> : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
              <thead><tr style={{ background: "var(--bg-main)", color: "var(--text-muted)" }}><th style={{ padding: "0.8rem" }}>Customer</th><th style={{ padding: "0.8rem" }}>Registered</th><th style={{ padding: "0.8rem" }}>Account</th><th style={{ padding: "0.8rem" }}>Orders</th><th style={{ padding: "0.8rem", textAlign: "right" }}>Paid Spending</th></tr></thead>
              <tbody>
                {customers.map((customer) => (
                  <tr key={customer.id} style={{ borderTop: "1px solid var(--border)" }}>
                    <td style={{ padding: "0.75rem" }}>
                      <button type="button" onClick={() => { if (selectedCustomerId === customer.id && detailPage === 1) return; setDetailLoading(true); setDetailError(""); setCustomerDetail(null); setSelectedCustomerId(customer.id); setDetailPage(1); }} style={{ textAlign: "left", border: 0, padding: 0, background: "transparent", color: "var(--primary)", cursor: "pointer", font: "inherit", fontWeight: 700 }}>
                        {customer.name}
                      </button>
                      <div style={{ color: "var(--text-muted)", fontSize: "0.83rem" }}>{customer.email}</div>
                    </td>
                    <td style={{ padding: "0.75rem" }}>{date(customer.registrationDate)}</td>
                    <td style={{ padding: "0.75rem" }}><span style={{ color: "#166534", background: "#f0fdf4", padding: "0.2rem 0.55rem", borderRadius: 999, fontSize: "0.8rem" }}>{customer.accountStatus}</span></td>
                    <td style={{ padding: "0.75rem" }}>{customer.totalOrders}</td>
                    <td style={{ padding: "0.75rem", textAlign: "right", fontWeight: 700 }}>{money(customer.totalSpending)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "1rem" }}>
        <span style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>{pagination.total} customers</span>
        <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
          <button type="button" className="btn btn-outline" disabled={page <= 1 || loading} onClick={() => { setLoading(true); setPage((value) => value - 1); }}>Previous</button>
          <span>{pagination.totalPages ? `${page} / ${pagination.totalPages}` : "0 / 0"}</span>
          <button type="button" className="btn btn-outline" disabled={page >= pagination.totalPages || loading} onClick={() => { setLoading(true); setPage((value) => value + 1); }}>Next</button>
        </div>
      </div>

      {selectedCustomerId && (
        <section style={{ background: "#fff", border: "1px solid var(--border)", borderRadius: "var(--radius-lg)", padding: "1.25rem", boxShadow: "var(--shadow-sm)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "1rem", flexWrap: "wrap" }}>
            <h3 style={{ margin: 0, color: "var(--primary)" }}>Customer Order History</h3>
            <button type="button" className="btn btn-outline" onClick={() => { setSelectedCustomerId(""); setCustomerDetail(null); setDetailError(""); }}>Close</button>
          </div>
          {detailLoading ? <p>Loading customer details...</p> : detailError ? <p role="alert" style={{ color: "#991b1b" }}>{detailError}</p> : customerDetail && (
            <>
              <div style={{ margin: "0.75rem 0 1rem", display: "flex", gap: "1.5rem", flexWrap: "wrap" }}>
                <span><strong>{customerDetail.customer.name}</strong> · {customerDetail.customer.email}</span>
                <span>{customerDetail.customer.totalOrders} total orders</span>
                <span>{money(customerDetail.customer.totalSpending)} paid spending</span>
              </div>
              {customerDetail.orders.length === 0 ? <p style={{ color: "var(--text-muted)" }}>This customer has not placed any orders.</p> : (
                <div style={{ overflowX: "auto" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
                    <thead><tr style={{ background: "var(--bg-main)", color: "var(--text-muted)" }}><th style={{ padding: "0.7rem" }}>Order</th><th style={{ padding: "0.7rem" }}>Date</th><th style={{ padding: "0.7rem" }}>Items</th><th style={{ padding: "0.7rem" }}>Payment</th><th style={{ padding: "0.7rem" }}>Status</th><th style={{ padding: "0.7rem", textAlign: "right" }}>Total</th></tr></thead>
                    <tbody>{customerDetail.orders.map((order) => (
                      <tr key={order.orderId} style={{ borderTop: "1px solid var(--border)" }}>
                        <td style={{ padding: "0.7rem", fontWeight: 700 }}>{order.orderNumber}</td>
                        <td style={{ padding: "0.7rem" }}>{date(order.orderDate)}</td>
                        <td style={{ padding: "0.7rem" }}>{order.products.reduce((sum, item) => sum + item.quantity, 0)}</td>
                        <td style={{ padding: "0.7rem" }}>{order.paymentMethod} · {order.paymentStatus}</td>
                        <td style={{ padding: "0.7rem" }}>{order.orderStatus}</td>
                        <td style={{ padding: "0.7rem", textAlign: "right" }}>{money(order.totalAmount)}</td>
                      </tr>
                    ))}</tbody>
                  </table>
                </div>
              )}
              <div style={{ display: "flex", justifyContent: "flex-end", alignItems: "center", gap: "0.6rem", marginTop: "1rem" }}>
                <button type="button" className="btn btn-outline" disabled={detailPage <= 1 || detailLoading} onClick={() => { setDetailLoading(true); setDetailPage((value) => value - 1); }}>Previous</button>
                <span>{customerDetail.pagination.totalPages ? `${detailPage} / ${customerDetail.pagination.totalPages}` : "0 / 0"}</span>
                <button type="button" className="btn btn-outline" disabled={detailPage >= customerDetail.pagination.totalPages || detailLoading} onClick={() => { setDetailLoading(true); setDetailPage((value) => value + 1); }}>Next</button>
              </div>
            </>
          )}
        </section>
      )}
    </section>
  );
}
