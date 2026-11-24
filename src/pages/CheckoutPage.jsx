import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AlertCircle, ArrowLeft, ArrowRight, CheckCircle2, Loader2, PackageCheck, Plus, Save, ShieldCheck } from "lucide-react";
import { useShop } from "../context/ShopContext";
import { useUser } from "../context/UserContext";
import { checkoutApi } from "../services/checkoutApi";
import { userApi } from "../services/userApi";

const createBlankAddress = (user) => ({
  fullName: user?.name || "",
  phone: user?.phone || "",
  house: "",
  street: user?.address?.street || "",
  city: user?.address?.city || "",
  state: user?.address?.state || "",
  pincode: user?.address?.pincode || "",
  instructions: "",
});

const addressFromSaved = (address) => ({
  fullName: address.fullName || "",
  phone: address.phone || "",
  house: address.house || "",
  street: address.street || "",
  city: address.city || "",
  state: address.state || "",
  pincode: address.pincode || "",
  instructions: address.instructions || "",
});

const validateAddress = (address) => {
  if (address.fullName.trim().length < 2) return "Enter your full name.";
  if (!/^(?:\+91[-\s]?)?[6-9]\d{9}$/.test(address.phone.trim())) {
    return "Enter a valid 10-digit Indian phone number.";
  }
  if (!address.house.trim()) return "Enter your house or building details.";
  if (!address.street.trim()) return "Enter your street or locality.";
  if (address.city.trim().length < 2) return "Enter a valid city.";
  if (address.state.trim().length < 2) return "Enter a valid state.";
  if (!/^\d{6}$/.test(address.pincode.trim())) return "PIN code must contain exactly 6 digits.";
  if (address.instructions.trim().length > 300) return "Delivery instructions cannot exceed 300 characters.";
  return "";
};

const formatPrice = (price) => Number(price || 0).toLocaleString("en-IN");

export default function CheckoutPage() {
  const { user } = useUser();
  const { showToast, refreshCart } = useShop();
  const navigate = useNavigate();
  const submitLock = useRef(false);
  const [summary, setSummary] = useState(null);
  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState("new");
  const [formData, setFormData] = useState(() => createBlankAddress(user));
  const [loading, setLoading] = useState(true);
  const [addressLoading, setAddressLoading] = useState(true);
  const [summaryError, setSummaryError] = useState("");
  const [unavailableItems, setUnavailableItems] = useState([]);
  const [addressError, setAddressError] = useState("");
  const [savingAddress, setSavingAddress] = useState(false);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [orderError, setOrderError] = useState("");

  useEffect(() => {
    let active = true;
    const loadCheckout = async () => {
      setLoading(true);
      setAddressLoading(true);
      const [summaryResult, addressResult] = await Promise.allSettled([
        checkoutApi.getSummary(),
        userApi.getAddresses(),
      ]);
      if (!active) return;

      if (summaryResult.status === "fulfilled") {
        setSummary(summaryResult.value);
        setSummaryError("");
        setUnavailableItems([]);
      } else {
        setSummary(null);
        setSummaryError(summaryResult.reason.message || "Unable to verify your cart.");
        setUnavailableItems(summaryResult.reason.unavailableItems || []);
      }

      if (addressResult.status === "fulfilled") {
        const savedAddresses = addressResult.value.addresses || [];
        setAddresses(savedAddresses);
        if (savedAddresses.length > 0) {
          setSelectedAddressId(savedAddresses[0].id);
          setFormData(addressFromSaved(savedAddresses[0]));
        } else {
          setSelectedAddressId("new");
          setFormData(createBlankAddress(user));
        }
        setAddressError("");
      } else {
        setAddressError(addressResult.reason.message || "Unable to load saved addresses.");
      }

      setLoading(false);
      setAddressLoading(false);
    };

    loadCheckout();
    return () => {
      active = false;
    };
  }, [user]);

  const selectAddress = (address) => {
    setSelectedAddressId(address.id);
    setFormData(addressFromSaved(address));
    setAddressError("");
  };

  const selectNewAddress = () => {
    setSelectedAddressId("new");
    setFormData(createBlankAddress(user));
    setAddressError("");
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((previous) => ({ ...previous, [name]: value }));
    setAddressError("");
    setOrderError("");
  };

  const handleSaveAddress = async (event) => {
    event.preventDefault();
    const validationError = validateAddress(formData);
    if (validationError) {
      setAddressError(validationError);
      return;
    }

    setSavingAddress(true);
    setAddressError("");
    try {
      const result = await userApi.saveAddress(formData);
      setAddresses(result.addresses || []);
      setSelectedAddressId(result.address.id);
      setFormData(addressFromSaved(result.address));
      setOrderError("");
      showToast("Delivery address saved to your account.", "success");
    } catch (error) {
      setAddressError(error.message);
    } finally {
      setSavingAddress(false);
    }
  };

  const isNewAddress = selectedAddressId === "new";
  const selectedAddressError = !isNewAddress && selectedAddressId
    ? validateAddress(formData)
    : "";

  const handlePlaceOrder = async () => {
    if (submitLock.current || placingOrder) return;
    if (!summary || summaryError) return;

    const validationError = isNewAddress
      ? validateAddress(formData)
      : selectedAddressError;
    if (!selectedAddressId || validationError) {
      setOrderError(validationError || "Select or add a complete delivery address.");
      return;
    }

    submitLock.current = true;
    setPlacingOrder(true);
    setOrderError("");
    const storageKey = `bizmitra_order_request_id_${user?._id || user?.id || "customer"}`;

    try {
      let idempotencyKey = sessionStorage.getItem(storageKey);
      if (!idempotencyKey) {
        idempotencyKey = globalThis.crypto?.randomUUID
          ? globalThis.crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
        sessionStorage.setItem(storageKey, idempotencyKey);
      }

      const result = await checkoutApi.placeOrder({
        idempotencyKey,
        addressId: isNewAddress ? undefined : selectedAddressId,
        deliveryAddress: isNewAddress ? formData : undefined,
        instructions: formData.instructions,
      });
      sessionStorage.removeItem(storageKey);
      await refreshCart();
      navigate(`/order-confirmation/${encodeURIComponent(result.order.orderNumber)}`);
    } catch (error) {
      setOrderError(error.message || "We could not place your order. Your cart is still available.");
      if (error.code === "STOCK_UNAVAILABLE") {
        setSummaryError(error.message);
        setUnavailableItems(error.unavailableItems || []);
      }
    } finally {
      submitLock.current = false;
      setPlacingOrder(false);
    }
  };

  return (
    <main className="checkout-page">
      <div className="container">
        <div className="checkout-heading">
          <div className="checkout-breadcrumb">
            <Link to="/">Home</Link><span>/</span><Link to="/cart">Cart</Link><span>/</span><span>Checkout</span>
          </div>
          <h1>Checkout</h1>
          <p>Confirm your delivery details and review your cart.</p>
        </div>

        {loading ? (
          <div className="checkout-loading" role="status">
            <Loader2 size={30} className="checkout-spinner" />
            <span>Verifying cart and loading your addresses…</span>
          </div>
        ) : summaryError ? (
          <section className="checkout-alert" role="alert">
            <AlertCircle size={22} />
            <div>
              <h2>{unavailableItems.length ? "Cart availability changed" : "Unable to continue to checkout"}</h2>
              <p>{summaryError}</p>
              {unavailableItems.length > 0 && (
                <ul>
                  {unavailableItems.map((item) => (
                    <li key={item.productId}>
                      {item.name}: {item.available} available, {item.requested} in your cart.
                    </li>
                  ))}
                </ul>
              )}
              <Link to="/cart" className="btn btn-primary">Review Cart</Link>
            </div>
          </section>
        ) : (
          <div className="checkout-layout">
            <section className="checkout-main">
              <div className="checkout-card">
                <div className="checkout-section-heading">
                  <span className="checkout-step">1</span>
                  <div>
                    <h2>Delivery address</h2>
                    <p>Choose an address saved to your customer account or add a new one.</p>
                  </div>
                </div>

                {addressError && !isNewAddress && (
                  <div className="checkout-inline-error" role="alert">{addressError}</div>
                )}
                {addressLoading ? (
                  <div className="checkout-address-loading"><Loader2 size={18} className="checkout-spinner" /> Loading addresses…</div>
                ) : (
                  <div className="checkout-address-options">
                    {addresses.map((address) => (
                      <label className={`checkout-address-option ${selectedAddressId === address.id ? "selected" : ""}`} key={address.id}>
                        <input
                          type="radio"
                          name="deliveryAddress"
                          value={address.id}
                          checked={selectedAddressId === address.id}
                          onChange={() => selectAddress(address)}
                        />
                        <span className="checkout-address-content">
                          <strong>{address.fullName}</strong>
                          <span>{address.house ? `${address.house}, ` : ""}{address.street}</span>
                          <span>{address.city}, {address.state} {address.pincode}</span>
                          {address.phone && <span>Phone: {address.phone}</span>}
                          {address.legacy && <em>Saved from your account profile</em>}
                        </span>
                      </label>
                    ))}

                    <label className={`checkout-address-option checkout-new-address ${isNewAddress ? "selected" : ""}`}>
                      <input
                        type="radio"
                        name="deliveryAddress"
                        value="new"
                        checked={isNewAddress}
                        onChange={selectNewAddress}
                      />
                      <span><Plus size={17} /> Add a new address</span>
                    </label>
                  </div>
                )}

                {isNewAddress && (
                  <form className="checkout-address-form" onSubmit={handleSaveAddress} noValidate>
                    {addressError && <div className="checkout-inline-error" role="alert">{addressError}</div>}
                    <div className="checkout-form-grid">
                      <label>
                        Full name <span>*</span>
                        <input name="fullName" autoComplete="name" value={formData.fullName} onChange={handleChange} maxLength={60} required />
                      </label>
                      <label>
                        Phone number <span>*</span>
                        <input name="phone" type="tel" inputMode="tel" autoComplete="tel" value={formData.phone} onChange={handleChange} maxLength={15} placeholder="10-digit mobile number" required />
                      </label>
                      <label className="checkout-field-full">
                        House / building details <span>*</span>
                        <input name="house" autoComplete="address-line1" value={formData.house} onChange={handleChange} maxLength={150} required />
                      </label>
                      <label className="checkout-field-full">
                        Street / locality <span>*</span>
                        <input name="street" autoComplete="address-line2" value={formData.street} onChange={handleChange} maxLength={150} required />
                      </label>
                      <label>
                        City <span>*</span>
                        <input name="city" autoComplete="address-level2" value={formData.city} onChange={handleChange} maxLength={80} required />
                      </label>
                      <label>
                        State <span>*</span>
                        <input name="state" autoComplete="address-level1" value={formData.state} onChange={handleChange} maxLength={80} required />
                      </label>
                      <label>
                        PIN code <span>*</span>
                        <input name="pincode" inputMode="numeric" autoComplete="postal-code" value={formData.pincode} onChange={handleChange} maxLength={6} pattern="[0-9]{6}" required />
                      </label>
                      <label className="checkout-field-full">
                        Delivery instructions <small>(optional)</small>
                        <textarea name="instructions" value={formData.instructions} onChange={handleChange} maxLength={300} rows={3} />
                      </label>
                    </div>
                    <button type="submit" className="btn btn-outline checkout-save-button" disabled={savingAddress}>
                      {savingAddress ? <Loader2 size={16} className="checkout-spinner" /> : <Save size={16} />}
                      {savingAddress ? "Saving address…" : "Save address to my account"}
                    </button>
                  </form>
                )}

                {!isNewAddress && selectedAddressId && (
                  <div className="checkout-selected-instructions">
                    {selectedAddressError && (
                      <div className="checkout-inline-error" role="alert">
                        This saved address is incomplete: {selectedAddressError}{" "}
                        <button type="button" onClick={selectNewAddress}>Complete a new address</button>
                      </div>
                    )}
                    <label>
                      Delivery instructions <small>(optional)</small>
                      <textarea
                        name="instructions"
                        value={formData.instructions}
                        onChange={handleChange}
                        maxLength={300}
                        rows={2}
                        placeholder="Gate code, landmark, or delivery note"
                      />
                    </label>
                  </div>
                )}
              </div>

              <div className="checkout-card">
                <div className="checkout-section-heading">
                  <span className="checkout-step">2</span>
                  <div>
                    <h2>Payment method</h2>
                    <p>Payment processing is not part of this phase.</p>
                  </div>
                </div>
                <div className="checkout-cod">
                  <CheckCircle2 size={21} />
                  <div>
                    <strong>Cash on Delivery</strong>
                    <span>Pay in cash when your delivery arrives.</span>
                  </div>
                  <span className="checkout-cod-selected">Selected</span>
                </div>
              </div>

              <div className="checkout-phase-note">
                <ShieldCheck size={18} />
                <span>Product prices, stock, and order totals are verified by BizMitra when you place the order.</span>
              </div>
            </section>

            <aside className="checkout-summary">
              <h2>Order summary</h2>
              <div className="checkout-summary-items">
                {summary.items.map((item) => (
                  <div className="checkout-summary-item" key={item.productId}>
                    <img src={item.image} alt={item.name} />
                    <div className="checkout-summary-product">
                      <strong>{item.name}</strong>
                      <span>Qty {item.quantity} × ₹{formatPrice(item.price)}</span>
                    </div>
                    <b>₹{formatPrice(item.subtotal)}</b>
                  </div>
                ))}
              </div>
              <div className="checkout-total-row">
                <span>Items ({summary.itemCount})</span>
                <strong>₹{formatPrice(summary.subtotal)}</strong>
              </div>
              <div className="checkout-total-row checkout-total-final">
                <span>Total</span>
                <strong>₹{formatPrice(summary.total)}</strong>
              </div>
              <p className="checkout-total-note">Calculated from verified product prices and current stock.</p>
              {orderError && <div className="checkout-inline-error checkout-order-error" role="alert">{orderError}</div>}
              <Link to="/cart" className="checkout-back-link"><ArrowLeft size={16} /> Back to cart</Link>
              <div className="checkout-cod-small"><PackageCheck size={17} /> Cash on Delivery</div>
              <button
                type="button"
                className="btn btn-accent btn-lg checkout-place-button"
                onClick={handlePlaceOrder}
                disabled={placingOrder}
              >
                {placingOrder ? <Loader2 size={17} className="checkout-spinner" /> : <ArrowRight size={17} />}
                {placingOrder ? "Placing order…" : `Place Order · ₹${formatPrice(summary.total)}`}
              </button>
            </aside>
          </div>
        )}
      </div>

      <style>{`
        .checkout-page { min-height: 80vh; padding: 2.5rem 0 4rem; background: var(--bg-main); }
        .checkout-heading { margin-bottom: 1.75rem; }
        .checkout-breadcrumb { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-bottom: .5rem; color: var(--text-muted); font-size: .85rem; }
        .checkout-breadcrumb a { color: inherit; }
        .checkout-breadcrumb > :last-child { color: var(--primary); font-weight: 600; }
        .checkout-heading h1 { color: var(--primary); font-size: 2rem; font-weight: 800; }
        .checkout-heading p { margin-top: .35rem; color: var(--text-muted); font-size: .9rem; }
        .checkout-layout { display: grid; grid-template-columns: minmax(0, 1.55fr) minmax(290px, .8fr); gap: 1.5rem; align-items: start; }
        .checkout-main { display: flex; flex-direction: column; gap: 1.25rem; }
        .checkout-card, .checkout-summary, .checkout-alert { border: 1px solid var(--border); border-radius: var(--radius-lg); background: #fff; box-shadow: var(--shadow-sm); }
        .checkout-card { padding: 1.5rem; }
        .checkout-section-heading { display: flex; align-items: center; gap: .85rem; margin-bottom: 1.25rem; }
        .checkout-step { display: grid; width: 36px; height: 36px; flex: 0 0 36px; place-items: center; border-radius: 50%; background: var(--primary-subtle); color: var(--primary); font-weight: 800; }
        .checkout-section-heading h2, .checkout-summary h2 { color: var(--primary); font-size: 1.1rem; font-weight: 800; }
        .checkout-section-heading p { margin-top: 3px; color: var(--text-muted); font-size: .82rem; }
        .checkout-address-options { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: .75rem; }
        .checkout-address-option { display: flex; align-items: flex-start; gap: .65rem; min-width: 0; padding: .9rem; border: 1px solid var(--border); border-radius: var(--radius-md); background: #fff; cursor: pointer; }
        .checkout-address-option.selected { border: 2px solid var(--primary); background: var(--primary-subtle); padding: calc(.9rem - 1px); }
        .checkout-address-option input { margin-top: 3px; accent-color: var(--primary); }
        .checkout-address-content { display: flex; min-width: 0; flex-direction: column; gap: 3px; color: var(--text-muted); font-size: .8rem; overflow-wrap: anywhere; }
        .checkout-address-content strong { color: var(--text-main); font-size: .88rem; }
        .checkout-address-content em { color: var(--accent); font-size: .72rem; font-style: normal; }
        .checkout-new-address { align-items: center; min-height: 70px; color: var(--primary); font-size: .85rem; font-weight: 700; }
        .checkout-new-address > span { display: inline-flex; align-items: center; gap: 6px; }
        .checkout-address-form { margin-top: 1rem; padding-top: 1rem; border-top: 1px solid var(--border); }
        .checkout-form-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: .85rem; }
        .checkout-form-grid label, .checkout-selected-instructions label { display: flex; min-width: 0; flex-direction: column; gap: 5px; color: var(--text-main); font-size: .8rem; font-weight: 700; }
        .checkout-form-grid label > span { display: inline; color: #dc2626; }
        .checkout-form-grid label small, .checkout-selected-instructions small { color: var(--text-muted); font-weight: 400; }
        .checkout-form-grid input, .checkout-form-grid textarea, .checkout-selected-instructions textarea { width: 100%; padding: .65rem .75rem; border: 1px solid var(--border); border-radius: var(--radius-sm); background: #fff; color: var(--text-main); font: inherit; font-weight: 400; }
        .checkout-form-grid textarea, .checkout-selected-instructions textarea { resize: vertical; }
        .checkout-field-full { grid-column: 1 / -1; }
        .checkout-save-button { margin-top: 1rem; }
        .checkout-selected-instructions { margin-top: 1rem; }
        .checkout-inline-error { margin: .75rem 0; padding: .75rem; border: 1px solid #fecaca; border-radius: var(--radius-sm); background: #fef2f2; color: #b91c1c; font-size: .84rem; }
        .checkout-inline-error button { color: #991b1b; font-weight: 800; text-decoration: underline; }
        .checkout-cod { display: flex; align-items: center; gap: .75rem; padding: 1rem; border: 2px solid var(--primary); border-radius: var(--radius-md); background: var(--primary-subtle); color: var(--primary); }
        .checkout-cod > div { display: flex; flex: 1; flex-direction: column; gap: 3px; }
        .checkout-cod strong { font-size: .9rem; }
        .checkout-cod div span { color: var(--text-muted); font-size: .78rem; }
        .checkout-cod-selected { font-size: .75rem; font-weight: 700; }
        .checkout-phase-note { display: flex; align-items: flex-start; gap: .65rem; padding: .9rem 1rem; border: 1px solid var(--soft-rose); border-radius: var(--radius-md); background: var(--blush-pink); color: var(--deep-burgundy); font-size: .8rem; line-height: 1.5; }
        .checkout-phase-note svg { flex: 0 0 auto; }
        .checkout-summary { position: sticky; top: 1rem; padding: 1.4rem; }
        .checkout-summary h2 { margin-bottom: 1rem; }
        .checkout-summary-items { display: flex; max-height: 390px; flex-direction: column; gap: .85rem; overflow-y: auto; }
        .checkout-summary-item { display: flex; align-items: center; gap: .7rem; }
        .checkout-summary-item img { width: 54px; height: 54px; flex: 0 0 54px; border: 1px solid var(--border); border-radius: var(--radius-sm); object-fit: cover; }
        .checkout-summary-product { display: flex; min-width: 0; flex: 1; flex-direction: column; gap: 3px; }
        .checkout-summary-product strong { overflow: hidden; color: var(--text-main); font-size: .8rem; text-overflow: ellipsis; white-space: nowrap; }
        .checkout-summary-product span { color: var(--text-muted); font-size: .74rem; }
        .checkout-summary-item > b { color: var(--text-main); font-size: .8rem; white-space: nowrap; }
        .checkout-total-row { display: flex; justify-content: space-between; gap: .75rem; margin-top: 1rem; padding-top: .9rem; border-top: 1px solid var(--border); color: var(--text-muted); font-size: .86rem; }
        .checkout-total-row strong { color: var(--text-main); }
        .checkout-total-final { margin-top: .75rem; border-top: 2px solid var(--border); color: var(--primary); font-size: 1rem; font-weight: 800; }
        .checkout-total-final strong { color: var(--primary); font-size: 1.15rem; }
        .checkout-total-note { margin-top: .65rem; color: var(--text-muted); font-size: .74rem; line-height: 1.4; }
        .checkout-order-error { overflow-wrap: anywhere; }
        .checkout-place-button { width: 100%; justify-content: center; margin-top: 1rem; font-weight: 800; }
        .checkout-place-button:disabled { opacity: .7; cursor: wait; }
        .checkout-back-link { display: inline-flex; align-items: center; gap: 6px; margin-top: 1.1rem; color: var(--primary); font-size: .83rem; font-weight: 700; }
        .checkout-cod-small { display: flex; align-items: center; gap: 7px; margin-top: 1rem; padding-top: .8rem; border-top: 1px solid var(--border); color: var(--text-muted); font-size: .78rem; }
        .checkout-loading, .checkout-address-loading { display: flex; align-items: center; justify-content: center; gap: .65rem; color: var(--text-muted); }
        .checkout-loading { min-height: 35vh; }
        .checkout-address-loading { justify-content: flex-start; padding: .75rem 0; font-size: .82rem; }
        .checkout-spinner { color: var(--primary); animation: checkout-spin 1s linear infinite; }
        .checkout-alert { display: flex; align-items: flex-start; gap: .85rem; max-width: 760px; margin: 1.5rem auto; padding: 1.25rem; border-color: #fecaca; background: #F9EDEE; color: #b91c1c; }
        .checkout-alert > svg { flex: 0 0 auto; }
        .checkout-alert h2 { margin-bottom: .35rem; font-size: 1.05rem; font-weight: 800; }
        .checkout-alert p, .checkout-alert li { margin-bottom: .45rem; font-size: .85rem; line-height: 1.45; }
        .checkout-alert ul { margin: .5rem 0 1rem; padding-left: 1.2rem; }
        @keyframes checkout-spin { to { transform: rotate(360deg); } }
        @media (max-width: 850px) {
          .checkout-layout { grid-template-columns: 1fr; }
          .checkout-summary { position: static; }
        }
        @media (max-width: 560px) {
          .checkout-page { padding: 1.5rem 0 3rem; }
          .checkout-heading h1 { font-size: 1.7rem; }
          .checkout-card, .checkout-summary { padding: 1rem; }
          .checkout-form-grid { grid-template-columns: 1fr; }
          .checkout-field-full { grid-column: auto; }
          .checkout-address-options { grid-template-columns: 1fr; }
          .checkout-cod { align-items: flex-start; flex-wrap: wrap; }
          .checkout-cod-selected { margin-left: 2rem; }
        }
      `}</style>
    </main>
  );
}
