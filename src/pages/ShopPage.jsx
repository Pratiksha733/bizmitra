// src/pages/ShopPage.jsx
import React, { useState, useMemo, useEffect } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { 
  Filter, 
  Search, 
  SlidersHorizontal, 
  ArrowUpDown, 
  X, 
  RotateCcw,
  ShoppingBag,
  Loader2,
  AlertCircle,
  RefreshCw
} from "lucide-react";
import { useProducts } from "../context/ProductContext";
import ProductCard from "../components/common/ProductCard";

export default function ShopPage() {
  const { products: PRODUCTS, categories: CATEGORIES, loading: catalogLoading, error: catalogError, refreshCatalog } = useProducts();
  const [searchParams, setSearchParams] = useSearchParams();

  // URL search query and category
  const urlSearch = searchParams.get("search") || "";
  const urlCategory = searchParams.get("category") || "";
  const urlFilter = searchParams.get("filter") || "";

  // State
  const [searchTerm, setSearchTerm] = useState(urlSearch);
  const [selectedCategory, setSelectedCategory] = useState(urlCategory);
  const [sortBy, setSortBy] = useState("featured");
  const [maxPrice, setMaxPrice] = useState(15000);
  const [onlyInStock, setOnlyInStock] = useState(false);
  const [onlySale, setOnlySale] = useState(urlFilter === "sale");
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Sync state if URL query params change
  useEffect(() => {
    if (urlSearch !== searchTerm) setSearchTerm(urlSearch);
  }, [urlSearch]);

  useEffect(() => {
    setSelectedCategory(urlCategory);
  }, [urlCategory]);

  useEffect(() => {
    if (urlFilter === "sale") setOnlySale(true);
    if (urlFilter === "featured") setSortBy("featured");
    if (urlFilter === "bestseller") setSortBy("rating");
    if (urlFilter === "new") setSortBy("newest");
  }, [urlFilter]);

  // Filtering & Sorting pipeline
  const filteredProducts = useMemo(() => {
    return PRODUCTS.filter((product) => {
      // 1. Search filter
      if (searchTerm.trim()) {
        const query = searchTerm.toLowerCase();
        const matchesName = product.name.toLowerCase().includes(query);
        const matchesCategory = product.category.toLowerCase().includes(query);
        const matchesDesc = product.description.toLowerCase().includes(query);
        if (!matchesName && !matchesCategory && !matchesDesc) return false;
      }

      // 2. Category filter
      if (selectedCategory && selectedCategory !== "All") {
        if (product.category.toLowerCase() !== selectedCategory.toLowerCase()) return false;
      }

      // 3. Price filter
      if (product.price > maxPrice) return false;

      // 4. In stock only
      if (onlyInStock && !product.inStock) return false;

      // 5. On sale only
      if (onlySale && !product.discount) return false;

      return true;
    }).sort((a, b) => {
      if (sortBy === "price-low") return a.price - b.price;
      if (sortBy === "price-high") return b.price - a.price;
      if (sortBy === "rating") return b.rating - a.rating;
      if (sortBy === "newest") return (b.isRecentlyAdded ? 1 : 0) - (a.isRecentlyAdded ? 1 : 0);
      return (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0); // default featured
    });
  }, [PRODUCTS, searchTerm, selectedCategory, maxPrice, onlyInStock, onlySale, sortBy]);

  const handleCategorySelect = (categoryName) => {
    setSelectedCategory(categoryName);
    if (categoryName === "All") {
      searchParams.delete("category");
    } else {
      searchParams.set("category", categoryName);
    }
    setSearchParams(searchParams);
  };

  const handleResetFilters = () => {
    setSearchTerm("");
    setSelectedCategory("");
    setSortBy("featured");
    setMaxPrice(15000);
    setOnlyInStock(false);
    setOnlySale(false);
    setSearchParams({});
  };

  const hasActiveFilters = searchTerm || (selectedCategory && selectedCategory !== "All") || maxPrice < 15000 || onlyInStock || onlySale || sortBy !== "featured";

  return (
    <div style={{ padding: "2.5rem 0 4rem 0", background: "var(--bg-main)", minHeight: "85vh" }}>
      <div className="container">
        {/* Header Breadcrumbs */}
        <div style={{ marginBottom: "2rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "0.85rem", color: "var(--text-muted)", marginBottom: "0.5rem" }}>
            <Link to="/" style={{ color: "var(--text-muted)" }}>Home</Link>
            <span>/</span>
            <span style={{ color: "var(--primary)", fontWeight: 600 }}>Shop</span>
            {selectedCategory && (
              <>
                <span>/</span>
                <span style={{ color: "var(--accent)", fontWeight: 600 }}>{selectedCategory}</span>
              </>
            )}
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: "1rem" }}>
            <div>
              <h1 style={{ fontSize: "2rem", fontWeight: 800, color: "var(--primary)" }}>
                {selectedCategory ? `${selectedCategory} Collection` : "All Products"}
              </h1>
              <p style={{ color: "var(--text-muted)", fontSize: "0.92rem", marginTop: "4px" }}>
                Showing <strong>{filteredProducts.length}</strong> {filteredProducts.length === 1 ? "product" : "products"} available
              </p>
            </div>

            {/* Mobile Filter Toggle */}
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setMobileFilterOpen(!mobileFilterOpen)}
              style={{ display: "none" }}
              id="mobile-filter-trigger"
            >
              <SlidersHorizontal size={16} />
              <span>Filter & Sort</span>
            </button>
          </div>
        </div>

        {/* Layout Grid: Sidebar + Products */}
        <div className="shop-layout-grid">
          {/* Left Sidebar Filter Controls */}
          <aside
            style={{
              background: "#ffffff",
              borderRadius: "var(--radius-lg)",
              border: "1px solid var(--border)",
              padding: "1.5rem",
              boxShadow: "var(--shadow-sm)",
              position: "sticky",
              top: "90px"
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.25rem", paddingBottom: "0.75rem", borderBottom: "1px solid var(--border)" }}>
              <h3 style={{ fontSize: "1.05rem", fontWeight: 700, color: "var(--primary)", display: "flex", alignItems: "center", gap: "6px" }}>
                <Filter size={18} color="var(--accent)" />
                <span>Filters</span>
              </h3>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  style={{ fontSize: "0.78rem", color: "#dc2626", fontWeight: 600, display: "flex", alignItems: "center", gap: "4px" }}
                >
                  <RotateCcw size={12} /> Reset
                </button>
              )}
            </div>

            {/* Search Input Filter */}
            <div style={{ marginBottom: "1.5rem" }}>
              <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, color: "var(--text-main)", marginBottom: "6px" }}>
                Search Keyword
              </label>
              <div style={{ display: "flex", alignItems: "center", border: "1px solid var(--border)", borderRadius: "var(--radius-md)", padding: "0.45rem 0.75rem", background: "var(--bg-main)" }}>
                <Search size={15} color="var(--text-muted)" style={{ marginRight: "6px" }} />
                <input
                  type="text"
                  placeholder="Filter by keyword..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  style={{ border: "none", background: "transparent", width: "100%", fontSize: "0.85rem" }}
                />
                {searchTerm && (
                  <button type="button" onClick={() => setSearchTerm("")} style={{ color: "var(--text-muted)" }}>
                    <X size={14} />
                  </button>
                )}
              </div>
            </div>

            {/* Category Filter */}
            <div style={{ marginBottom: "1.5rem" }}>
              <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, color: "var(--text-main)", marginBottom: "8px" }}>
                Categories
              </label>
              <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                <button
                  type="button"
                  onClick={() => handleCategorySelect("All")}
                  style={{
                    padding: "0.45rem 0.65rem",
                    borderRadius: "var(--radius-sm)",
                    textAlign: "left",
                    fontSize: "0.88rem",
                    fontWeight: (!selectedCategory || selectedCategory === "All") ? 700 : 500,
                    background: (!selectedCategory || selectedCategory === "All") ? "var(--primary-subtle)" : "transparent",
                    color: (!selectedCategory || selectedCategory === "All") ? "var(--primary)" : "var(--text-main)",
                    display: "flex",
                    justifyContent: "space-between"
                  }}
                >
                  <span>All Categories</span>
                  <span style={{ fontSize: "0.75rem", opacity: 0.7 }}>({PRODUCTS.length})</span>
                </button>

                {CATEGORIES.map((cat) => {
                  const isSelected = selectedCategory.toLowerCase() === cat.name.toLowerCase();
                  const count = PRODUCTS.filter((p) => p.category.toLowerCase() === cat.name.toLowerCase()).length;

                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => handleCategorySelect(cat.name)}
                      style={{
                        padding: "0.45rem 0.65rem",
                        borderRadius: "var(--radius-sm)",
                        textAlign: "left",
                        fontSize: "0.88rem",
                        fontWeight: isSelected ? 700 : 500,
                        background: isSelected ? "var(--primary-subtle)" : "transparent",
                        color: isSelected ? "var(--primary)" : "var(--text-main)",
                        display: "flex",
                        justifyContent: "space-between"
                      }}
                    >
                      <span>{cat.name}</span>
                      <span style={{ fontSize: "0.75rem", opacity: 0.7 }}>({count})</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Price Slider */}
            <div style={{ marginBottom: "1.5rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
                <label style={{ fontSize: "0.82rem", fontWeight: 700, color: "var(--text-main)" }}>
                  Max Price
                </label>
                <span style={{ fontSize: "0.85rem", fontWeight: 800, color: "var(--primary)" }}>
                  ₹{maxPrice.toLocaleString("en-IN")}
                </span>
              </div>
              <input
                type="range"
                min="400"
                max="15000"
                step="200"
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                style={{ width: "100%", accentColor: "var(--primary)", cursor: "pointer" }}
              />
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.72rem", color: "var(--text-muted)", marginTop: "2px" }}>
                <span>₹400</span>
                <span>₹15,000</span>
              </div>
            </div>

            {/* Checkbox Toggles */}
            <div style={{ display: "flex", flexDirection: "column", gap: "8px", paddingTop: "0.75rem", borderTop: "1px solid var(--border)" }}>
              <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "0.85rem", cursor: "pointer" }}>
                <input
                  type="checkbox"
                  checked={onlyInStock}
                  onChange={(e) => setOnlyInStock(e.target.checked)}
                  style={{ accentColor: "var(--primary)" }}
                />
                <span>In Stock Only</span>
              </label>

              <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "0.85rem", cursor: "pointer" }}>
                <input
                  type="checkbox"
                  checked={onlySale}
                  onChange={(e) => setOnlySale(e.target.checked)}
                  style={{ accentColor: "var(--primary)" }}
                />
                <span>Special Discounts Only</span>
              </label>
            </div>
          </aside>

          {/* Right Product Grid Area */}
          <div>
            {/* Top Toolbar: Sorting & Active Filter Pills */}
            <div
              style={{
                background: "#ffffff",
                padding: "0.85rem 1.25rem",
                borderRadius: "var(--radius-md)",
                border: "1px solid var(--border)",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "1rem",
                marginBottom: "1.5rem"
              }}
            >
              {/* Active Pills */}
              <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", alignItems: "center" }}>
                <span style={{ fontSize: "0.8rem", color: "var(--text-muted)", fontWeight: 600 }}>Active:</span>
                {selectedCategory && selectedCategory !== "All" && (
                  <span
                    style={{
                      background: "var(--primary-subtle)",
                      color: "var(--primary)",
                      padding: "2px 8px",
                      borderRadius: "var(--radius-full)",
                      fontSize: "0.75rem",
                      fontWeight: 600,
                      display: "flex",
                      alignItems: "center",
                      gap: "4px"
                    }}
                  >
                    Category: {selectedCategory}
                    <X size={12} style={{ cursor: "pointer" }} onClick={() => handleCategorySelect("All")} />
                  </span>
                )}
                {searchTerm && (
                  <span
                    style={{
                      background: "var(--primary-subtle)",
                      color: "var(--primary)",
                      padding: "2px 8px",
                      borderRadius: "var(--radius-full)",
                      fontSize: "0.75rem",
                      fontWeight: 600,
                      display: "flex",
                      alignItems: "center",
                      gap: "4px"
                    }}
                  >
                    "{searchTerm}"
                    <X size={12} style={{ cursor: "pointer" }} onClick={() => setSearchTerm("")} />
                  </span>
                )}
                {onlySale && (
                  <span
                    style={{
                      background: "#fee2e2",
                      color: "#dc2626",
                      padding: "2px 8px",
                      borderRadius: "var(--radius-full)",
                      fontSize: "0.75rem",
                      fontWeight: 600,
                      display: "flex",
                      alignItems: "center",
                      gap: "4px"
                    }}
                  >
                    Discounted Only
                    <X size={12} style={{ cursor: "pointer" }} onClick={() => setOnlySale(false)} />
                  </span>
                )}
                {!hasActiveFilters && (
                  <span style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>None</span>
                )}
              </div>

              {/* Price / Quality Sorting Dropdown */}
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <ArrowUpDown size={15} color="var(--text-muted)" />
                <span style={{ fontSize: "0.85rem", fontWeight: 600, color: "var(--text-main)" }}>Sort By:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  style={{
                    padding: "0.45rem 0.85rem",
                    borderRadius: "var(--radius-sm)",
                    border: "1px solid var(--border)",
                    background: "var(--bg-main)",
                    fontWeight: 600,
                    fontSize: "0.85rem",
                    color: "var(--primary)",
                    cursor: "pointer"
                  }}
                >
                  <option value="featured">Featured & Trending</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="rating">Highest Customer Rating</option>
                  <option value="newest">Recently Added</option>
                </select>
              </div>
            </div>

            {/* Error state banner if catalog loading failed */}
            {catalogError && (
              <div
                style={{
                  background: "#fef2f2",
                  border: "1px solid #fca5a5",
                  borderRadius: "var(--radius-md)",
                  padding: "0.85rem 1.25rem",
                  marginBottom: "1.5rem",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  color: "#991b1b",
                  fontSize: "0.88rem",
                  flexWrap: "wrap",
                  gap: "0.5rem"
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <AlertCircle size={18} color="#dc2626" />
                  <span>{catalogError}</span>
                </div>
                <button
                  type="button"
                  onClick={refreshCatalog}
                  className="btn btn-outline btn-sm"
                  style={{ fontSize: "0.78rem", padding: "0.25rem 0.65rem", color: "#991b1b", borderColor: "#fca5a5" }}
                >
                  <RefreshCw size={13} />
                  <span>Retry</span>
                </button>
              </div>
            )}

            {/* Products Grid / Loading State / Empty State */}
            {catalogLoading ? (
              /* Loading State */
              <div
                style={{
                  padding: "4rem 2rem",
                  textAlign: "center",
                  background: "#ffffff",
                  borderRadius: "var(--radius-lg)",
                  border: "1px solid var(--border)",
                  boxShadow: "var(--shadow-sm)"
                }}
              >
                <Loader2 size={36} color="var(--primary)" style={{ animation: "spin 1s linear infinite", margin: "0 auto 1rem" }} />
                <h3 style={{ fontSize: "1.15rem", fontWeight: 700, color: "var(--primary)", margin: "0 0 0.5rem" }}>
                  Loading Product Catalog...
                </h3>
                <p style={{ color: "var(--text-muted)", fontSize: "0.88rem", margin: 0 }}>
                  Retrieving verified products from MongoDB Atlas
                </p>
                <style>{`@keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }`}</style>
              </div>
            ) : filteredProducts.length > 0 ? (
              <div className="grid-cols-3">
                {filteredProducts.map((product) => (
                  <ProductCard key={product.id || product._id} product={product} />
                ))}
              </div>
            ) : (
              /* No matching products found */
              <div
                style={{
                  background: "#ffffff",
                  borderRadius: "var(--radius-lg)",
                  border: "1px solid var(--border)",
                  padding: "4rem 2rem",
                  textAlign: "center"
                }}
              >
                <div
                  style={{
                    width: "70px",
                    height: "70px",
                    borderRadius: "50%",
                    background: "var(--bg-main)",
                    color: "var(--text-muted)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    margin: "0 auto 1.25rem auto"
                  }}
                >
                  <ShoppingBag size={32} />
                </div>
                <h3 style={{ fontSize: "1.3rem", fontWeight: 700, color: "var(--primary)", marginBottom: "0.5rem" }}>
                  No Products Found
                </h3>
                <p style={{ color: "var(--text-muted)", fontSize: "0.92rem", marginBottom: "1.5rem", maxWidth: "420px", margin: "0 auto 1.5rem auto" }}>
                  We couldn't find any products matching your current filters or search query. Try broadening your criteria.
                </p>
                <button type="button" className="btn btn-primary" onClick={handleResetFilters}>
                  <RotateCcw size={16} /> Reset All Filters
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
