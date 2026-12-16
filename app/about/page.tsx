import type { Metadata } from "next";
import { AboutMarketingContent } from "@/components/about/AboutMarketingContent";
import { MarketingLayout } from "@/components/marketing/MarketingLayout";

export const metadata: Metadata = {
  title: "About COAI",
  description:
    "Meet Jason Manuel and Chaotically Organized AI: 13 years in construction and the trades, and AI-assisted business infrastructure in Bakersfield and nationwide.",
  alternates: { canonical: "/about" }
};

export default function AboutPage() {
  return (
    <MarketingLayout activeHref="/about" variant="cl-light coai-about">
      <AboutMarketingContent />
    </MarketingLayout>
  );
}
