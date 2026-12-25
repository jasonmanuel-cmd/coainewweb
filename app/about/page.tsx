import type { Metadata } from "next";
import { FOUNDER_TRADE_YEARS } from "@/lib/site";
import { AboutMarketingContent } from "@/components/about/AboutMarketingContent";
import { MarketingLayout } from "@/components/marketing/MarketingLayout";

export const metadata: Metadata = {
  title: "About Jason Manuel, Founder",
  description:
    `Meet Jason Manuel: ${FOUNDER_TRADE_YEARS} years in construction and the trades, now teaching Bakersfield contractors practical AI setup at Chaotically Organized AI.`,
  alternates: { canonical: "/about" }
};

export default function AboutPage() {
  return (
    <MarketingLayout activeHref="/about" variant="cl-light coai-about">
      <AboutMarketingContent />
    </MarketingLayout>
  );
}
