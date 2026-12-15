import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Plus_Jakarta_Sans } from "next/font/google";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { MobileCTA } from "@/components/layout/mobile-cta";
import { FreeWorkdayPopup } from "@/components/marketing/free-workday-popup";
import { OrganizationSchema } from "@/components/seo/organization-schema";
import { EngagementTracker } from "@/components/analytics/engagement-tracker";
import { Analytics } from "@vercel/analytics/next";
import Script from "next/script";
import {
  getLocationBooking,
  getPrimaryLocation,
  hasRealPhone,
  locations,
} from "@/lib/data/locations";
import { mainNav } from "@/lib/data/navigation";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: {
    default:
      "Muze Office — Coworking & Flexible Workspace in Las Vegas",
    template: "%s | Muze Office",
  },
  description:
    "Coworking, virtual offices, private offices, and meeting rooms in Las Vegas. Month-to-month, with a $25 day pass and virtual office plans from $39/mo. Houston coming soon.",
  metadataBase: new URL("https://muzeoffice.com"),
  openGraph: {
    siteName: "Muze Office",
    locale: "en_US",
    type: "website",
    images: [
      {
        url: "/images/og/default.png",
        width: 2048,
        height: 2048,
        alt: "Muze Office coworking and flexible workspace in Las Vegas",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    site: "@muzeoffice",
    creator: "@muzeoffice",
    images: ["/images/og/default.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const primary = getPrimaryLocation();
  const primaryBooking = getLocationBooking(primary);
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${plusJakarta.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col font-sans">
        <OrganizationSchema />
        <SiteHeader
          nav={mainNav}
          phone={hasRealPhone(primary) ? primary.phone : undefined}
          phoneRaw={hasRealPhone(primary) ? primary.phoneRaw : undefined}
          tourUrl={primaryBooking.tourUrl}
          signupUrl={primaryBooking.signupUrl}
        />
        <main className="flex-1 pb-[68px] md:pb-0">{children}</main>
        <SiteFooter />
        <MobileCTA
          locations={locations.map(({ id, slug, status, phoneRaw, hasWaitlist, booking }) => ({
            id,
            slug,
            status,
            phoneRaw,
            hasWaitlist,
            booking,
          }))}
          defaultPhoneRaw={primary.phoneRaw}
          defaultTourUrl={primaryBooking.tourUrl}
        />
        <FreeWorkdayPopup />
        <EngagementTracker />
        <Analytics />
        <Script
          src="https://analytics.ahrefs.com/analytics.js"
          data-key="m104LdR/8lGp8/edHuBYHg"
          strategy="lazyOnload"
        />
      </body>
    </html>
  );
}
