import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getDb, newId } from "@/lib/db";

function verifyStripeSignature(
  payload: string,
  header: string,
  secret: string
): boolean {
  const parts = header.split(",").map((p) => p.trim());
  const timestamp = parts.find((p) => p.startsWith("t="))?.slice(2);
  const signatures = parts
    .filter((p) => p.startsWith("v1="))
    .map((p) => p.slice(3));

  if (!timestamp || signatures.length === 0) return false;

  const expected = crypto
    .createHmac("sha256", secret)
    .update(`${timestamp}.${payload}`, "utf8")
    .digest("hex");
  const expectedBuf = Buffer.from(expected, "hex");

  return signatures.some((sig) => {
    try {
      const sigBuf = Buffer.from(sig, "hex");
      return (
        sigBuf.length === expectedBuf.length &&
        crypto.timingSafeEqual(sigBuf, expectedBuf)
      );
    } catch {
      return false;
    }
  });
}

export async function POST(req: Request) {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!webhookSecret) {
    return NextResponse.json(
      { error: "Stripe webhook is not configured." },
      { status: 503 }
    );
  }

  const signature = req.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "Missing signature" }, { status: 400 });
  }

  const rawBody = await req.text();
  if (!verifyStripeSignature(rawBody, signature, webhookSecret)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  try {
    const event = JSON.parse(rawBody) as {
      type: string;
      data?: {
        object?: {
          id?: string;
          customer?: string;
          subscription?: string;
          metadata?: Record<string, string>;
        };
      };
    };

    const db = getDb();
    const now = new Date().toISOString();
    const obj = event.data?.object;

    if (event.type === "checkout.session.completed" && obj?.metadata?.userId) {
      const userId = obj.metadata.userId;
      const tier = obj.metadata.tier === "PLUS" ? "PLUS" : "STANDARD";
      const cycle = obj.metadata.cycle === "yearly" ? "yearly" : "monthly";
      const countryCode = obj.metadata.countryCode || "EG";
      const customerId = typeof obj.customer === "string" ? obj.customer : null;
      const subId = typeof obj.subscription === "string" ? obj.subscription : null;

      const existing = db
        .prepare("SELECT id FROM subscriptions WHERE userId = ?")
        .get(userId);
      if (existing) {
        db.prepare(
          `UPDATE subscriptions SET tier = ?, status = 'ACTIVE', billingCycle = ?,
           countryCode = ?, stripeCustomerId = ?, stripeSubscriptionId = ?, updatedAt = ?
           WHERE userId = ?`
        ).run(tier, cycle, countryCode, customerId, subId, now, userId);
      } else {
        db.prepare(
          `INSERT INTO subscriptions (
             id, userId, tier, status, billingCycle, countryCode,
             stripeCustomerId, stripeSubscriptionId, createdAt, updatedAt
           ) VALUES (?, ?, ?, 'ACTIVE', ?, ?, ?, ?, ?, ?)`
        ).run(newId(), userId, tier, cycle, countryCode, customerId, subId, now, now);
      }
    } else if (event.type === "customer.subscription.deleted" && obj?.id) {
      db.prepare(
        "UPDATE subscriptions SET tier = 'FREE', status = 'CANCELED', updatedAt = ? WHERE stripeSubscriptionId = ?"
      ).run(now, obj.id);
    } else if (event.type === "invoice.payment_failed" && typeof obj?.customer === "string") {
      db.prepare(
        "UPDATE subscriptions SET status = 'PAST_DUE', updatedAt = ? WHERE stripeCustomerId = ?"
      ).run(now, obj.customer);
    }

    return NextResponse.json({ received: true });
  } catch {
    return NextResponse.json({ error: "Webhook handler error" }, { status: 500 });
  }
}
