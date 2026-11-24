// src/components/home/Newsletter.jsx
import React, { useState } from "react";
import { Mail, CheckCircle2, Send, ShieldCheck, Gift } from "lucide-react";
import { useShop } from "../../context/ShopContext";

export default function Newsletter() {
  const { showToast } = useShop();
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (email.trim()) {
      setSubscribed(true);
      showToast("Thank you for subscribing! Check your email for your ₹250 welcome coupon code.", "success");
      setEmail("");
    }
  };

  return (
    <section style={{ padding: "4rem 0 2rem 0" }}>
      <div className="container">
        <div
          style={{
            background: "#ffffff",
            border: "1px solid var(--border)",
            borderRadius: "var(--radius-lg)",
            padding: "3rem 2rem",
            boxShadow: "var(--shadow-md)",
            textAlign: "center",
            maxWidth: "760px",
            margin: "0 auto",
            position: "relative"
          }}
        >
          <div
            style={{
              width: "60px",
              height: "60px",
              borderRadius: "50%",
              background: "var(--primary-subtle)",
              color: "var(--primary)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 1.25rem auto"
            }}
          >
            <Gift size={28} color="var(--accent)" />
          </div>

          <span className="section-tag">JOIN 100,000+ BIZMITRA SHOPPERS</span>
          <h2 style={{ fontSize: "2rem", fontWeight: 800, color: "var(--primary)", marginBottom: "0.75rem" }}>
            Get ₹250 OFF On Your First Order
          </h2>
          <p style={{ color: "var(--text-muted)", fontSize: "0.95rem", marginBottom: "2rem", maxWidth: "520px", margin: "0 auto 2rem auto" }}>
            Subscribe to our weekly newsletter for members-only deals, new product launches, flash promotions, and curated shopping guides.
          </p>

          {subscribed ? (
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                padding: "1rem 1.5rem",
                borderRadius: "var(--radius-md)",
                background: "var(--success-light)",
                color: "#065f46",
                fontWeight: 600,
                fontSize: "0.95rem"
              }}
            >
              <CheckCircle2 size={20} color="#059669" />
              <span>You're subscribed! Use coupon code <strong>BIZFIRST</strong> at checkout.</span>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              style={{
                display: "flex",
                maxWidth: "500px",
                margin: "0 auto",
                borderRadius: "var(--radius-full)",
                border: "1.5px solid var(--border)",
                padding: "4px",
                background: "var(--bg-main)"
              }}
            >
              <div style={{ display: "flex", alignItems: "center", paddingLeft: "14px", flex: 1 }}>
                <Mail size={18} color="var(--text-muted)" style={{ marginRight: "10px" }} />
                <input
                  type="email"
                  required
                  placeholder="Enter your email address..."
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  style={{
                    border: "none",
                    background: "transparent",
                    width: "100%",
                    fontSize: "0.92rem",
                    color: "var(--text-main)"
                  }}
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                style={{ borderRadius: "var(--radius-full)", padding: "0.7rem 1.6rem" }}
              >
                <span>Subscribe</span>
                <Send size={15} />
              </button>
            </form>
          )}

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "6px",
              marginTop: "1.25rem",
              color: "var(--text-muted)",
              fontSize: "0.8rem"
            }}
          >
            <ShieldCheck size={14} color="#10b981" />
            <span>We respect your privacy. No spam ever, unsubscribe with one click.</span>
          </div>
        </div>
      </div>
    </section>
  );
}
