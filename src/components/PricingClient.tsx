"use client";

import { useState } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import {
  PPP_PRICING_TABLE,
  TIER_DETAILS,
  getPriceAmount,
  type BillingCycle,
  type TierId,
} from "@/lib/pricing";

export function PricingClient({
  initialCountry = "EG",
  currentTier = null,
  isLoggedIn = false,
}: {
  initialCountry?: string;
  currentTier?: TierId | null;
  isLoggedIn?: boolean;
}) {
  const [countryCode, setCountryCode] = useState(initialCountry);
  const [cycle, setCycle] = useState<BillingCycle>("monthly");
  const [busyTier, setBusyTier] = useState<TierId | null>(null);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  const handleSubscribe = async (tier: TierId) => {
    if (tier === "FREE") return;
    setBusyTier(tier);
    setMessage("");
    setIsError(false);

    try {
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tier, cycle, countryCode }),
      });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
        return;
      }
      setIsError(!res.ok);
      setMessage(data.error || "تعذّر بدء عملية الدفع.");
    } catch {
      setIsError(true);
      setMessage("خطأ في الاتصال بالخادم.");
    } finally {
      setBusyTier(null);
    }
  };

  return (
    <section className="pricing-page container">
      <div className="pricing-header">
        <p className="masthead-eyebrow">الاشتراكات — تسعير حسب القدرة الشرائية (PPP)</p>
        <h1 className="masthead-title" style={{ maxWidth: "none", margin: "0 auto 14px" }}>
          اختر الباقة المناسبة لبلدك
        </h1>
        <p className="masthead-sub" style={{ margin: "0 auto 28px" }}>
          أسعار عادلة تراعي القوة الشرائية في مصر والعالم العربي والخليج وباقي دول
          العالم — الدفع يتم عبر بوابة Stripe الآمنة فقط.
        </p>

        <div className="pricing-controls">
          <div>
            <label htmlFor="ppp-country" className="sr-only">
              اختر دولتك
            </label>
            <select
              id="ppp-country"
              className="select-input"
              style={{ minWidth: 210 }}
              value={countryCode}
              onChange={(e) => setCountryCode(e.target.value)}
            >
              {PPP_PRICING_TABLE.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.nameAr} — {c.currency}
                </option>
              ))}
            </select>
          </div>

          <div className="cycle-toggle" role="group" aria-label="دورة الفوترة">
            <button
              type="button"
              className={`cat-tab ${cycle === "monthly" ? "active" : ""}`}
              onClick={() => setCycle("monthly")}
            >
              شهري
            </button>
            <button
              type="button"
              className={`cat-tab ${cycle === "yearly" ? "active" : ""}`}
              onClick={() => setCycle("yearly")}
            >
              سنوي (وفّر ~20%)
            </button>
          </div>
        </div>
      </div>

      {message && (
        <div
          className={`notice-box ${isError ? "error" : "info"}`}
          style={{ maxWidth: 760, margin: "0 auto 24px" }}
        >
          {message}
        </div>
      )}

      <div className="pricing-grid">
        {TIER_DETAILS.map((tier) => {
          const price = getPriceAmount(countryCode, tier.id, cycle);
          const isCurrent = currentTier === tier.id;
          return (
            <div
              key={tier.id}
              className={`pricing-card ${tier.highlighted ? "highlighted" : ""}`}
            >
              <div className="pricing-card-head">
                <h2>{tier.nameAr}</h2>
                <p>{tier.tagline}</p>
              </div>

              <div className="pricing-amount">
                {price.amount === 0 ? (
                  <strong>مجاناً</strong>
                ) : (
                  <>
                    <strong>{price.amount}</strong>
                    <span className="pricing-currency">
                      {price.currency} / {cycle === "yearly" ? "سنة" : "شهر"}
                    </span>
                  </>
                )}
              </div>

              <ul className="pricing-features">
                {tier.features.map((f) => (
                  <li key={f}>
                    <Check size={16} color="var(--accent)" style={{ flexShrink: 0 }} />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>

              <div style={{ marginTop: "auto" }}>
                {isCurrent ? (
                  <button type="button" className="btn btn-secondary" disabled style={{ width: "100%" }}>
                    باقتك الحالية
                  </button>
                ) : tier.id === "FREE" ? (
                  <Link
                    href={isLoggedIn ? "/account" : "/register"}
                    className="btn btn-secondary"
                    style={{ width: "100%" }}
                  >
                    {isLoggedIn ? "إدارة الحساب" : "ابدأ مجاناً"}
                  </Link>
                ) : isLoggedIn ? (
                  <button
                    type="button"
                    className={`btn ${tier.highlighted ? "btn-primary" : "btn-secondary"}`}
                    style={{ width: "100%" }}
                    disabled={busyTier === tier.id}
                    onClick={() => handleSubscribe(tier.id)}
                  >
                    {busyTier === tier.id ? "جارٍ التحويل..." : `اشترك في ${tier.nameAr}`}
                  </button>
                ) : (
                  <Link
                    href="/register"
                    className={`btn ${tier.highlighted ? "btn-primary" : "btn-secondary"}`}
                    style={{ width: "100%" }}
                  >
                    سجّل للاشتراك
                  </Link>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
