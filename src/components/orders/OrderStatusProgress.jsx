import React from "react";
import { Check } from "lucide-react";

const ORDER_STEPS = [
  "Pending",
  "Confirmed",
  "Processing",
  "Shipped",
  "Out for Delivery",
  "Delivered",
];

export default function OrderStatusProgress({ status, compact = false }) {
  if (status === "Cancelled") {
    return (
      <div className={`order-cancelled-state${compact ? " order-cancelled-compact" : ""}`} role="status">
        <span className="order-cancelled-mark" aria-hidden="true">×</span>
        <div>
          <strong>Order cancelled</strong>
          <p>This order will not progress further.</p>
        </div>
      </div>
    );
  }

  const activeStep = ORDER_STEPS.indexOf(status);
  if (activeStep < 0) {
    return (
      <div className="order-progress-unavailable" role="status">
        Tracking status: {status || "Unavailable"}
      </div>
    );
  }

  const progress = activeStep / (ORDER_STEPS.length - 1);
  return (
    <div
      className={`order-progress${compact ? " order-progress-compact" : ""}`}
      role="group"
      aria-label={`Order progress: ${status}`}
    >
      <div className="order-progress-track" aria-hidden="true" />
      <div
        className="order-progress-fill"
        style={{
          width: `${progress * 84}%`,
          "--progress-height": `${progress * 100}%`,
        }}
        aria-hidden="true"
      />
      <ol className="order-progress-steps">
        {ORDER_STEPS.map((step, index) => {
          const completed = index < activeStep;
          const current = index === activeStep;
          return (
            <li
              className={`order-progress-step${completed ? " is-complete" : ""}${current ? " is-current" : ""}`}
              key={step}
              aria-current={current ? "step" : undefined}
            >
              <span className="order-progress-dot" aria-hidden="true">
                {completed && <Check size={11} strokeWidth={3} />}
              </span>
              <span className="order-progress-label">{step}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
