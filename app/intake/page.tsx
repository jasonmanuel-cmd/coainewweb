import { isBuildInterest } from "@/lib/pricing";
import type { Metadata } from "next";
import Link from "next/link";
import { IntakeWizard } from "@/components/intake/IntakeWizard";
import { JsonLd } from "@/components/JsonLd";
import { MarketingLayout } from "@/components/marketing/MarketingLayout";
import { pageMetadata } from "@/lib/metadata";
import { breadcrumbJsonLd } from "@/lib/schema";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Run My Diagnostic",
  description:
    "Request the $200 digital diagnostic or discuss a scoped COAI implementation. Pricing and timing are confirmed before work begins.",
  path: "/intake"
});


export default async function IntakePage({
  searchParams
}: {
  searchParams: Promise<{ pkg?: string | string[] }>;
}) {
  const sp = await searchParams;
  const raw = sp.pkg;
  const pkg = Array.isArray(raw) ? raw[0] : raw;
  const packageInterest = isBuildInterest(pkg) ? pkg : undefined;

  const crumbs = breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Growth diagnostic", path: "/intake" }
  ]);

  const webPage = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "Run My Diagnostic",
    url: `${SITE_URL}/intake`
  };

  return (
    <MarketingLayout activeHref="/intake" variant="cl-light">
      <JsonLd data={webPage} />
      <JsonLd data={crumbs} />
      <IntakeWizard packageInterest={packageInterest} />
      <div className="m-cta-row m-cta-row--centered">
        <Link href="/#solutions" className="m-btn-ghost">
          Services
        </Link>
        <Link href="/#solutions" className="m-btn-ghost">
          Pricing
        </Link>
        <Link href="/#contact" className="m-btn-ghost">
          Contact
        </Link>
      </div>
    </MarketingLayout>
  );
}
