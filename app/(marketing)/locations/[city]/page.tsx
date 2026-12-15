import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  ExternalLink,
  Navigation,
  Landmark,
  CheckCircle,
} from "lucide-react";
import { buttonVariants } from "@/lib/utils/button-variants";
import { cn } from "@/lib/utils";
import { Section } from "@/components/layout/section";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { CTASection } from "@/components/marketing/cta-section";
import { FAQSection } from "@/components/marketing/faq-section";
import { Badge } from "@/components/ui/badge";
import {
  getLocationBooking,
  getPrimaryLocation,
  locations,
  type Location,
} from "@/lib/data/locations";
import { assertActiveLocationsReady } from "@/lib/data/location-readiness";
import { cityServiceData } from "@/lib/data/city-services";
import { services as allServices } from "@/lib/data/services";
import { getFAQsForPage } from "@/lib/data/faqs";
import { LocalBusinessSchema } from "@/components/seo/local-business-schema";
import { LocationMap } from "@/components/marketing/location-map";
import { GoogleReviewsBadge } from "@/components/marketing/google-reviews-badge";
import { HoustonWaitlistForm } from "@/components/forms/houston-waitlist-form";
import { FadeIn } from "@/components/marketing/animate";
import { Star } from "lucide-react";
import { BRAND, OG_DEFAULTS } from "@/lib/utils/constants";
import { FREE_WORKDAY_TERMS_SHORT } from "@/lib/data/free-workday";

const coreServiceIds = [
  "virtual-office",
  "coworking",
  "private-office",
  "meeting-rooms",
  "conference-rooms",
  "event-space",
];

const lasVegasPhotos = [
  {
    src: "coworking-floor.webp",
    alt: "Open coworking floor in the Las Vegas location, with shared tables, lounge seating, and private work booths",
    label: "Coworking floor",
  },
  {
    src: "coworking-workstations.webp",
    alt: "Shared coworking desks and ergonomic chairs at Muze Office Las Vegas",
    label: "Shared workstations",
  },
  {
    src: "classroom-training-room.webp",
    alt: "Las Vegas classroom set up with movable tables and yellow chairs for training and workshops",
    label: "Classroom and training room",
  },
  {
    src: "coworking-lounge.webp",
    alt: "Coworking lounge with communal tables, private booths, and cafe seating in Las Vegas",
    label: "Coworking lounge",
  },
  {
    src: "phone-booth.webp",
    alt: "Enclosed phone booth with soft seating and a small table at the Las Vegas workspace",
    label: "Private booth",
  },
  {
    src: "small-meeting-office.webp",
    alt: "Small furnished meeting office with a desk, guest chairs, a loveseat, and wood slat accent wall",
    label: "Small meeting office",
  },
  {
    src: "private-office-desk.webp",
    alt: "Furnished private office with a desk, guest chairs, and wood slat accent wall in Las Vegas",
    label: "Furnished private office",
  },
  {
    src: "private-office-wide.webp",
    alt: "Wide view of a furnished Las Vegas private office with guest seating and a desk",
    label: "Private office",
  },
];

export function generateStaticParams() {
  // Fails the build if an active location is missing launch-critical data.
  assertActiveLocationsReady();
  return locations.map((loc) => ({ city: loc.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ city: string }>;
}): Promise<Metadata> {
  const { city } = await params;
  const location = locations.find((l) => l.slug === city);
  if (!location) {
    return { title: "Location Not Found | Muze Office" };
  }

  const shortAddress =
    location.address.street !== "TBD"
      ? location.address.street
      : `${location.address.city}, ${location.address.state}`;

  const isComingSoon = location.status !== "active";
  const isHoustonLaunchPage =
    location.slug === "houston" && location.address.street !== "TBD";
  const phoneCta =
    location.phone !== "TBD" ? `Call ${location.phone}.` : "Coming soon.";

  if (isHoustonLaunchPage) {
    return {
      title: "Houston Galleria Offices & Coworking — Opening Soon",
      description:
        "Join the Houston Galleria waitlist or ask about pre-leasing at 1800 Augusta Dr. Private offices, coworking and virtual offices planned. Opening details to come.",
      alternates: { canonical: `/locations/${city}`, types: { "text/markdown": `/locations/${city}.md` } },
      openGraph: {
        ...OG_DEFAULTS,
        type: "website",
        url: `/locations/${city}`,
        title: "Houston Galleria Offices & Coworking — Opening Soon",
        description:
          "Join the Houston Galleria waitlist or send a pre-lease inquiry for planned private offices, coworking, virtual offices and meeting space.",
      },
    };
  }

  return {
    title:
      location.slug === "las-vegas"
        ? { absolute: "Muze Office Las Vegas — 24/7 Coworking, Hours & Directions" }
        : `Muze Office ${location.name} — Hours & Directions`,
    description: `Visit Muze Office ${location.name} at ${shortAddress}. Hours, parking, directions, and amenities. Month-to-month memberships available. ${phoneCta}`,
    alternates: { canonical: `/locations/${city}`, types: { "text/markdown": `/locations/${city}.md` } },
    openGraph: { ...OG_DEFAULTS, type: "website", url: `/locations/${city}` },
    // Generic future locations stay out of search until their address and
    // launch information are confirmed. Houston is handled above as the one
    // substantive, transparent pre-opening hub.
    robots: isComingSoon ? { index: false, follow: true } : undefined,
  };
}

function getLocationServices(location: Location) {
  return location.services
    .filter((sid) => coreServiceIds.includes(sid))
    .map((sid) => allServices.find((s) => s.id === sid))
    .filter(Boolean);
}

export default async function LocationDetailPage({
  params,
}: {
  params: Promise<{ city: string }>;
}) {
  const { city } = await params;
  const location = locations.find((l) => l.slug === city);

  if (!location) {
    notFound();
  }

  const locationServices = getLocationServices(location);
  const isActive = location.status === "active";
  const lasVegasServicePages =
    location.slug === "las-vegas" && isActive
      ? location.services.flatMap((serviceId) => {
          const page = cityServiceData[`${location.slug}-${serviceId}`];
          return page ? [page] : [];
        })
      : [];
  // Houston-specific copy (title, H1, pre-leasing text, Houston form) stays keyed
  // to Houston; whether the page has a #waitlist section comes from data.
  const isHoustonLaunchPage = location.slug === "houston" && !isActive;
  const hasWaitlistSection = Boolean(location.hasWaitlist) && !isActive;
  const heroImage = location.heroImage ?? getPrimaryLocation().heroImage ?? "";
  const booking = getLocationBooking(location);
  const faqs = getFAQsForPage(`locations/${location.slug}`);

  return (
    <>
      {isActive && <LocalBusinessSchema locationId={location.id} />}
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Locations", href: "/locations" },
          { label: location.name, href: `/locations/${location.slug}` },
        ]}
      />
      {/* Hero */}
      <section className="relative flex min-h-[50vh] items-end bg-[#1A1A1A] px-6 pb-16 pt-32">
        <Image
          src={heroImage}
          alt={
            location.slug === "las-vegas"
              ? `Muze Office ${location.name} at ${location.address.street}, ${location.address.city}, ${location.address.state} — coworking and private office building near Harry Reid International Airport`
              : `Muze Office ${location.name} — upcoming coworking location near the Galleria and Uptown district`
          }
          fill
          sizes="100vw"
          className="object-cover"
          fetchPriority="high"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/65 to-black/30" />
        <div className="relative z-10 mx-auto w-full max-w-[1200px]">
          <div className="max-w-[640px]">
            <div className="flex items-center gap-3">
              <h1 className="font-[family-name:var(--font-plus-jakarta)] text-4xl font-semibold text-white [text-shadow:0_2px_12px_rgba(0,0,0,0.6)] md:text-5xl">
                {isHoustonLaunchPage
                  ? "Houston Galleria Offices & Coworking, Opening Soon"
                  : `Muze Office ${location.name}`}
              </h1>
              {!isActive && (
                <Badge variant="secondary" className="text-xs">
                  Coming Soon
                </Badge>
              )}
            </div>
            <p className="mt-4 max-w-[560px] text-base leading-relaxed text-white/90 [text-shadow:0_1px_8px_rgba(0,0,0,0.6)] md:text-lg">
              {isActive
                ? `Open 24/7 at ${location.address.street}, ${location.address.city}, ${location.address.state} ${location.address.zip}. Tour the space and work here free for a day. ${FREE_WORKDAY_TERMS_SHORT} Same-day Day Passes and month-to-month memberships with free parking.`
                : `An independently operated Muze Office franchise location is planned at ${location.address.street} in Houston's Galleria / Tanglewood area. Join the waitlist for verified opening updates, or ask about pre-leasing an office for your team. No Houston memberships or address services are active yet.`}
            </p>
            {hasWaitlistSection && (
              <a
                href="#waitlist"
                data-cta="houston_waitlist"
                data-cta-location="houston_hero"
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "mt-6 w-fit rounded-lg bg-[#EAA820] text-[#1A1A1A] hover:bg-[#C17A28]",
                )}
              >
                Join the waitlist / ask about pre-leasing
              </a>
            )}
          </div>
        </div>
      </section>

      {hasWaitlistSection && (
        <Section variant="gray">
          <div
            id="waitlist"
            className="grid scroll-mt-24 gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-start"
          >
            <FadeIn>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#8A6000]">
                  Houston Galleria waitlist
                </p>
                <h2 className="mt-3 font-[family-name:var(--font-plus-jakarta)] text-3xl font-semibold text-[#1A1A1A]">
                  Join the waitlist or discuss pre-leasing
                </h2>
                <p className="mt-4 max-w-[560px] leading-relaxed text-[#74726D]">
                  Join the opening list for updates about planned coworking,
                  private offices, virtual office services, and meeting space
                  near the Galleria. Planning an office for your team? Select
                  pre-leasing in the form so we can follow up on your space needs
                  and timing. Availability, pricing, and lease terms will be
                  confirmed separately.
                </p>
                <ul className="mt-6 flex flex-col gap-3 text-sm text-[#74726D]">
                  <li className="flex gap-2">
                    <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#EAA820]" />
                    Opening updates tied to the 1800 Augusta Dr location
                  </li>
                  <li className="flex gap-2">
                    <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#EAA820]" />
                    No payment or membership commitment
                  </li>
                  <li className="flex gap-2">
                    <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#EAA820]" />
                    Direct follow-up from the Muze Office team
                  </li>
                </ul>
              </div>
            </FadeIn>
            <FadeIn delay={0.12}>
              <div className="rounded-2xl border border-[#E6E4DF] bg-white p-6 shadow-sm md:p-8">
                <HoustonWaitlistForm />
              </div>
            </FadeIn>
          </div>
        </Section>
      )}

      {location.slug === "las-vegas" && (
        <Section variant="gray">
          <div className="mb-8 max-w-[680px]">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#8A6000]">
              Inside Muze Office
            </p>
            <h2 className="mt-3 font-[family-name:var(--font-plus-jakarta)] text-3xl font-semibold text-[#1A1A1A]">
              Explore our Las Vegas workspace
            </h2>
            <p className="mt-3 text-[#74726D]">
              Recent photos of the coworking floor, private offices, booths,
              and classroom at 6860 Bermuda Rd, Suite 200.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {lasVegasPhotos.map((photo) => (
              <figure key={photo.src} className="overflow-hidden rounded-xl bg-white shadow-sm">
                <div className="relative aspect-[4/3]">
                  <Image
                    src={`/images/locations/las-vegas/${photo.src}`}
                    alt={photo.alt}
                    fill
                    sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                    className="object-cover"
                  />
                </div>
                <figcaption className="px-4 py-3 text-sm font-medium text-[#1A1A1A]">
                  {photo.label}
                </figcaption>
              </figure>
            ))}
          </div>
        </Section>
      )}

      {/* NAP + Details */}
      <Section>
        <div className="grid gap-12 lg:grid-cols-3">
          {/* Contact Info */}
          <FadeIn>
          <div className="flex flex-col gap-6">
            <h2 className="font-[family-name:var(--font-plus-jakarta)] text-2xl font-semibold">
              {isActive ? "Contact & Hours" : "Opening location"}
            </h2>
            <ul className="flex flex-col gap-4">
              {location.address.street !== "TBD" && (
                <li className="flex items-start gap-3 text-sm text-[#74726D]">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#EAA820]" />
                  <span>
                    {location.address.street}
                    <br />
                    {location.address.city}, {location.address.state}{" "}
                    {location.address.zip}
                  </span>
                </li>
              )}
              <li className="flex items-center gap-3 text-sm">
                <Mail className="h-4 w-4 shrink-0 text-[#EAA820]" />
                <a
                  href={`mailto:${location.email}`}
                  className="text-[#74726D] hover:text-[#1A1A1A]"
                >
                  {location.email}
                </a>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-[#EAA820]">
                  Preferred
                </span>
              </li>
              {location.phone !== "TBD" && (
                <li className="flex items-center gap-3 text-sm">
                  <Phone className="h-4 w-4 shrink-0 text-[#EAA820]" />
                  <a
                    href={`tel:${location.phoneRaw}`}
                    className="text-[#74726D] hover:text-[#1A1A1A]"
                  >
                    {location.phone}
                  </a>
                </li>
              )}
              <li className="flex items-start gap-3 text-sm text-[#74726D]">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#EAA820]" />
                {isActive ? (
                  <span>
                    Workspace access: 24/7
                    <br />
                    Phone: Mon&ndash;Fri, 10 am &ndash; 5 pm
                    <br />
                    Front desk: Mon&ndash;Fri, 10 am &ndash; 7 pm
                  </span>
                ) : (
                  <span>
                    Hours and opening date: to be announced
                  </span>
                )}
              </li>
            </ul>

            {isActive && (
              <a
                href={booking.tourUrl}
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "w-fit rounded-lg bg-[#1A1A1A]"
                )}
              >
                Book a Tour
              </a>
            )}
          </div>
          </FadeIn>

          {/* Services */}
          <FadeIn delay={0.15}>
          <div className="flex flex-col gap-6">
            <h2 className="font-[family-name:var(--font-plus-jakarta)] text-2xl font-semibold">
              {isActive ? "Available Services" : "Planned workspace options"}
            </h2>
            <ul className="flex flex-col gap-3">
              {lasVegasServicePages.length > 0
                ? lasVegasServicePages.map((page) => {
                    const service = allServices.find((item) => item.id === page.serviceId);
                    const firstTier = service?.tiers[0];
                    return (
                      <li key={page.slug}>
                        <Link
                          href={`/${page.slug}`}
                          className="group flex items-center gap-3 text-sm text-[#74726D] transition-colors hover:text-[#1A1A1A]"
                        >
                          <CheckCircle className="h-4 w-4 text-[#EAA820]" />
                          <span>{page.h1}</span>
                          {firstTier?.price && (
                            <span className="ml-auto text-xs text-[#EAA820]">
                              From ${firstTier.price}/{firstTier.priceUnit}
                            </span>
                          )}
                        </Link>
                      </li>
                    );
                  })
                : locationServices.map((service) => (
                    <li key={service!.id}>
                      <Link
                        href={
                          isActive
                            ? `/${location.slug}-${service!.id}`
                            : hasWaitlistSection
                              ? "#waitlist"
                              : "/contact"
                        }
                        className="group flex items-center gap-3 text-sm text-[#74726D] transition-colors hover:text-[#1A1A1A]"
                      >
                        <CheckCircle className="h-4 w-4 text-[#EAA820]" />
                        <span>{service!.name}</span>
                        {isActive && service!.tiers[0]?.price && (
                          <span className="ml-auto text-xs text-[#EAA820]">
                            From ${service!.tiers[0].price}/{service!.tiers[0].priceUnit}
                          </span>
                        )}
                      </Link>
                    </li>
                  ))}
            </ul>
          </div>
          </FadeIn>

          {/* Neighborhood */}
          <FadeIn delay={0.3}>
          <div className="flex flex-col gap-6">
            <h2 className="font-[family-name:var(--font-plus-jakarta)] text-2xl font-semibold">
              Neighborhood
            </h2>

            {/* Local Cues */}
            <ul className="flex flex-col gap-2">
              {location.localCues.map((cue) => (
                <li
                  key={cue}
                  className="flex items-start gap-2 text-sm text-[#74726D]"
                >
                  <Navigation className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#EAA820]" />
                  {cue}
                </li>
              ))}
            </ul>

            {/* Nearby Landmarks */}
            <div>
              <h3 className="text-sm font-semibold text-[#1A1A1A]">
                Nearby Landmarks
              </h3>
              <ul className="mt-2 flex flex-col gap-2">
                {location.nearbyLandmarks.map((lm) => (
                  <li
                    key={lm.name}
                    className="flex items-center justify-between text-sm text-[#74726D]"
                  >
                    <span className="flex items-center gap-2">
                      <Landmark className="h-3.5 w-3.5 text-[#EAA820]" />
                      {lm.name}
                    </span>
                    <span className="text-xs">{lm.distance}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Tax Advantage */}
            <div className="rounded-lg bg-[#F2F1ED] p-4">
              <p className="text-xs font-medium text-[#EAA820]">Tax Advantage</p>
              <p className="mt-1 text-sm text-[#74726D]">
                {location.taxAdvantage}
              </p>
            </div>
          </div>
          </FadeIn>
        </div>
      </Section>

      {/* On-site Amenities (LV only) */}
      {isActive && location.slug === "las-vegas" && (
        <Section variant="gray">
          <FadeIn>
            <div className="mx-auto flex max-w-[800px] flex-col gap-6">
              <div>
                <h2 className="font-[family-name:var(--font-plus-jakarta)] text-2xl font-semibold">
                  On-site Amenities
                </h2>
                <p className="mt-2 text-sm text-[#74726D]">
                  Partner businesses operating inside the building. Members and
                  guests can book directly.
                </p>
              </div>
              <a
                href="https://beauty-booking-three.vercel.app"
                target="_blank"
                rel="noopener"
                className="group flex flex-col gap-2 rounded-xl border border-[#E6E4DF] bg-white p-6 transition-colors hover:border-[#EAA820]"
              >
                <h3 className="font-[family-name:var(--font-plus-jakarta)] text-lg font-semibold text-[#1A1A1A]">
                  Ashley Lacy Esthetics
                </h3>
                <p className="text-sm text-[#74726D]">
                  On-site esthetician booth &mdash; facials, waxing, lash, and
                  body treatments. Open 7 days a week. Book online with a
                  deposit.
                </p>
                <span className="text-sm font-medium text-[#EAA820] group-hover:underline">
                  Book a facial &rarr;
                </span>
              </a>
            </div>
          </FadeIn>
        </Section>
      )}

      {isHoustonLaunchPage && (
        <Section variant="gray">
          <FadeIn>
            <div className="mb-8 max-w-[720px]">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#8A6000]">
                Houston planning guides
              </p>
              <h2 className="mt-3 font-[family-name:var(--font-plus-jakarta)] text-3xl font-semibold text-[#1A1A1A]">
                Research the address before you choose a provider
              </h2>
              <p className="mt-3 leading-relaxed text-[#74726D]">
                These guides explain provider comparisons, USPS mail-receiving
                requirements, and the difference between a virtual office and
                a PO Box. Muze Office Houston remains pre-opening.
              </p>
            </div>
          </FadeIn>
          <div className="grid gap-5 md:grid-cols-3">
            {[
              {
                href: "/blog/best-virtual-office-providers-in-houston",
                title: "How to compare Houston virtual office providers",
                description: "A checklist for staffing, mail handling, contracts, and address rules.",
              },
              {
                href: "/blog/how-to-set-up-a-virtual-office-in-houston",
                title: "Houston virtual office setup guide",
                description: "Understand PS Form 1583, identity documents, and provider onboarding.",
              },
              {
                href: "/blog/virtual-office-vs-po-box-in-texas",
                title: "Texas virtual office vs. PO Box",
                description: "Compare mail, packages, registered-agent rules, and practical use cases.",
              },
            ].map((guide) => (
              <Link
                key={guide.href}
                href={guide.href}
                className="rounded-xl border border-[#E6E4DF] bg-white p-6 transition-colors hover:border-[#EAA820]"
              >
                <h3 className="font-[family-name:var(--font-plus-jakarta)] text-lg font-semibold text-[#1A1A1A]">
                  {guide.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#74726D]">
                  {guide.description}
                </p>
              </Link>
            ))}
          </div>
        </Section>
      )}

      {/* FAQ */}
      {faqs.length > 0 && (
        <FAQSection
          heading={`Muze Office ${location.name} — FAQ`}
          description={
            isHoustonLaunchPage
              ? "Confirmed answers about the planned Houston address, opening status, parking, services, and early access."
              : `Answers to common questions about Muze Office ${location.name}, including address, hours, parking, and services.`
          }
          faqs={faqs}
        />
      )}

      {/* Map + reviews */}
      {isActive && (
        <Section variant="gray">
          <FadeIn>
            <div className="mx-auto flex max-w-[800px] flex-col items-center gap-6">
              <LocationMap
                address={`${location.address.street}, ${location.address.city}, ${location.address.state} ${location.address.zip}`}
                title={`Map of Muze Office ${location.name}`}
                className="aspect-video w-full bg-white"
              />
              <div className="flex flex-col items-center gap-4 text-center">
                <GoogleReviewsBadge
                  rating={location.rating}
                  reviewCount={location.reviewCount}
                  href={location.externalProfiles?.gbp}
                />
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <a
                    href={`https://www.google.com/maps/place/${encodeURIComponent(`${location.address.street}, ${location.address.city}, ${location.address.state} ${location.address.zip}`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-xs text-[#74726D] hover:text-[#1A1A1A] hover:underline"
                  >
                    Open in Google Maps
                    <ExternalLink className="h-3 w-3" />
                  </a>
                  {location.id === "las-vegas" && (
                    <a
                      href={BRAND.reviewUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-cta="leave_review"
                      data-cta-location="location_page"
                      className={cn(
                        buttonVariants({ variant: "outline", size: "sm" }),
                        "rounded-lg"
                      )}
                    >
                      <Star className="h-4 w-4 text-[#EAA820]" />
                      Leave a Google review
                    </a>
                  )}
                </div>
              </div>
            </div>
          </FadeIn>
        </Section>
      )}

      {/* CTA */}
      <CTASection
        heading={
          isActive
            ? `Visit Muze Office ${location.name}`
            : `${location.name} is coming soon`
        }
        subtitle={
          isActive
            ? `Book a tour, meet the community, and work in our coworking space free for a day before you choose a plan. ${FREE_WORKDAY_TERMS_SHORT}`
            : "Join the waitlist for opening updates, or ask about pre-leasing an office for your team. Availability and terms will be confirmed separately."
        }
        primaryLabel={isActive ? "Book a Tour" : "Join the waitlist / ask about pre-leasing"}
        primaryHref={
          isActive ? booking.tourUrl : hasWaitlistSection ? "#waitlist" : "/contact"
        }
        showPhone={isActive}
        ctaLocation={`location_${location.slug}_bottom`}
      />
    </>
  );
}
