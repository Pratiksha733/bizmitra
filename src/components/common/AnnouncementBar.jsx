// src/components/common/AnnouncementBar.jsx
import React, { useState } from "react";
import { Sparkles, Phone, ShieldCheck, Copy, Check } from "lucide-react";
import { useShop } from "../../context/ShopContext";

export default function AnnouncementBar() {
  const { showToast } = useShop();
  const [copied, setCopied] = useState(false);

  const copyCode = (code) => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    showToast(`Code ${code} copied to clipboard!`, "info");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="announcement-bar">
      <div className="container announcement-inner">
        <div className="announcement-links" style={{ display: "none" }}>
          {/* Left placeholder for symmetry on large screens */}
        </div>

        <div className="announcement-text">
          <Sparkles size={15} color="var(--accent)" />
          <span>Mega Launch Offer: Get <strong>20% OFF</strong> on orders above ₹1,499</span>
          <span 
            className="announcement-code" 
            onClick={() => copyCode("BIZMITRA20")} 
            style={{ cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "4px" }}
            title="Click to copy code"
          >
            BIZMITRA20
            {copied ? <Check size={12} /> : <Copy size={12} />}
          </span>
          <span style={{ opacity: 0.6 }}>|</span>
          <span style={{ fontSize: "0.78rem", opacity: 0.9 }}>⚡ Free Express Shipping on orders over ₹999</span>
        </div>

        <div className="announcement-links">
          <span style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}>
            <Phone size={13} color="var(--accent)" />
            <span>Support: +91 98765 43210</span>
          </span>
          <span style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
            <ShieldCheck size={14} color="#10b981" />
            <span>100% Genuine</span>
          </span>
        </div>
      </div>
    </div>
  );
}
