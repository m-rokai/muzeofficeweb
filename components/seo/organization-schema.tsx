import { BRAND } from "@/lib/utils/constants";
import { getPrimaryLocation, hasRealPhone } from "@/lib/data/locations";
import { JsonLd } from "@/components/seo/json-ld";

// Site-wide Organization entity. Mirrors the Las Vegas LocalBusiness record so
// the address, phone and third-party profiles are identical everywhere an AI
// assistant or search engine looks (entity consistency).
export function OrganizationSchema() {
  const hq = getPrimaryLocation();
  const profiles = hq.externalProfiles ?? {};
  const sameAs = [
    BRAND.social.twitter,
    BRAND.social.facebook,
    BRAND.social.instagram,
    BRAND.social.linkedin,
    BRAND.social.tiktok,
    profiles.yelp,
    profiles.gbp,
    ...(profiles.directories ?? []),
  ].filter((url): url is string => Boolean(url));

  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${BRAND.url}/#organization`,
    name: BRAND.name,
    alternateName: ["Muze", "Muze Coworking", "Muze Office Las Vegas"],
    legalName: BRAND.legalName,
    url: BRAND.url,
    logo: `${BRAND.url}/images/logo.png`,
    email: BRAND.email,
    telephone: hasRealPhone(hq) ? hq.phoneRaw : undefined,
    description: BRAND.tagline,
    address: {
      "@type": "PostalAddress",
      streetAddress: hq.address.street,
      addressLocality: hq.address.city,
      addressRegion: hq.address.state,
      postalCode: hq.address.zip,
      addressCountry: "US",
    },
    location: { "@id": `${BRAND.url}/locations/${hq.slug}#localbusiness` },
    areaServed: [
      { "@type": "City", name: "Las Vegas", containedInPlace: { "@type": "State", name: "Nevada" } },
    ],
    sameAs,
    contactPoint: {
      "@type": "ContactPoint",
      telephone: hasRealPhone(hq) ? hq.phoneRaw : undefined,
      contactType: "customer service",
      areaServed: ["US"],
      availableLanguage: ["English"],
    },
  };

  // Emitted once sitewide (this component is mounted only in app/layout.tsx).
  // authors/[slug] references this @id from its ProfilePage rather than
  // redefining the WebSite.
  const website: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${BRAND.url}/#website`,
    name: BRAND.name,
    url: BRAND.url,
    publisher: { "@id": `${BRAND.url}/#organization` },
    inLanguage: "en-US",
  };

  return (
    <>
      <JsonLd data={data} />
      <JsonLd data={website} />
    </>
  );
}
