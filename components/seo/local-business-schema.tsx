import { getLocation } from "@/lib/data/locations";
import { services } from "@/lib/data/services";
import { BRAND } from "@/lib/utils/constants";
import { JsonLd } from "@/components/seo/json-ld";

interface LocalBusinessSchemaProps {
  locationId: string;
}

// Derived from lib/data/services.ts so the range never drifts from real prices:
// lowest listed price (any unit) to highest monthly price.
function derivePriceRange(serviceIds: string[]): string | undefined {
  const tiers = services
    .filter((s) => serviceIds.includes(s.id))
    .flatMap((s) => s.tiers)
    .filter((t) => t.price !== null);
  if (!tiers.length) return undefined;
  const low = Math.min(...tiers.map((t) => t.price as number));
  const monthly = tiers.filter((t) => t.priceUnit === "month").map((t) => t.price as number);
  if (!monthly.length) return undefined;
  return `$${low}\u2013$${Math.max(...monthly)}`;
}

export function LocalBusinessSchema({
  locationId,
}: LocalBusinessSchemaProps) {
  const location = getLocation(locationId);
  if (!location) return null;

  const { address, geo, hours } = location;

  const openingHours: string[] = [];
  if (hours.is24Hours) {
    openingHours.push("Mo-Su 00:00-23:59");
  } else if (hours.weekdays) {
    openingHours.push(`Mo-Fr ${hours.weekdays.open}-${hours.weekdays.close}`);
  }

  // Build a location-rich description using the nearest landmark and a local cue
  const primaryLandmark = location.nearbyLandmarks[0];
  const landmarkPhrase = primaryLandmark
    ? ` ${primaryLandmark.distance} from ${primaryLandmark.name}.`
    : "";
  const localCue = location.localCues[0] ? ` ${location.localCues[0]}.` : "";

  const locationUrl = `${BRAND.url}/locations/${location.slug}`;
  const externalProfiles = location.externalProfiles ?? {};
  const sameAs = [
    BRAND.social.twitter,
    BRAND.social.facebook,
    BRAND.social.instagram,
    BRAND.social.linkedin,
    BRAND.social.tiktok,
    externalProfiles.yelp,
    externalProfiles.bbb,
    externalProfiles.gbp,
    ...(externalProfiles.directories ?? []),
  ].filter((url): url is string => Boolean(url));

  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": `${locationUrl}#localbusiness`,
    name: location.nickname,
    description: `Flexible coworking, virtual offices, private offices, meeting rooms, and event space in ${address.city}, ${address.state}.${landmarkPhrase}${localCue} Free parking, high-speed WiFi, on-site cafe, and month-to-month memberships with no long-term leases.`,
    image: `${BRAND.url}${location.heroImage ?? `/images/spaces/${location.slug}.jpg`}`,
    url: locationUrl,
    telephone: location.phoneRaw !== "TBD" ? location.phoneRaw : undefined,
    email: location.email,
    parentOrganization: {
      "@type": "Organization",
      "@id": `${BRAND.url}/#organization`,
      name: BRAND.name,
    },
    address: {
      "@type": "PostalAddress",
      streetAddress: address.street !== "TBD" ? address.street : undefined,
      addressLocality: address.city,
      addressRegion: address.state,
      postalCode: address.zip !== "TBD" ? address.zip : undefined,
      addressCountry: address.country,
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: geo.lat,
      longitude: geo.lng,
    },
    areaServed: location.areaServed.map((area) => ({
      "@type": /county/i.test(area) ? "AdministrativeArea" : "City",
      name: area,
    })),
    openingHours: openingHours.length > 0 ? openingHours : undefined,
    openingHoursSpecification: openingHours.length > 0
      ? {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: hours.is24Hours
            ? [
                "Monday",
                "Tuesday",
                "Wednesday",
                "Thursday",
                "Friday",
                "Saturday",
                "Sunday",
              ]
            : [
                "Monday",
                "Tuesday",
                "Wednesday",
                "Thursday",
                "Friday",
              ],
          opens: hours.is24Hours ? "00:00" : hours.weekdays?.open,
          closes: hours.is24Hours ? "23:59" : hours.weekdays?.close,
        }
      : undefined,
    priceRange: derivePriceRange(location.services),
    // NO aggregateRating here, by design. This LocalBusiness is describing
    // itself, so a self-hosted rating is "self-serving"
    // and ineligible for review-snippet stars under Google policy — it only
    // produces GSC "invalid object type for field" errors, never stars. The
    // real Google rating (4.8★ / 21 reviews as of 2026-10-20) lives on the Google Business Profile and surfaces in
    // Maps / the local pack. location.rating & location.reviewCount still feed
    // the visible <GoogleReviewsBadge> UI — never route them back into JSON-LD.
    sameAs,
    amenityFeature: [
      { "@type": "LocationFeatureSpecification", name: "High-Speed WiFi", value: true },
      { "@type": "LocationFeatureSpecification", name: "Free Parking", value: true },
      { "@type": "LocationFeatureSpecification", name: "Unlimited Coffee & Tea", value: true },
      { "@type": "LocationFeatureSpecification", name: "On-Site Cafe", value: true },
      { "@type": "LocationFeatureSpecification", name: "Phone Booths", value: true },
      { "@type": "LocationFeatureSpecification", name: "Printing & Scanning", value: true },
      { "@type": "LocationFeatureSpecification", name: "Mobile Access", value: true },
      { "@type": "LocationFeatureSpecification", name: "Conference Rooms", value: true },
    ],
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Workspace Plans",
      itemListElement: [
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "Day Pass",
            description:
              "Same-day coworking access that lasts 8 hours from check-in, with gigabit fiber WiFi, Herman Miller desks and chairs, coffee, bottled water, and free parking.",
          },
        },
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "Dedicated Desk",
            description: "Your own reserved desk with 24/7 access, personal storage, and meeting room credits.",
          },
        },
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "Private Office",
            description: "Enclosed, lockable office for 1-10 people, fully furnished.",
          },
        },
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "Virtual Office",
            description: "Professional business address with mail handling and meeting room access.",
          },
        },
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "Meeting Rooms",
            description: "Professional meeting spaces by the hour with AV equipment.",
          },
        },
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "Event Space",
            description: "Host corporate events, workshops, and gatherings with full AV and catering.",
          },
        },
      ],
    },
  };

  return <JsonLd data={data} />;
}
