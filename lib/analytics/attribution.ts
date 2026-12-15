export interface FirstTouchAttribution {
  landingPath: string;
  referrerHost: string;
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  utmContent: string;
  utmTerm: string;
  gclid: string;
}

const STORAGE_KEY = "muze_first_touch";

function currentAttribution(): FirstTouchAttribution {
  const url = new URL(window.location.href);
  let referrerHost = "direct";

  if (document.referrer) {
    try {
      const referrer = new URL(document.referrer);
      referrerHost =
        referrer.hostname === window.location.hostname
          ? "internal"
          : referrer.hostname;
    } catch {
      referrerHost = "unknown";
    }
  }

  return {
    // Keep arbitrary query-string values out of analytics properties. Campaign
    // parameters are captured separately below.
    landingPath: url.pathname,
    referrerHost,
    utmSource: url.searchParams.get("utm_source") ?? "",
    utmMedium: url.searchParams.get("utm_medium") ?? "",
    utmCampaign: url.searchParams.get("utm_campaign") ?? "",
    utmContent: url.searchParams.get("utm_content") ?? "",
    utmTerm: url.searchParams.get("utm_term") ?? "",
    gclid: url.searchParams.get("gclid") ?? "",
  };
}

export function captureFirstTouchAttribution(): FirstTouchAttribution {
  const current = currentAttribution();

  try {
    const existing = window.sessionStorage.getItem(STORAGE_KEY);
    if (existing) return JSON.parse(existing) as FirstTouchAttribution;
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(current));
  } catch {
    // Storage can be unavailable in privacy-restricted browsers. The
    // current page remains a useful fallback and no form flow should fail.
  }

  return current;
}

export function getFirstTouchAttribution(): FirstTouchAttribution {
  return captureFirstTouchAttribution();
}

const OPTIX_HOST = "muzeoffice.optixapp.com";
const SITE_UTM_SOURCE = "muzeoffice.com";

/**
 * Adds site-attribution UTM parameters to a link that points at the Optix
 * booking/signup domain. Safe to call repeatedly: it uses `searchParams.set`,
 * so our own parameters are overwritten (never duplicated), any other query
 * parameters and the #hash are preserved, and non-Optix links are untouched.
 * A link that already carries a different, foreign `utm_source` is left alone.
 * Parameters hold only a CTA name and page paths — no personal data.
 */
export function decorateOptixLink(
  link: HTMLAnchorElement,
  cta: string | undefined,
  pagePath: string,
): void {
  const href = link.getAttribute("href");
  if (!href || !/^https?:\/\//i.test(href)) return;

  let url: URL;
  try {
    url = new URL(href);
  } catch {
    return;
  }
  if (url.hostname !== OPTIX_HOST) return;

  const existingSource = url.searchParams.get("utm_source");
  if (existingSource && existingSource !== SITE_UTM_SOURCE) return;

  url.searchParams.set("utm_source", SITE_UTM_SOURCE);
  url.searchParams.set("utm_medium", "website");
  url.searchParams.set("utm_campaign", cta || "site");
  url.searchParams.set("utm_content", pagePath);

  const landingPath = getFirstTouchAttribution().landingPath;
  if (landingPath) url.searchParams.set("utm_term", landingPath);

  const next = url.toString();
  if (next !== href) link.setAttribute("href", next);
}
