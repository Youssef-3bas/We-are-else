import type { Viewport } from "next";
import "./style.css";
import { Effects } from "./motion";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f4f4f2" },
    { media: "(prefers-color-scheme: dark)", color: "#0f0e13" },
  ],
};
export const metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "We Are Else — Creative Technology Agency for SaaS",
    template: "%s | We Are Else",
  },
  description:
    "A remote creative technology agency designing, building and protecting SaaS products, web apps and custom software.",
  openGraph: {
    title: "We Are Else",
    description:
      "Creative technology for SaaS. Product design, engineering and digital protection.",
    type: "website",
  },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <a className="skip-link" href="#main">
          Skip to main content
        </a>
        <Effects />
        {children}
      </body>
    </html>
  );
}
