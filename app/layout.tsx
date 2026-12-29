import type { ReactNode } from "react";
import type { Metadata, Viewport } from "next";
import { Noto_Sans_KR, Noto_Serif_KR } from "next/font/google";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { SITE_DESCRIPTION, SITE_TITLE } from "@/lib/constants";
import "./globals.css";

const notoSansKr = Noto_Sans_KR({
  weight: ["400", "700"],
  subsets: ["latin"],
  display: "swap",
  variable: "--font-noto",
  adjustFontFallback: true,
});

const notoSerifKr = Noto_Serif_KR({
  weight: "700",
  subsets: ["latin"],
  display: "swap",
  variable: "--font-serif",
  adjustFontFallback: true,
});

export const metadata: Metadata = {
  metadataBase: new URL("https://archive.ondareum.kr"),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  applicationName: "온다름 아카이브",
  authors: [{ name: "온곁그룹" }],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: "https://archive.ondareum.kr",
    locale: "ko_KR",
    type: "website",
    siteName: "온다름 아카이브",
    images: [
      {
        url: "https://archive.ondareum.kr/og.png",
        width: 1200,
        height: 630,
        alt: "온다름 아카이브 ONDAREUM ARCHIVE",
        type: "image/png",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: ["https://archive.ondareum.kr/og.png"],
  },
  robots: { index: true, follow: true },
  formatDetection: { telephone: false, email: false, address: false },
  verification: {
    google: "oKuMC0ETScCfiLSnXa-6yXqc46ZQnAdhg-kEw9Og60U",
    other: {
      "naver-site-verification": "659d23d89c253e343df6df334734b9f51d28cbde",
    },
  },
};

export const viewport: Viewport = {
  themeColor: "#14532D",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ko" className={`${notoSansKr.variable} ${notoSerifKr.variable} h-full`}>
      <body className="min-h-full antialiased">
        <a className="skip-link" href="#main">
          본문으로 건너뛰기
        </a>
        <SiteHeader />
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
