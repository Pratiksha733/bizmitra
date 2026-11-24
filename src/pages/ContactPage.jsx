// src/pages/ContactPage.jsx
import React, { useState } from "react";
import { Link } from "react-router-dom";
import { 
  Mail, 
  Phone, 
  MapPin, 
  Clock, 
  Send, 
  CheckCircle2, 
  ChevronDown, 
  ChevronUp, 
  Headphones, 
  HelpCircle,
  MessageSquare
} from "lucide-react";
import { useShop } from "../context/ShopContext";

const FAQS = [
  {
    q: "How can I track the live status of my BizMitra order?",
    a: "Once your order is processed, an SMS and email containing your live courier tracking link will be dispatched. You can also view active order updates directly from your Account modal."
  },
  {
    q: "What is BizMitra's return and exchange policy?",
    a: "We offer a 7-day hassle-free return and replacement policy for all eligible products. Items must be in their original packaging with warranty seals intact. We provide doorstep reverse pickups at zero extra cost."
  },
  {
    q: "How do I apply promotional coupon codes like BIZMITRA20?",
    a: "On the Cart page or during checkout, enter your code in the 'Have a Promo Code?' input field and click Apply. Your discount will be calculated and subtracted from your payable total instantly."
  },
  {
    q: "What are your standard shipping charges and delivery timeframes?",
    a: "We offer FREE Express Shipping on all orders of ₹999 and above. For orders below ₹999, a nominal ₹99 shipping fee applies. Metro shipments arrive within 24-48 hours."
  },
  {
    q: "Are the payment methods on BizMitra safe and encrypted?",
    a: "Yes. All transactions are protected by industry-standard 256-bit SSL encryption. We support UPI (Google Pay, PhonePe, Paytm), RuPay, Visa, Mastercard, NetBanking, and Cash on Delivery."
  }
];

export default function ContactPage() {
  const { showToast } = useShop();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "Order Inquiry",
    orderId: "",
    message: ""
  });

  const [submitted, setSubmitted] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState(0);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    showToast("Your message has been sent successfully! Our support team will get in touch within 4 business hours.", "success");
    setFormData({
      name: "",
      email: "",
      phone: "",
      subject: "Order Inquiry",
      orderId: "",
      message: ""
    });
  };

  const toggleFaq = (idx) => {
    setOpenFaqIndex((prev) => (prev === idx ? -1 : idx));
  };

  return (
    <div style={{ padding: "2.5rem 0 4rem 0", background: "var(--bg-main)", minHeight: "85vh" }}>
      <div className="container">
        <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: "1rem" }}>
          <Link
            to="/admin/login"
            style={{
              display: "inline-flex",
              alignItems: "center",
              padding: "0.5rem 0.85rem",
              border: "1px solid var(--border)",
              borderRadius: "999px",
              color: "var(--primary)",
              background: "#ffffff",
              fontSize: "0.82rem",
              fontWeight: 600,
              lineHeight: 1,
              textDecoration: "none",
            }}
          >
            Admin Portal
          </Link>
        </div>

        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: "3rem" }}>
          <span className="section-tag">WE ARE HERE TO HELP</span>
          <h1 style={{ fontSize: "2.4rem", fontWeight: 800, color: "var(--primary)", marginBottom: "0.5rem" }}>
            Contact & Customer Support
          </h1>
          <p style={{ color: "var(--text-muted)", fontSize: "1rem", maxWidth: "600px", margin: "0 auto" }}>
            Have a question about an order, shipment, or partnership? Our dedicated concierge support team is ready to assist you.
          </p>
        </div>

        {/* Contact Info Cards */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "1.5rem", marginBottom: "3rem" }}>
          <div style={{ background: "#ffffff", padding: "1.75rem", borderRadius: "var(--radius-lg)", border: "1px solid var(--border)", boxShadow: "var(--shadow-sm)", textAlign: "center" }}>
            <div style={{ width: "50px", height: "50px", borderRadius: "50%", background: "var(--primary-subtle)", color: "var(--primary)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 1rem auto" }}>
              <Phone size={22} color="var(--accent)" />
            </div>
            <h3 style={{ fontSize: "1.1rem", fontWeight: 700, color: "var(--primary)", marginBottom: "0.25rem" }}>Toll-Free Phone</h3>
            <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", marginBottom: "0.75rem" }}>Mon - Sun, 8:00 AM - 10:00 PM</p>
            <strong style={{ color: "var(--primary)", fontSize: "1.05rem" }}>1800-200-8899</strong>
          </div>

          <div style={{ background: "#ffffff", padding: "1.75rem", borderRadius: "var(--radius-lg)", border: "1px solid var(--border)", boxShadow: "var(--shadow-sm)", textAlign: "center" }}>
            <div style={{ width: "50px", height: "50px", borderRadius: "50%", background: "var(--primary-subtle)", color: "var(--primary)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 1rem auto" }}>
              <Mail size={22} color="var(--accent)" />
            </div>
            <h3 style={{ fontSize: "1.1rem", fontWeight: 700, color: "var(--primary)", marginBottom: "0.25rem" }}>Email Assistance</h3>
            <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", marginBottom: "0.75rem" }}>Average response time: &lt; 2 hrs</p>
            <strong style={{ color: "var(--primary)", fontSize: "1rem" }}>support@bizmitra.com</strong>
          </div>

          <div style={{ background: "#ffffff", padding: "1.75rem", borderRadius: "var(--radius-lg)", border: "1px solid var(--border)", boxShadow: "var(--shadow-sm)", textAlign: "center" }}>
            <div style={{ width: "50px", height: "50px", borderRadius: "50%", background: "var(--primary-subtle)", color: "var(--primary)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 1rem auto" }}>
              <MapPin size={22} color="var(--accent)" />
            </div>
            <h3 style={{ fontSize: "1.1rem", fontWeight: 700, color: "var(--primary)", marginBottom: "0.25rem" }}>Corporate Office</h3>
            <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", marginBottom: "0.75rem" }}>Tower B, 7th Floor, Cyber Hub</p>
            <strong style={{ color: "var(--primary)", fontSize: "0.95rem" }}>DLF Phase 2, Gurugram, India</strong>
          </div>

          <div style={{ background: "#ffffff", padding: "1.75rem", borderRadius: "var(--radius-lg)", border: "1px solid var(--border)", boxShadow: "var(--shadow-sm)", textAlign: "center" }}>
            <div style={{ width: "50px", height: "50px", borderRadius: "50%", background: "var(--primary-subtle)", color: "var(--primary)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 1rem auto" }}>
              <Clock size={22} color="var(--accent)" />
            </div>
            <h3 style={{ fontSize: "1.1rem", fontWeight: 700, color: "var(--primary)", marginBottom: "0.25rem" }}>24/7 WhatsApp Chat</h3>
            <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", marginBottom: "0.75rem" }}>Instant bot & agent resolution</p>
            <strong style={{ color: "var(--primary)", fontSize: "1rem" }}>+91 98765 43210</strong>
          </div>
        </div>

        {/* Contact Form & FAQs Grid */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))", gap: "2.5rem", alignItems: "flex-start" }}>
          {/* Left: Interactive Form */}
          <div
            style={{
              background: "#ffffff",
              borderRadius: "var(--radius-lg)",
              border: "1px solid var(--border)",
              padding: "2rem",
              boxShadow: "var(--shadow-md)"
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "1.5rem" }}>
              <MessageSquare size={22} color="var(--accent)" />
              <h2 style={{ fontSize: "1.35rem", fontWeight: 800, color: "var(--primary)" }}>
                Send Us a Message
              </h2>
            </div>

            {submitted ? (
              <div style={{ padding: "2rem", textAlign: "center", background: "var(--success-light)", borderRadius: "var(--radius-md)" }}>
                <CheckCircle2 size={42} color="#059669" style={{ margin: "0 auto 0.75rem auto" }} />
                <h3 style={{ fontSize: "1.2rem", fontWeight: 700, color: "#065f46", marginBottom: "0.5rem" }}>
                  Message Received!
                </h3>
                <p style={{ color: "#047857", fontSize: "0.88rem", marginBottom: "1.25rem" }}>
                  A customer care representative will reach out to you shortly.
                </p>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => setSubmitted(false)}
                >
                  Send Another Inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                  <div>
                    <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 600, marginBottom: "4px" }}>
                      Your Name *
                    </label>
                    <input
                      type="text"
                      name="name"
                      required
                      placeholder="e.g. Priyanshu Sen"
                      value={formData.name}
                      onChange={handleChange}
                      style={{ width: "100%", padding: "0.6rem 0.85rem", border: "1px solid var(--border)", borderRadius: "var(--radius-md)", background: "var(--bg-main)" }}
                    />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 600, marginBottom: "4px" }}>
                      Email Address *
                    </label>
                    <input
                      type="email"
                      name="email"
                      required
                      placeholder="name@example.com"
                      value={formData.email}
                      onChange={handleChange}
                      style={{ width: "100%", padding: "0.6rem 0.85rem", border: "1px solid var(--border)", borderRadius: "var(--radius-md)", background: "var(--bg-main)" }}
                    />
                  </div>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                  <div>
                    <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 600, marginBottom: "4px" }}>
                      Inquiry Category
                    </label>
                    <select
                      name="subject"
                      value={formData.subject}
                      onChange={handleChange}
                      style={{ width: "100%", padding: "0.6rem 0.85rem", border: "1px solid var(--border)", borderRadius: "var(--radius-md)", background: "var(--bg-main)" }}
                    >
                      <option value="Order Inquiry">Order & Delivery Status</option>
                      <option value="Return / Refund">Returns & Refund Request</option>
                      <option value="Product Question">Product Specification</option>
                      <option value="Warranty Claim">Warranty Registration</option>
                      <option value="Corporate Bulk">Corporate Bulk Purchase</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 600, marginBottom: "4px" }}>
                      Order ID (Optional)
                    </label>
                    <input
                      type="text"
                      name="orderId"
                      placeholder="e.g. BM-749210"
                      value={formData.orderId}
                      onChange={handleChange}
                      style={{ width: "100%", padding: "0.6rem 0.85rem", border: "1px solid var(--border)", borderRadius: "var(--radius-md)", background: "var(--bg-main)" }}
                    />
                  </div>
                </div>

                <div>
                  <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 600, marginBottom: "4px" }}>
                    Your Message *
                  </label>
                  <textarea
                    name="message"
                    required
                    rows={4}
                    placeholder="How can our customer concierge team assist you today?"
                    value={formData.message}
                    onChange={handleChange}
                    style={{ width: "100%", padding: "0.6rem 0.85rem", border: "1px solid var(--border)", borderRadius: "var(--radius-md)", background: "var(--bg-main)", resize: "vertical" }}
                  />
                </div>

                <button
                  type="submit"
                  className="btn btn-primary btn-lg"
                  style={{ width: "100%", marginTop: "0.5rem", fontWeight: 700 }}
                >
                  <span>Submit Inquiry</span>
                  <Send size={16} />
                </button>
              </form>
            )}
          </div>

          {/* Right: FAQ Accordion */}
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "1.25rem" }}>
              <HelpCircle size={22} color="var(--accent)" />
              <h2 style={{ fontSize: "1.35rem", fontWeight: 800, color: "var(--primary)" }}>
                Frequently Asked Questions
              </h2>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              {FAQS.map((faq, idx) => {
                const isOpen = openFaqIndex === idx;

                return (
                  <div
                    key={idx}
                    style={{
                      background: "#ffffff",
                      borderRadius: "var(--radius-md)",
                      border: "1px solid var(--border)",
                      overflow: "hidden",
                      transition: "var(--transition)"
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => toggleFaq(idx)}
                      style={{
                        width: "100%",
                        padding: "1.1rem 1.25rem",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        textAlign: "left",
                        fontWeight: 700,
                        fontSize: "0.95rem",
                        color: isOpen ? "var(--primary)" : "var(--text-main)",
                        background: isOpen ? "var(--primary-subtle)" : "#ffffff",
                        cursor: "pointer"
                      }}
                    >
                      <span style={{ paddingRight: "10px" }}>{faq.q}</span>
                      {isOpen ? <ChevronUp size={18} color="var(--accent)" /> : <ChevronDown size={18} color="var(--text-muted)" />}
                    </button>

                    {isOpen && (
                      <div style={{ padding: "1rem 1.25rem 1.25rem", color: "var(--text-muted)", fontSize: "0.9rem", lineHeight: 1.6, borderTop: "1px solid var(--border)" }}>
                        {faq.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
