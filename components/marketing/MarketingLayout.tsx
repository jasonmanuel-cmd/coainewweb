import type { ReactNode } from "react";

type MarketingLayoutProps = {
  activeHref?: string;
  /** Extra class on <main>. Defaults to the COAI 2.0 light theme so every legacy page matches the site. */
  variant?: string;
  children: ReactNode;
};

/** Shared chrome is supplied once by AppChrome in the root layout. */
export function MarketingLayout({ children, variant = "cl-light" }: MarketingLayoutProps) {
  return <main id="main-content" className={`m-page ${variant}`}>{children}</main>;
}
