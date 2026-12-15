"use client";

import { Phone } from "lucide-react";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/lib/utils/button-variants";
import { BRAND } from "@/lib/utils/constants";
import type { Location } from "@/lib/data/locations";

export type MobileCtaLocation = Pick<
  Location,
  "id" | "slug" | "status" | "phoneRaw" | "hasWaitlist" | "booking"
>;

// Default CTA label/tracking; its href (the tour link) is filled per page below.
const DEFAULT_CTA = {
  label: "Book a Tour",
  trackingName: "book_tour",
} as const;

const CTA_BY_PATH: Record<
  string,
  { href: string; label: string; trackingName: string }
> = {
  "/las-vegas-day-pass": {
    href: "#book-online",
    label: "Book Day Pass",
    trackingName: "book_online",
  },
  "/las-vegas-airport-coworking": {
    href: "/las-vegas-day-pass#book-online",
    label: "Book Day Pass",
    trackingName: "book_day_pass",
  },
  "/las-vegas-convention-coworking": {
    href: "/las-vegas-day-pass#book-online",
    label: "Book Day Pass",
    trackingName: "book_day_pass",
  },
  "/las-vegas-meeting-rooms": {
    href: "#book-online",
    label: "Check Rooms",
    trackingName: "book_online",
  },
  "/las-vegas-virtual-office": {
    href: BRAND.booking.signupUrl,
    label: "Choose a Plan",
    trackingName: "signup_online",
  },
  "/las-vegas-event-space": {
    href: "/contact?interest=event-space",
    label: "Check Your Date",
    trackingName: "event_space_inquiry",
  },
  "/las-vegas-private-office": {
    href: "/contact?interest=private-office",
    label: "Tour Offices",
    trackingName: "contact_us",
  },
  "/las-vegas-coworking": {
    href: BRAND.booking.signupUrl,
    label: "Join Coworking",
    trackingName: "signup_online",
  },
  "/las-vegas-hot-desk": {
    href: BRAND.booking.signupUrl,
    label: "Choose Hot Desk",
    trackingName: "signup_online",
  },
  "/las-vegas-dedicated-desk": {
    href: BRAND.booking.signupUrl,
    label: "Choose Your Desk",
    trackingName: "signup_online",
  },
};

export function MobileCTA({
  locations,
  defaultPhoneRaw,
  defaultTourUrl,
}: {
  locations: MobileCtaLocation[];
  defaultPhoneRaw?: string;
  /** Tour link used on pages outside any location (primary location's). */
  defaultTourUrl: string;
}) {
  const pathname = usePathname();
  // Which location (if any) this page belongs to: /locations/<slug>[/...] or
  // a city-service path like /<slug>-<service>.
  // Longest slug first so a slug that prefixes another (san / san-antonio) loses.
  const pageLocation = [...locations]
    .sort((x, y) => y.slug.length - x.slug.length)
    .find(
    (l) =>
      pathname === `/locations/${l.slug}` ||
      pathname.startsWith(`/locations/${l.slug}/`) ||
      pathname.startsWith(`/${l.slug}-`),
  );
  const comingSoon = pageLocation?.status === "coming-soon";
  // Coming-soon locations have no phone line and no tour yet.
  const cta = comingSoon
    ? pageLocation.hasWaitlist
      ? {
          href: `/locations/${pageLocation.slug}#waitlist`,
          label: "Join the Waitlist",
          trackingName: `${pageLocation.id}_waitlist`,
        }
      : {
          href: `/contact?location=${pageLocation.id}`,
          label: "Contact Us",
          trackingName: "contact_us",
        }
    : (CTA_BY_PATH[pathname] ?? {
        ...DEFAULT_CTA,
        href: pageLocation?.booking?.tourUrl ?? defaultTourUrl,
      });
  // Pages outside any city (home, blog, ...) use the default (Las Vegas) number.
  const phoneRaw = pageLocation ? pageLocation.phoneRaw : defaultPhoneRaw;
  const showCall = !comingSoon && Boolean(phoneRaw?.startsWith("+"));

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 border-t border-[#E6E4DF] bg-[#FAFAF7]/95 backdrop-blur p-3 md:hidden">
      <div className="flex items-center gap-2">
        {showCall && (
          <a
            href={`tel:${phoneRaw}`}
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "flex-1 rounded-xl h-11 text-sm"
            )}
          >
            <Phone className="h-4 w-4 mr-1.5" />
            Call Now
          </a>
        )}
        <a
          href={cta.href}
          data-cta={cta.trackingName}
          data-cta-location="mobile_sticky"
          className={cn(
            buttonVariants({ size: "lg" }),
            "flex-1 rounded-xl bg-[#1A1A1A] h-11 text-sm hover:bg-[#333]"
          )}
        >
          {cta.label}
        </a>
      </div>
    </div>
  );
}
