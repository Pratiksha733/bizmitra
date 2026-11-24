// src/components/home/ProductGridSection.jsx
import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import ProductCard from "../common/ProductCard";

export default function ProductGridSection({
  tag,
  title,
  description,
  products = [],
  viewAllUrl = "/shop",
  viewAllText = "View All",
  backgroundColor = "transparent"
}) {
  if (!products || products.length === 0) return null;

  return (
    <section style={{ padding: "3rem 0", backgroundColor }}>
      <div className="container">
        {/* Section Header */}
        <div className="section-title-wrap">
          <div>
            {tag && <span className="section-tag">{tag}</span>}
            <h2 className="section-title">{title}</h2>
            {description && <p className="section-desc">{description}</p>}
          </div>

          <Link to={viewAllUrl} className="view-all-link">
            <span>{viewAllText}</span>
            <ArrowRight size={15} />
          </Link>
        </div>

        {/* Product Cards Grid */}
        <div className="grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}
