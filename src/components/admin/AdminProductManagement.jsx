import React, { useCallback, useEffect, useState } from "react";
import { Pencil, Plus, Search, Trash2, X } from "lucide-react";
import { adminApi } from "../../services/adminApi";

const PAGE_LIMIT = 10;
const blankProduct = {
  name: "",
  description: "",
  category: "",
  price: "",
  originalPrice: "",
  stockCount: "",
  image: "",
  features: "",
  specifications: "{}",
};

const fieldStyle = {
  width: "100%",
  boxSizing: "border-box",
  padding: "0.65rem 0.75rem",
  border: "1px solid var(--border)",
  borderRadius: "var(--radius-md)",
  color: "var(--text-main)",
  background: "#ffffff",
  font: "inherit",
};

const money = (value) => `₹${Number(value || 0).toLocaleString("en-IN")}`;

export default function AdminProductManagement() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, total: 0, totalPages: 0 });
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [form, setForm] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const loadProducts = useCallback(async () => {
    try {
      const data = await adminApi.getProducts({ search, page, limit: PAGE_LIMIT });
      setProducts(data.products || []);
      setCategories(data.categories || []);
      setPagination(data.pagination || { page, total: 0, totalPages: 0 });
    } catch (loadError) {
      setError(loadError.message || "Failed to load products.");
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const startCreate = () => {
    setEditingId(null);
    setForm({ ...blankProduct });
    setFormError("");
    setNotice("");
  };

  const startEdit = (product) => {
    setEditingId(product.id);
    setForm({
      name: product.name || "",
      description: product.description || "",
      category: product.category || "",
      price: String(product.price ?? ""),
      originalPrice: product.originalPrice === undefined ? "" : String(product.originalPrice),
      stockCount: String(product.stockCount ?? 0),
      image: product.image || "",
      features: Array.isArray(product.features) ? product.features.join("\n") : "",
      specifications: JSON.stringify(product.specifications || {}, null, 2),
    });
    setFormError("");
    setNotice("");
  };

  const closeForm = () => {
    setForm(null);
    setEditingId(null);
    setFormError("");
  };

  const submitProduct = async (event) => {
    event.preventDefault();
    setSaving(true);
    setFormError("");
    setNotice("");
    try {
      let specifications;
      try {
        specifications = JSON.parse(form.specifications || "{}");
      } catch {
        throw new Error("Specifications must be valid JSON.");
      }
      if (!specifications || Array.isArray(specifications) || typeof specifications !== "object") {
        throw new Error("Specifications must be a JSON object.");
      }
      const product = {
        ...form,
        price: Number(form.price),
        originalPrice: form.originalPrice === "" ? undefined : Number(form.originalPrice),
        stockCount: Number(form.stockCount),
        features: form.features.split(/\r?\n/).map((feature) => feature.trim()).filter(Boolean),
        specifications,
      };
      if (editingId === null) {
        await adminApi.createProduct(product);
        setNotice("Product added to the database.");
      } else {
        await adminApi.updateProduct(editingId, product);
        setNotice("Product changes saved.");
      }
      closeForm();
      setLoading(true);
      setError("");
      await loadProducts();
    } catch (saveError) {
      setFormError(saveError.message || "Failed to save product.");
    } finally {
      setSaving(false);
    }
  };

  const deleteProduct = async (product) => {
    if (!window.confirm(`Delete "${product.name}" from the catalog? Existing order snapshots will be retained.`)) return;
    setError("");
    setNotice("");
    setLoading(true);
    try {
      await adminApi.deleteProduct(product.id);
      setNotice("Product deleted.");
      await loadProducts();
    } catch (deleteError) {
      setError(deleteError.message || "Failed to delete product.");
      setLoading(false);
    }
  };

  return (
    <section style={{ display: "grid", gap: "1rem" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "1rem", flexWrap: "wrap" }}>
        <div>
          <h2 style={{ color: "var(--primary)", margin: 0 }}>Product Catalog</h2>
          <p style={{ color: "var(--text-muted)", margin: "0.35rem 0 0" }}>Products and stock are loaded from MongoDB.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={startCreate}>
          <Plus size={16} /> Add Product
        </button>
      </div>

      {notice && <div role="status" style={{ color: "#166534", background: "#f0fdf4", padding: "0.75rem 1rem", borderRadius: "var(--radius-md)" }}>{notice}</div>}
      {error && <div role="alert" style={{ color: "#991b1b", background: "#fef2f2", padding: "0.75rem 1rem", borderRadius: "var(--radius-md)" }}>{error}</div>}

      {form && (
        <form onSubmit={submitProduct} style={{ background: "#fff", border: "1px solid var(--border)", borderRadius: "var(--radius-lg)", padding: "1.25rem", display: "grid", gap: "1rem", boxShadow: "var(--shadow-sm)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h3 style={{ margin: 0, color: "var(--primary)" }}>{editingId === null ? "Add Product" : "Edit Product"}</h3>
            <button type="button" onClick={closeForm} aria-label="Close product form" style={{ border: 0, background: "transparent", cursor: "pointer", color: "var(--text-muted)" }}><X size={20} /></button>
          </div>
          {formError && <div role="alert" style={{ color: "#991b1b" }}>{formError}</div>}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: "0.85rem" }}>
            <label style={{ display: "grid", gap: "0.35rem" }}>Product name<input required minLength={2} maxLength={200} style={fieldStyle} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></label>
            <label style={{ display: "grid", gap: "0.35rem" }}>Category
              <select required style={fieldStyle} value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}>
                <option value="" disabled>Select a category</option>
                {categories.map((category) => <option key={category.name} value={category.name}>{category.name}</option>)}
              </select>
            </label>
            <label style={{ display: "grid", gap: "0.35rem" }}>Selling price (₹)<input required type="number" min="0" step="0.01" style={fieldStyle} value={form.price} onChange={(event) => setForm({ ...form, price: event.target.value })} /></label>
            <label style={{ display: "grid", gap: "0.35rem" }}>Original price (₹)<input type="number" min="0" step="0.01" style={fieldStyle} value={form.originalPrice} onChange={(event) => setForm({ ...form, originalPrice: event.target.value })} /></label>
            <label style={{ display: "grid", gap: "0.35rem" }}>Stock quantity<input required type="number" min="0" step="1" style={fieldStyle} value={form.stockCount} onChange={(event) => setForm({ ...form, stockCount: event.target.value })} /></label>
            <label style={{ display: "grid", gap: "0.35rem" }}>Image URL<input required type="url" maxLength={2048} placeholder="https://..." style={fieldStyle} value={form.image} onChange={(event) => setForm({ ...form, image: event.target.value })} /></label>
          </div>
          {form.image && (
            <img src={form.image} alt="Product image preview" onError={(event) => { event.currentTarget.style.display = "none"; }} onLoad={(event) => { event.currentTarget.style.display = "block"; }} style={{ maxWidth: 140, maxHeight: 140, objectFit: "contain", border: "1px solid var(--border)", borderRadius: "var(--radius-md)", padding: 6 }} />
          )}
          <label style={{ display: "grid", gap: "0.35rem" }}>Description<textarea required maxLength={10000} rows={3} style={{ ...fieldStyle, resize: "vertical" }} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} /></label>
          <label style={{ display: "grid", gap: "0.35rem" }}>Features (one per line)<textarea rows={3} style={{ ...fieldStyle, resize: "vertical" }} value={form.features} onChange={(event) => setForm({ ...form, features: event.target.value })} /></label>
          <label style={{ display: "grid", gap: "0.35rem" }}>Specifications (JSON object)<textarea rows={4} style={{ ...fieldStyle, resize: "vertical", fontFamily: "monospace" }} value={form.specifications} onChange={(event) => setForm({ ...form, specifications: event.target.value })} /></label>
          <div style={{ display: "flex", gap: "0.6rem" }}>
            <button className="btn btn-primary" disabled={saving} type="submit">{saving ? "Saving..." : "Save Product"}</button>
            <button className="btn btn-outline" type="button" onClick={closeForm}>Cancel</button>
          </div>
        </form>
      )}

      <div style={{ display: "flex", gap: "0.65rem", maxWidth: 440 }}>
        <div style={{ position: "relative", flex: 1 }}>
          <Search size={16} style={{ position: "absolute", left: 12, top: 13, color: "var(--text-muted)" }} />
          <input aria-label="Search products" placeholder="Search products or categories" value={search} onChange={(event) => { setLoading(true); setError(""); setSearch(event.target.value); setPage(1); }} style={{ ...fieldStyle, paddingLeft: 36 }} />
        </div>
      </div>

      <div style={{ background: "#fff", border: "1px solid var(--border)", borderRadius: "var(--radius-lg)", overflow: "hidden", boxShadow: "var(--shadow-sm)" }}>
        {loading ? <p style={{ padding: "1rem" }}>Loading products...</p> : error ? <p role="alert" style={{ padding: "1rem", color: "#991b1b" }}>{error}</p> : products.length === 0 ? <p style={{ padding: "1rem", color: "var(--text-muted)" }}>No products found. Add a product to get started.</p> : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
              <thead><tr style={{ background: "var(--bg-main)", color: "var(--text-muted)" }}><th style={{ padding: "0.8rem" }}>Product</th><th style={{ padding: "0.8rem" }}>Category</th><th style={{ padding: "0.8rem" }}>Price</th><th style={{ padding: "0.8rem" }}>Stock</th><th style={{ padding: "0.8rem", textAlign: "right" }}>Actions</th></tr></thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product.id} style={{ borderTop: "1px solid var(--border)" }}>
                    <td style={{ padding: "0.75rem", minWidth: 220 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.7rem" }}>
                        <img src={product.image} alt="" style={{ width: 48, height: 48, objectFit: "contain", borderRadius: 6, background: "var(--bg-main)" }} />
                        <span style={{ fontWeight: 700 }}>{product.name}</span>
                      </div>
                    </td>
                    <td style={{ padding: "0.75rem" }}>{product.category}</td>
                    <td style={{ padding: "0.75rem", fontWeight: 700, color: "var(--primary)" }}>{money(product.price)}</td>
                    <td style={{ padding: "0.75rem" }}>{product.stockCount ?? 0} {product.stockCount === 1 ? "unit" : "units"}</td>
                    <td style={{ padding: "0.75rem", textAlign: "right", whiteSpace: "nowrap" }}>
                      <button type="button" aria-label={`Edit ${product.name}`} onClick={() => startEdit(product)} style={{ border: 0, background: "transparent", color: "var(--primary)", cursor: "pointer", padding: 8 }}><Pencil size={17} /></button>
                      <button type="button" aria-label={`Delete ${product.name}`} onClick={() => deleteProduct(product)} style={{ border: 0, background: "transparent", color: "#b91c1c", cursor: "pointer", padding: 8 }}><Trash2 size={17} /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "1rem" }}>
        <span style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>{pagination.total} products</span>
        <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
          <button type="button" className="btn btn-outline" disabled={page <= 1 || loading} onClick={() => { setLoading(true); setPage((value) => value - 1); }}>Previous</button>
          <span>{pagination.totalPages ? `${page} / ${pagination.totalPages}` : "0 / 0"}</span>
          <button type="button" className="btn btn-outline" disabled={page >= pagination.totalPages || loading} onClick={() => { setLoading(true); setPage((value) => value + 1); }}>Next</button>
        </div>
      </div>
    </section>
  );
}
