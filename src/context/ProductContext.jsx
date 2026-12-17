// src/context/ProductContext.jsx
import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { productApi } from "../services/productApi";
import { CATEGORIES as fallbackCategories } from "../data/products";

const ProductContext = createContext();

export const ProductProvider = ({ children }) => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Initial load of catalog from backend
  const loadInitialCatalog = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // 1. Fetch live products from backend
      const prodRes = await productApi.getProducts();
      setProducts(prodRes.success && Array.isArray(prodRes.products) ? prodRes.products : []);

      // 2. Fetch categories from backend
      try {
        const catRes = await productApi.getCategories();
        if (catRes.success && Array.isArray(catRes.categories) && catRes.categories.length > 0) {
          setCategories(catRes.categories);
        } else {
          setCategories(fallbackCategories);
        }
      } catch {
        setCategories(fallbackCategories);
      }
    } catch (err) {
      console.warn("[BizMitra] Backend catalog unavailable:", err.message);
      setProducts([]);
      setCategories(fallbackCategories);
      setError("Unable to connect to the live database. The product catalogue is unavailable.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadInitialCatalog();
  }, [loadInitialCatalog]);

  // Query products with live backend filtering/search/sorting
  const fetchProductsWithFilter = async (params = {}) => {
    try {
      const data = await productApi.getProducts(params);
      if (data.success && Array.isArray(data.products)) {
        return data.products;
      }
      return [];
    } catch (err) {
      console.error("[BizMitra] Filter fetch failed:", err);
      throw err;
    }
  };

  // Fetch a single product by ID (checks live backend first)
  const fetchProductById = async (id) => {
    try {
      const data = await productApi.getProductById(id);
      if (data.success && data.product) {
        return data.product;
      }
    } catch (err) {
      console.warn(`[BizMitra] Failed to fetch product ${id} from backend:`, err.message);
      throw err;
    }
  };

  return (
    <ProductContext.Provider
      value={{
        products,
        categories,
        loading,
        error,
        fetchProductsWithFilter,
        getProductById: fetchProductById,
        refreshCatalog: loadInitialCatalog,
      }}
    >
      {children}
    </ProductContext.Provider>
  );
};

export const useProducts = () => {
  const context = useContext(ProductContext);
  if (!context) {
    throw new Error("useProducts must be used within a ProductProvider");
  }
  return context;
};
