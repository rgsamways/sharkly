import type { Metadata } from "next";
import localFont from "next/font/local";
import { ReadingGauge } from "@/components/reading-gauge";
import { site } from "@/content/site";
import { indexingAllowed } from "@/lib/indexing";
import "./globals.css";

// Both fonts are served from the site itself (public/fonts, SIL Open Font License), so no page
// asks another website for a font. "swap" shows the text in a system font until they arrive.
const spaceGrotesk = localFont({
  src: "../public/fonts/space-grotesk.woff2",
  variable: "--font-space-grotesk",
  weight: "300 700",
  display: "swap",
});
const geistMono = localFont({
  src: "../public/fonts/geist-mono.woff2",
  variable: "--font-geist-mono",
  weight: "100 900",
  display: "swap",
});

// The site's public address, so share-image paths become full web addresses. It is already set
// everywhere the site runs (it is also what sign-in uses).
const siteUrl = process.env.BETTER_AUTH_URL ?? "http://localhost:3500";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: site.name, template: `%s — ${site.name}` },
  description: site.tagline,
  openGraph: { siteName: site.name, type: "website", title: site.name, description: site.tagline },
  twitter: { card: "summary_large_image", title: site.name, description: site.tagline },
  // Kept out of search results until ALLOW_INDEXING=true.
  robots: indexingAllowed() ? undefined : { index: false, follow: false },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      data-theme="dark"
      className={`${spaceGrotesk.variable} ${geistMono.variable}`}
    >
      <body className="flex min-h-screen flex-col">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:bg-glow focus:px-4 focus:py-3 focus:font-semibold focus:text-on-glow"
        >
          Skip to content
        </a>
        <ReadingGauge />
        {children}
      </body>
    </html>
  );
}
