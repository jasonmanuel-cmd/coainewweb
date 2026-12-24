import type { Metadata } from "next";
import { FOUNDER_TRADE_YEARS } from "@/lib/site";
import { AboutMarketingContent } from "@/components/about/AboutMarketingContent";
import { MarketingLayout } from "@/components/marketing/MarketingLayout";

export const metadata: Metadata = {
  title: "About COAI",
  description:
    `Meet Jason Manuel and Chaotically Organized AI: ${FOUNDER_TRADE_YEARS} years in construction and the trades, and practical AI setup and hands-on teaching for contractors in Bakersfield and nationwide.`,
  alternates: { canonical: "/about" }
};

export default function AboutPage() {
  return (
    <MarketingLayout activeHref="/about" variant="cl-light coai-about">
      <AboutMarketingContent />
    </MarketingLayout>
  );
}
