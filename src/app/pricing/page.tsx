import type { Metadata } from "next";
import { getCurrentUser } from "@/lib/auth";
import { PricingClient } from "@/components/PricingClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "الاشتراكات والباقات",
  description: "باقات معمار AI الثلاث (مجاني، أساسي، بلس) بتسعير حسب القدرة الشرائية (PPP).",
};

export default async function PricingPage() {
  const user = await getCurrentUser();
  return (
    <PricingClient
      initialCountry={user?.countryCode || "EG"}
      currentTier={user?.tier ?? null}
      isLoggedIn={Boolean(user)}
    />
  );
}
