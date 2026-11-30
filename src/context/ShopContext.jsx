// src/context/ShopContext.jsx
import React, { createContext, useContext, useState, useEffect, useRef } from "react";
import { useUser } from "./UserContext";
import { cartApi } from "../services/cartApi";
import { wishlistApi } from "../services/wishlistApi";

const ShopContext = createContext();

const COUPONS = {
  BIZMITRA20: { code: "BIZMITRA20", discountPercent: 20, minSpend: 1500, description: "20% OFF on orders over ₹1,500" },
  BIZFIRST: { code: "BIZFIRST", discountPercent: 15, minSpend: 999, description: "15% OFF for first-time shoppers" },
  FESTIVE10: { code: "FESTIVE10", discountPercent: 10, minSpend: 500, description: "10% OFF on all orders" },
  FREESHIP: { code: "FREESHIP", freeShipping: true, minSpend: 499, description: "Free standard shipping on orders over ₹499" }
};

export const ShopProvider = ({ children }) => {
  const { user, loading: userLoading } = useUser();
  const userId = user?._id || user?.id || null;
  const userIdRef = useRef(userId);
  const cartRequestId = useRef(0);
  const guestMergeRequest = useRef(null);
  const wishlistRequestId = useRef(0);
  const wishlistMutation = useRef(Promise.resolve());
  // Initialize Cart from localStorage
  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem("bizmitra_cart");
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });
  const [serverCartTotal, setServerCartTotal] = useState(0);
  const [cartLoading, setCartLoading] = useState(true);
  const [cartError, setCartError] = useState(null);
  const [cartOwnerId, setCartOwnerId] = useState(null);

  const [wishlist, setWishlist] = useState([]);
  const [wishlistOwnerId, setWishlistOwnerId] = useState(null);
  const [wishlistLoading, setWishlistLoading] = useState(true);
  const [wishlistError, setWishlistError] = useState(null);

  // Coupon state
  const [appliedCoupon, setAppliedCoupon] = useState(null);

  // Quick View Modal
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  // Auth Modal
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalTab, setAuthModalTab] = useState("login");

  // Toast Notifications
  const [toasts, setToasts] = useState([]);

  const showToast = (message, type = "success") => {
    const id = Date.now() + Math.random().toString(36).substring(2, 5);
    setToasts((prev) => [...prev, { id, message, type }]);

    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  };

  // Load each authenticated customer's own MongoDB cart; localStorage is guest-only.
  useEffect(() => {
    if (userLoading) return undefined;

    const requestId = ++cartRequestId.current;
    let guestCart = [];
    try {
      const saved = localStorage.getItem("bizmitra_cart");
      const parsed = saved ? JSON.parse(saved) : [];
      guestCart = Array.isArray(parsed) ? parsed : [];
    } catch (error) {
      console.error("Failed to read guest cart from localStorage", error);
    }

    if (!userId) {
      setCart(guestCart);
      setCartOwnerId(null);
      setServerCartTotal(0);
      setCartError(null);
      setCartLoading(false);
      return () => {
        if (cartRequestId.current === requestId) cartRequestId.current += 1;
      };
    }

    setCart([]);
    setCartOwnerId(null);
    setServerCartTotal(0);
    setCartError(null);
    setCartLoading(true);
    const guestItems = guestCart
      .filter((item) => item?.product?.id && Number.isSafeInteger(item.quantity) && item.quantity > 0)
      .map((item) => ({ productId: item.product.id, quantity: item.quantity }));

    const loadCustomerCart = async () => {
      try {
        let savedCart;
        if (guestItems.length) {
          const mergeKey = `${userId}:${JSON.stringify(guestItems)}`;
          if (guestMergeRequest.current?.key === mergeKey) {
            savedCart = await guestMergeRequest.current.promise;
          } else {
            const promise = cartApi.mergeGuestItems(guestItems);
            guestMergeRequest.current = { key: mergeKey, promise };
            try {
              savedCart = await promise;
            } finally {
              if (guestMergeRequest.current?.promise === promise) {
                guestMergeRequest.current = null;
              }
            }
          }
        } else {
          savedCart = await cartApi.getCart();
        }
        if (cartRequestId.current !== requestId) return;
        setCart(savedCart.items || []);
        setCartOwnerId(userId);
        setServerCartTotal(savedCart.total || 0);
        if (guestItems.length) localStorage.removeItem("bizmitra_cart");
      } catch (error) {
        if (cartRequestId.current !== requestId) return;
        try {
          const savedCart = await cartApi.getCart();
          if (cartRequestId.current === requestId) {
            setCart(savedCart.items || []);
            setCartOwnerId(userId);
            setServerCartTotal(savedCart.total || 0);
            if (guestItems.length) showToast(error.message, "warning");
          }
        } catch (loadError) {
          if (cartRequestId.current === requestId) {
            setCartError(loadError.message || error.message);
            showToast(loadError.message || error.message, "error");
          }
        }
      } finally {
        if (cartRequestId.current === requestId) setCartLoading(false);
      }
    };

    loadCustomerCart();
    return () => {
      if (cartRequestId.current === requestId) cartRequestId.current += 1;
    };
  }, [userId, userLoading]);

  // Sync only the guest cart to localStorage.
  useEffect(() => {
    if (userLoading || userId) return;
    try {
      localStorage.setItem("bizmitra_cart", JSON.stringify(cart));
    } catch (e) {
      console.error("Failed to save cart to localStorage", e);
    }
  }, [cart, userId, userLoading]);

  // Load each signed-in customer's wishlist from MongoDB; guests use a separate local list.
  useEffect(() => {
    userIdRef.current = userId;
    if (userLoading) return undefined;

    const requestId = ++wishlistRequestId.current;
    if (!userId) {
      let guestWishlist = [];
      try {
        const saved = localStorage.getItem("bizmitra_wishlist");
        const parsed = saved ? JSON.parse(saved) : [];
        guestWishlist = Array.isArray(parsed) ? parsed : [];
      } catch (error) {
        console.error("Failed to read guest wishlist from localStorage", error);
      }
      setWishlist(guestWishlist);
      setWishlistOwnerId("guest");
      setWishlistError(null);
      setWishlistLoading(false);
    } else {
      setWishlist([]);
      setWishlistOwnerId(null);
      setWishlistError(null);
      setWishlistLoading(true);
      try {
        localStorage.removeItem("bizmitra_wishlist");
      } catch (error) {
        console.error("Failed to clear legacy guest wishlist", error);
      }

      const loadCustomerWishlist = async () => {
        try {
          const savedWishlist = await wishlistApi.getWishlist();
          if (wishlistRequestId.current !== requestId) return;
          setWishlist(savedWishlist);
          setWishlistOwnerId(userId);
        } catch (error) {
          if (wishlistRequestId.current !== requestId) return;
          setWishlistError(error.message || "Failed to load your wishlist.");
        } finally {
          if (wishlistRequestId.current === requestId) setWishlistLoading(false);
        }
      };

      loadCustomerWishlist();
    }

    return () => {
      if (wishlistRequestId.current === requestId) wishlistRequestId.current += 1;
    };
  }, [userId, userLoading]);

  // Persist guest favorites locally without copying one customer's saved items to another.
  useEffect(() => {
    if (userLoading || userId || wishlistOwnerId !== "guest") return;
    try {
      localStorage.setItem("bizmitra_wishlist", JSON.stringify(wishlist));
    } catch (error) {
      console.error("Failed to save guest wishlist to localStorage", error);
    }
  }, [wishlist, wishlistOwnerId, userId, userLoading]);

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const visibleCart = cartOwnerId
    ? (cartOwnerId === userId ? cart : [])
    : (userId ? [] : cart);
  const isCartLoading = cartLoading || (userId ? cartOwnerId !== userId && !cartError : Boolean(cartOwnerId));

  const retryCartLoad = async () => {
    if (!userId) return;
    const requestId = cartRequestId.current;
    setCartLoading(true);
    setCartError(null);
    try {
      const savedCart = await cartApi.getCart();
      if (cartRequestId.current !== requestId) return;
      setCart(savedCart.items || []);
      setCartOwnerId(userId);
      setServerCartTotal(savedCart.total || 0);
      setCartError(null);
    } catch (error) {
      if (cartRequestId.current !== requestId) return;
      setCartError(error.message);
      showToast(error.message, "error");
    } finally {
      if (cartRequestId.current === requestId) setCartLoading(false);
    }
  };

  const refreshCart = async () => {
    if (!userId) return;
    const requestId = cartRequestId.current;
    try {
      const savedCart = await cartApi.getCart();
      if (cartRequestId.current !== requestId) return;
      setCart(savedCart.items || []);
      setCartOwnerId(userId);
      setServerCartTotal(savedCart.total || 0);
      setCartError(null);
    } catch (error) {
      if (cartRequestId.current === requestId) showToast(error.message, "error");
    }
  };

  // Cart Functions
  const addToCart = async (product, quantity = 1) => {
    if (userId && isCartLoading) {
      showToast("Your cart is still loading. Please try again.", "warning");
      return false;
    }
    if (!Number.isSafeInteger(quantity) || quantity < 1) {
      showToast("Choose a quantity of at least 1.", "warning");
      return false;
    }
    if (product.inStock === false || (Number.isFinite(product.stockCount) && product.stockCount < 1)) {
      showToast("This product is out of stock.", "warning");
      return false;
    }

    if (userId) {
      const requestId = cartRequestId.current;
      try {
        const savedCart = await cartApi.addItem(product.id, quantity);
        if (cartRequestId.current !== requestId) return;
        setCart(savedCart.items || []);
        setCartOwnerId(userId);
        setServerCartTotal(savedCart.total || 0);
        setCartError(null);
        showToast(`Added "${product.name.slice(0, 28)}..." to cart!`, "success");
        return true;
      } catch (error) {
        if (cartRequestId.current !== requestId) return;
        showToast(error.message, "error");
        return false;
      }
    }

    const existing = visibleCart.find((item) => item.product.id === product.id);
    const nextQuantity = (existing?.quantity || 0) + quantity;
    if (Number.isFinite(product.stockCount) && nextQuantity > product.stockCount) {
      showToast(`Only ${product.stockCount} item(s) are available in stock.`, "warning");
      return false;
    }

    setCart((prevCart) => {
      const existingIndex = prevCart.findIndex((item) => item.product.id === product.id);
      const updatedQuantity = (existingIndex > -1 ? prevCart[existingIndex].quantity : 0) + quantity;
      if (existingIndex > -1) {
        const updated = [...prevCart];
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: updatedQuantity
        };
        return updated;
      } else {
        return [...prevCart, { product, quantity }];
      }
    });
    showToast(`Added "${product.name.slice(0, 28)}..." to cart!`, "success");
    return true;
  };

  const removeFromCart = async (productId) => {
    const itemToRemove = visibleCart.find((item) => item.product.id === productId);
    if (userId) {
      const requestId = cartRequestId.current;
      try {
        const savedCart = await cartApi.removeItem(productId);
        if (cartRequestId.current !== requestId) return;
        setCart(savedCart.items || []);
        setCartOwnerId(userId);
        setServerCartTotal(savedCart.total || 0);
        setCartError(null);
        if (itemToRemove) showToast("Removed from cart", "info");
      } catch (error) {
        if (cartRequestId.current !== requestId) return;
        showToast(error.message, "error");
      }
      return;
    }
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
    if (itemToRemove) {
      showToast(`Removed from cart`, "info");
    }
  };

  const updateQuantity = async (productId, delta) => {
    const item = visibleCart.find((entry) => entry.product.id === productId);
    if (!item) return;
    const newQuantity = item.quantity + delta;
    if (newQuantity < 1) return;
    if (delta > 0 && Number.isFinite(item.product.stockCount) && newQuantity > item.product.stockCount) {
      showToast(`Only ${item.product.stockCount} item(s) are available in stock.`, "warning");
      return;
    }
    if (userId) {
      const requestId = cartRequestId.current;
      try {
        const savedCart = await cartApi.setQuantity(productId, newQuantity);
        if (cartRequestId.current !== requestId) return;
        setCart(savedCart.items || []);
        setCartOwnerId(userId);
        setServerCartTotal(savedCart.total || 0);
        setCartError(null);
      } catch (error) {
        if (cartRequestId.current !== requestId) return;
        showToast(error.message, "error");
      }
      return;
    }
    setCart((prevCart) => {
      return prevCart
        .map((item) => {
          if (item.product.id === productId) {
            return { ...item, quantity: newQuantity };
          }
          return item;
        });
    });
  };

  const clearCart = async () => {
    if (userId) {
      const requestId = cartRequestId.current;
      try {
        const savedCart = await cartApi.clearCart();
        if (cartRequestId.current !== requestId) return;
        setCart(savedCart.items || []);
        setCartOwnerId(userId);
        setServerCartTotal(savedCart.total || 0);
        setCartError(null);
        setAppliedCoupon(null);
        showToast("Cart cleared", "info");
      } catch (error) {
        if (cartRequestId.current !== requestId) return;
        showToast(error.message, "error");
      }
      return;
    }
    setCart([]);
    setAppliedCoupon(null);
    showToast("Cart cleared", "info");
  };

  const visibleWishlist = userId
    ? (wishlistOwnerId === userId ? wishlist : [])
    : (wishlistOwnerId === "guest" ? wishlist : []);
  const isWishlistLoading = userLoading || wishlistLoading;

  const retryWishlistLoad = async () => {
    if (!userId) return;
    const requestId = ++wishlistRequestId.current;
    setWishlistLoading(true);
    setWishlistError(null);
    setWishlistOwnerId(null);
    try {
      const savedWishlist = await wishlistApi.getWishlist();
      if (wishlistRequestId.current !== requestId || userIdRef.current !== userId) return;
      setWishlist(savedWishlist);
      setWishlistOwnerId(userId);
    } catch (error) {
      if (wishlistRequestId.current !== requestId || userIdRef.current !== userId) return;
      setWishlistError(error.message || "Failed to load your wishlist.");
    } finally {
      if (wishlistRequestId.current === requestId) setWishlistLoading(false);
    }
  };

  const updateCustomerWishlist = async (operation, successMessage) => {
    if (isWishlistLoading || wishlistOwnerId !== userId) {
      showToast(wishlistError || "Your wishlist is still loading. Please try again.", "warning");
      return null;
    }

    const customerId = userId;
    const requestId = wishlistRequestId.current;
    const update = wishlistMutation.current.catch(() => {}).then(async () => {
      if (wishlistRequestId.current !== requestId || userIdRef.current !== customerId) return null;
      const savedWishlist = await operation();
      if (wishlistRequestId.current !== requestId || userIdRef.current !== customerId) return null;
      setWishlist(savedWishlist);
      setWishlistOwnerId(customerId);
      setWishlistError(null);
      return savedWishlist;
    });
    wishlistMutation.current = update;

    try {
      const savedWishlist = await update;
      if (savedWishlist && successMessage) showToast(successMessage, "success");
      return savedWishlist;
    } catch (error) {
      if (userIdRef.current === customerId) {
        showToast(error.message || "Failed to update your wishlist.", "error");
      }
      return null;
    }
  };

  // Wishlist Functions
  const isInWishlist = (productId) => {
    const targetId = Number(productId);
    return visibleWishlist.some((item) => Number(item.id ?? item.productId) === targetId);
  };

  const toggleWishlist = async (product) => {
    const productId = Number(product.id ?? product._id);
    if (!Number.isSafeInteger(productId) || productId < 1) {
      showToast("This product cannot be added to your wishlist.", "error");
      return;
    }

    if (isInWishlist(productId)) {
      if (userId) {
        const savedWishlist = await updateCustomerWishlist(
          () => wishlistApi.removeItem(productId),
          "Removed from wishlist."
        );
        if (savedWishlist) return;
      } else {
        setWishlist((prev) => prev.filter((item) => Number(item.id ?? item.productId) !== productId));
        showToast("Removed from wishlist", "info");
      }
    } else {
      if (userId) {
        await updateCustomerWishlist(
          () => wishlistApi.addItem(productId),
          "Added to wishlist!"
        );
      } else {
        setWishlist((prev) => (
          prev.some((item) => Number(item.id ?? item.productId) === productId)
            ? prev
            : [...prev, { ...product, id: productId }]
        ));
        showToast("Added to wishlist!", "success");
      }
    }
  };

  const removeFromWishlist = async (productId) => {
    const targetId = Number(productId);
    if (userId) {
      return Boolean(await updateCustomerWishlist(
        () => wishlistApi.removeItem(targetId),
        "Removed from wishlist."
      ));
    }
    setWishlist((prev) => prev.filter((item) => Number(item.id ?? item.productId) !== targetId));
    showToast("Removed from wishlist", "info");
    return true;
  };

  const moveWishlistToCart = async (product) => {
    if (product.available === false || product.inStock === false
      || (Number.isFinite(product.stockCount) && product.stockCount < 1)) {
      showToast(product.availability || "This product is unavailable.", "warning");
      return false;
    }
    const added = await addToCart(product, 1);
    if (!added) return false;
    return removeFromWishlist(product.id ?? product.productId);
  };

  // Calculations
  const cartSubtotal = userId
    ? (cartOwnerId === userId ? serverCartTotal : 0)
    : visibleCart.reduce((acc, item) => (
      item.product?.isActive === false
        ? acc
        : acc + (item.subtotal ?? item.product.price * item.quantity)
    ), 0);
  const cartCount = visibleCart.reduce((acc, item) => acc + item.quantity, 0);

  // Apply Coupon
  const applyCoupon = (code) => {
    const cleaned = code.trim().toUpperCase();
    const coupon = COUPONS[cleaned];
    if (!coupon) {
      showToast("Invalid coupon code. Try BIZMITRA20 or BIZFIRST", "error");
      return false;
    }
    if (cartSubtotal < coupon.minSpend) {
      showToast(`Minimum order of ₹${coupon.minSpend} required for this coupon`, "warning");
      return false;
    }
    setAppliedCoupon(coupon);
    showToast(`Coupon ${coupon.code} applied successfully!`, "success");
    return true;
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    showToast("Coupon removed", "info");
  };

  // Discount calculation
  let discountAmount = 0;
  if (appliedCoupon && appliedCoupon.discountPercent) {
    discountAmount = Math.round((cartSubtotal * appliedCoupon.discountPercent) / 100);
  }

  // Shipping calculation: Free on orders >= ₹999 or with FREESHIP coupon, else ₹99
  const isFreeShipping = cartSubtotal >= 999 || (appliedCoupon && appliedCoupon.freeShipping);
  const shippingFee = cartSubtotal === 0 ? 0 : isFreeShipping ? 0 : 99;

  // Final Total
  const finalTotal = Math.max(0, cartSubtotal - discountAmount + shippingFee);

  // Quick View
  const openQuickView = (product) => setQuickViewProduct(product);
  const closeQuickView = () => setQuickViewProduct(null);

  // Auth / Account Modal
  const openAuthModal = (tab = "login") => {
    setAuthModalTab(tab);
    setIsAuthModalOpen(true);
  };
  const closeAuthModal = () => setIsAuthModalOpen(false);

  return (
    <ShopContext.Provider
      value={{
        cart: visibleCart,
        cartLoading: isCartLoading,
        cartError,
        retryCartLoad,
        refreshCart,
        cartCount,
        cartSubtotal,
        discountAmount,
        shippingFee,
        isFreeShipping,
        finalTotal,
        appliedCoupon,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        applyCoupon,
        removeCoupon,
        wishlist: visibleWishlist,
        wishlistCount: visibleWishlist.length,
        wishlistLoading: isWishlistLoading,
        wishlistError,
        retryWishlistLoad,
        isInWishlist,
        toggleWishlist,
        removeFromWishlist,
        moveWishlistToCart,
        quickViewProduct,
        openQuickView,
        closeQuickView,
        isAuthModalOpen,
        authModalTab,
        setAuthModalTab,
        openAuthModal,
        closeAuthModal,
        user,
        toasts,
        showToast,
        removeToast
      }}
    >
      {children}
    </ShopContext.Provider>
  );
};

export const useShop = () => {
  const context = useContext(ShopContext);
  if (!context) {
    throw new Error("useShop must be used within a ShopProvider");
  }
  return context;
};
