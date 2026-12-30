export type TierId = "FREE" | "STANDARD" | "PLUS";
export type BillingCycle = "monthly" | "yearly";

export interface CountryPricing {
  code: string;
  nameAr: string;
  region: "MENA" | "GCC" | "GLOBAL";
  currency: string;
  standardMonthly: number;
  standardYearly: number;
  plusMonthly: number;
  plusYearly: number;
}

// Single source of truth for server-side PPP pricing across Global, GCC, and MENA.
export const PPP_PRICING_TABLE: CountryPricing[] = [
  // Egypt (Base reference)
  { code: "EG", nameAr: "مصر", region: "MENA", currency: "EGP", standardMonthly: 120, standardYearly: 1150, plusMonthly: 240, plusYearly: 2300 },
  // MENA countries
  { code: "MA", nameAr: "المغرب", region: "MENA", currency: "MAD", standardMonthly: 39, standardYearly: 370, plusMonthly: 79, plusYearly: 750 },
  { code: "TN", nameAr: "تونس", region: "MENA", currency: "TND", standardMonthly: 12, standardYearly: 115, plusMonthly: 24, plusYearly: 230 },
  { code: "JO", nameAr: "الأردن", region: "MENA", currency: "JOD", standardMonthly: 3, standardYearly: 29, plusMonthly: 6, plusYearly: 58 },
  { code: "DZ", nameAr: "الجزائر", region: "MENA", currency: "DZD", standardMonthly: 550, standardYearly: 5200, plusMonthly: 1100, plusYearly: 10500 },
  { code: "IQ", nameAr: "العراق", region: "MENA", currency: "USD", standardMonthly: 4, standardYearly: 38, plusMonthly: 8, plusYearly: 76 },
  { code: "LY", nameAr: "ليبيا", region: "MENA", currency: "USD", standardMonthly: 4, standardYearly: 38, plusMonthly: 8, plusYearly: 76 },
  { code: "LB", nameAr: "لبنان", region: "MENA", currency: "USD", standardMonthly: 4, standardYearly: 38, plusMonthly: 8, plusYearly: 76 },
  { code: "PS", nameAr: "فلسطين", region: "MENA", currency: "USD", standardMonthly: 3, standardYearly: 29, plusMonthly: 6, plusYearly: 58 },
  { code: "SD", nameAr: "السودان", region: "MENA", currency: "USD", standardMonthly: 3, standardYearly: 29, plusMonthly: 6, plusYearly: 58 },
  { code: "YE", nameAr: "اليمن", region: "MENA", currency: "USD", standardMonthly: 3, standardYearly: 29, plusMonthly: 6, plusYearly: 58 },
  { code: "SY", nameAr: "سوريا", region: "MENA", currency: "USD", standardMonthly: 3, standardYearly: 29, plusMonthly: 6, plusYearly: 58 },
  // GCC countries
  { code: "SA", nameAr: "السعودية", region: "GCC", currency: "SAR", standardMonthly: 29, standardYearly: 279, plusMonthly: 59, plusYearly: 569 },
  { code: "AE", nameAr: "الإمارات", region: "GCC", currency: "AED", standardMonthly: 29, standardYearly: 279, plusMonthly: 59, plusYearly: 569 },
  { code: "KW", nameAr: "الكويت", region: "GCC", currency: "KWD", standardMonthly: 2.5, standardYearly: 24, plusMonthly: 5, plusYearly: 48 },
  { code: "QA", nameAr: "قطر", region: "GCC", currency: "QAR", standardMonthly: 29, standardYearly: 279, plusMonthly: 59, plusYearly: 569 },
  { code: "BH", nameAr: "البحرين", region: "GCC", currency: "BHD", standardMonthly: 3, standardYearly: 29, plusMonthly: 6, plusYearly: 58 },
  { code: "OM", nameAr: "عُمان", region: "GCC", currency: "OMR", standardMonthly: 3, standardYearly: 29, plusMonthly: 6, plusYearly: 58 },
  // Global fallback
  { code: "GLOBAL", nameAr: "باقي دول العالم", region: "GLOBAL", currency: "USD", standardMonthly: 9, standardYearly: 86, plusMonthly: 18, plusYearly: 172 },
];

export function getPricingForCountry(code?: string): CountryPricing {
  const normalized = (code || "EG").toUpperCase();
  return (
    PPP_PRICING_TABLE.find((p) => p.code === normalized) ??
    PPP_PRICING_TABLE[PPP_PRICING_TABLE.length - 1]
  );
}

export function getPriceAmount(
  countryCode: string,
  tier: TierId,
  cycle: BillingCycle
): { amount: number; currency: string } {
  const row = getPricingForCountry(countryCode);
  if (tier === "FREE") return { amount: 0, currency: row.currency };
  if (tier === "STANDARD") {
    return {
      amount: cycle === "yearly" ? row.standardYearly : row.standardMonthly,
      currency: row.currency,
    };
  }
  return {
    amount: cycle === "yearly" ? row.plusYearly : row.plusMonthly,
    currency: row.currency,
  };
}

export const TIER_DETAILS: {
  id: TierId;
  nameAr: string;
  tagline: string;
  features: string[];
  highlighted?: boolean;
}[] = [
  {
    id: "FREE",
    nameAr: "مجاني",
    tagline: "للقراءة والاستكشاف الأولي",
    features: [
      "قراءة الأطروحات المفتوحة والملخصات",
      "الوصول إلى النشرة الأسبوعية العامة",
      "المشاركة في النقاشات والتعليقات",
    ],
  },
  {
    id: "STANDARD",
    nameAr: "أساسي",
    tagline: "للقارئ الجاد والمتابع الأسبوعي",
    highlighted: true,
    features: [
      "الوصول الكامل لجميع الأطروحات (4,500+ كلمة)",
      "تحميل الجداول والمراجع بصيغ منظّمة",
      "الأرشيف الكامل للسلاسل التحليلية",
      "إشعارات النشر عبر البريد الإلكتروني",
    ],
  },
  {
    id: "PLUS",
    nameAr: "بلس",
    tagline: "للباحثين وصنّاع القرار",
    features: [
      "كل مزايا الباقة الأساسية",
      "أولوية الوصول إلى المسودات والهياكل البحثية",
      "قوائم مصادر موسّعة وملفات بيانات دورية",
      "جلسات نقاش دورية مغلقة للمشتركين",
    ],
  },
];
