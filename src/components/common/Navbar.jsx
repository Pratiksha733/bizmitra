// src/components/common/Navbar.jsx
import React, { useState, useRef, useEffect } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { 
  Search, 
  ShoppingBag, 
  Heart, 
  User, 
  Menu, 
  X, 
  Headphones, 
  ArrowRight
} from "lucide-react";
import { useShop } from "../../context/ShopContext";
import { useUser } from "../../context/UserContext";
import { useProducts } from "../../context/ProductContext";
import { PRODUCTS as FALLBACK_PRODUCTS, CATEGORIES as FALLBACK_CATEGORIES } from "../../data/products";

export default function Navbar() {
  const { cartCount, wishlistCount, openAuthModal } = useShop();
  const { user } = useUser();
  const { products: dynamicProducts, categories: dynamicCategories } = useProducts();
  const navigate = useNavigate();

  const catalog = dynamicProducts && dynamicProducts.length > 0 ? dynamicProducts : FALLBACK_PRODUCTS;
  const categoriesList = dynamicCategories && dynamicCategories.length > 0 ? dynamicCategories : FALLBACK_CATEGORIES;

  const [searchTerm, setSearchTerm] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const searchBoxRef = useRef(null);

  // Filter suggestions live as user types
  useEffect(() => {
    if (searchTerm.trim().length > 1) {
      const filtered = catalog.filter((p) =>
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.category.toLowerCase().includes(searchTerm.toLowerCase())
      ).slice(0, 5);
      setSuggestions(filtered);
      setIsSearching(true);
    } else {
      setSuggestions([]);
      setIsSearching(false);
    }
  }, [searchTerm, catalog]);

  // Close search suggestions when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (searchBoxRef.current && !searchBoxRef.current.contains(event.target)) {
        setIsSearching(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      setIsSearching(false);
      navigate(`/shop?search=${encodeURIComponent(searchTerm.trim())}`);
      setMobileMenuOpen(false);
    }
  };

  const handleSelectSuggestion = (id) => {
    setIsSearching(false);
    setSearchTerm("");
    navigate(`/product/${id}`);
    setMobileMenuOpen(false);
  };

  return (
    <>
      <header className="navbar-sticky-wrapper">
        {/* Main Brand & Actions Row */}
        <div className="navbar-main">
          <div className="container navbar-inner">
            {/* Mobile Menu Button */}
            <button
              className="mobile-menu-btn"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open mobile menu"
            >
              <Menu size={24} />
            </button>

            {/* Brand Logo */}
            <Link to="/" className="logo-wrap">
              <div className="logo-icon">
                <ShoppingBag size={22} />
              </div>
              <div className="logo-text-group">
                <span className="brand-name">
                  Biz<span>Mitra</span>
                </span>
                <span className="brand-tagline">
                  Everything You Need, All in One Place.
                </span>
              </div>
            </Link>

            {/* Product Search Bar */}
            <div className="search-container" ref={searchBoxRef}>
              <form className="search-form" onSubmit={handleSearchSubmit}>
                <Search size={18} className="search-icon" />
                <input
                  type="text"
                  className="search-input"
                  placeholder="Search products, brands, electronics, fashion..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onFocus={() => searchTerm.trim().length > 1 && setIsSearching(true)}
                />
                <button type="submit" className="search-btn">
                  Search
                </button>
              </form>

              {/* Suggestions Dropdown */}
              {isSearching && (
                <div className="search-suggestions">
                  {suggestions.length > 0 ? (
                    <div>
                      <div style={{ padding: "0.4rem 1rem", fontSize: "0.75rem", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase" }}>
                        Matching Products ({suggestions.length})
                      </div>
                      {suggestions.map((p) => (
                        <div
                          key={p.id}
                          className="suggestion-item"
                          onClick={() => handleSelectSuggestion(p.id)}
                        >
                          <img src={p.image} alt={p.name} className="suggestion-thumb" />
                          <div className="suggestion-info">
                            <div className="suggestion-title">{p.name}</div>
                            <div className="suggestion-meta">
                              <span>{p.category}</span>
                              <span>•</span>
                              <span className="suggestion-price">₹{p.price.toLocaleString("en-IN")}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                      <div
                        onClick={handleSearchSubmit}
                        style={{
                          padding: "0.6rem 1rem",
                          fontSize: "0.82rem",
                          fontWeight: 600,
                          color: "var(--primary)",
                          textAlign: "center",
                          background: "var(--primary-subtle)",
                          cursor: "pointer",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          gap: "6px"
                        }}
                      >
                        <span>View all results for "{searchTerm}"</span>
                        <ArrowRight size={14} />
                      </div>
                    </div>
                  ) : (
                    <div style={{ padding: "1.5rem 1rem", textAlign: "center", color: "var(--text-muted)", fontSize: "0.88rem" }}>
                      No matching products found for "{searchTerm}"
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Nav Actions (Account, Wishlist, Cart) */}
            <div className="nav-actions">
              {/* Account Icon */}
              <button
                type="button"
                className="action-btn"
                onClick={() => openAuthModal("login")}
                title={user ? `Signed in as ${user.name}` : "Sign In / Register"}
                aria-label="User Account"
              >
                <User size={20} />
                <span className="action-text">
                  {user ? user.name.split(" ")[0] : "Account"}
                </span>
              </button>

              {/* Wishlist Icon */}
              <Link to="/wishlist" className="action-btn" aria-label="Wishlist">
                <Heart size={20} />
                {wishlistCount > 0 && <span className="action-badge">{wishlistCount}</span>}
                <span className="action-text">Wishlist</span>
              </Link>

              {/* Shopping Cart Icon with item count */}
              <Link to="/cart" className="action-btn" style={{ background: "var(--primary-subtle)", color: "var(--primary)" }} aria-label="Shopping Cart">
                <ShoppingBag size={20} />
                {cartCount > 0 && <span className="action-badge">{cartCount}</span>}
                <span className="action-text">Cart</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Secondary Links Bar (Home, Shop, Categories, About, Contact) */}
        <div className="navbar-links-bar">
          <div className="container nav-links-inner">
            <ul className="nav-menu-list">
              <li>
                <NavLink to="/" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
                  Home
                </NavLink>
              </li>
              <li>
                <NavLink to="/shop" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
                  Shop
                </NavLink>
              </li>
              <li>
                <NavLink to="/categories" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
                  Categories
                </NavLink>
              </li>
              <li>
                <NavLink to="/my-orders" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
                  My Orders
                </NavLink>
              </li>
              <li>
                <NavLink to="/about" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
                  About
                </NavLink>
              </li>
              <li>
                <NavLink to="/contact" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
                  Contact
                </NavLink>
              </li>
            </ul>

            <div className="nav-support-pill">
              <Headphones size={15} color="var(--accent)" />
              <span>24/7 Helpline: <strong>1800-200-8899</strong></span>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Drawer Navigation */}
      <div
        className={`mobile-drawer-overlay ${mobileMenuOpen ? "open" : ""}`}
        onClick={() => setMobileMenuOpen(false)}
      />
      <div className={`mobile-drawer ${mobileMenuOpen ? "open" : ""}`}>
        <div className="mobile-drawer-header">
          <Link to="/" className="logo-wrap" onClick={() => setMobileMenuOpen(false)}>
            <div className="logo-icon">
              <ShoppingBag size={18} />
            </div>
            <span className="brand-name" style={{ fontSize: "1.2rem" }}>
              Biz<span>Mitra</span>
            </span>
          </Link>
          <button
            onClick={() => setMobileMenuOpen(false)}
            style={{ padding: "0.4rem", color: "var(--text-muted)" }}
            aria-label="Close menu"
          >
            <X size={22} />
          </button>
        </div>

        <div className="mobile-drawer-content">
          {/* Mobile Search */}
          <form className="mobile-search-form" onSubmit={handleSearchSubmit}>
            <Search size={16} color="var(--text-muted)" style={{ marginRight: "8px" }} />
            <input
              type="text"
              placeholder="Search products..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ border: "none", background: "transparent", width: "100%", fontSize: "0.9rem" }}
            />
          </form>

          {/* Navigation Links */}
          <ul className="mobile-nav-list">
            <li>
              <NavLink
                to="/"
                className={({ isActive }) => `mobile-nav-link ${isActive ? "active" : ""}`}
                onClick={() => setMobileMenuOpen(false)}
              >
                Home
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/shop"
                className={({ isActive }) => `mobile-nav-link ${isActive ? "active" : ""}`}
                onClick={() => setMobileMenuOpen(false)}
              >
                Shop All Products
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/categories"
                className={({ isActive }) => `mobile-nav-link ${isActive ? "active" : ""}`}
                onClick={() => setMobileMenuOpen(false)}
              >
                Browse Categories
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/my-orders"
                className={({ isActive }) => `mobile-nav-link ${isActive ? "active" : ""}`}
                onClick={() => setMobileMenuOpen(false)}
              >
                My Orders
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/about"
                className={({ isActive }) => `mobile-nav-link ${isActive ? "active" : ""}`}
                onClick={() => setMobileMenuOpen(false)}
              >
                About BizMitra
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/contact"
                className={({ isActive }) => `mobile-nav-link ${isActive ? "active" : ""}`}
                onClick={() => setMobileMenuOpen(false)}
              >
                Contact & Support
              </NavLink>
            </li>
          </ul>

          {/* Category quick links */}
          <div style={{ marginTop: "1.5rem", paddingTop: "1.25rem", borderTop: "1px solid var(--border)" }}>
            <span style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.05em", display: "block", marginBottom: "0.75rem" }}>
              Quick Categories
            </span>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
              {categoriesList.map((c) => (
                <Link
                  key={c.id}
                  to={`/shop?category=${encodeURIComponent(c.name)}`}
                  onClick={() => setMobileMenuOpen(false)}
                  style={{
                    fontSize: "0.82rem",
                    padding: "0.35rem 0.65rem",
                    borderRadius: "var(--radius-sm)",
                    background: "var(--bg-main)",
                    color: "var(--text-main)",
                    border: "1px solid var(--border)"
                  }}
                >
                  {c.name}
                </Link>
              ))}
            </div>
          </div>

          {/* Account button inside mobile drawer */}
          <div style={{ marginTop: "2rem" }}>
            <button
              className="btn btn-outline"
              style={{ width: "100%", justifyContent: "flex-start" }}
              onClick={() => {
                setMobileMenuOpen(false);
                openAuthModal("login");
              }}
            >
              <User size={16} />
              <span>{user ? `Account (${user.name})` : "Sign In / Register"}</span>
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
