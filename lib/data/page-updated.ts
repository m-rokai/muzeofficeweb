// Real last-modified dates for sitemap <lastmod>. Never use build time:
// a constantly-changing lastmod trains Google to ignore the field.
// "2026-12-14" = pages edited in the Dec 2026 SEO change set; the rest were
// taken from `git log -1 --format=%cs -- <source>` at authoring time.
// Update a date only when the page's content meaningfully changes.

export const CHANGE_SET_DATE = "2026-12-14";

// Keyed by path (no domain). "" is the home page.
export const PAGE_UPDATED: Record<string, string> = {
  "": CHANGE_SET_DATE, // app/page.tsx
  "/about": CHANGE_SET_DATE,
  "/contact": CHANGE_SET_DATE,
  "/book-a-tour": CHANGE_SET_DATE,
  "/workspace-memberships": CHANGE_SET_DATE,
  "/locations": CHANGE_SET_DATE,
  "/privacy-policy": "2026-10-20",
  "/blog": "2026-10-20",
  "/muze-cube-world": "2026-10-20",
};

// Location hub pages and city-service money pages share the change-set date
// (app/(marketing)/locations/[city], app/(marketing)/[cityService],
// lib/data/city-services.ts and lib/data/locations.ts were all edited).
export const LOCATION_PAGE_UPDATED = CHANGE_SET_DATE;
export const CITY_SERVICE_PAGE_UPDATED = CHANGE_SET_DATE;

export function getPageUpdated(path: string): Date | undefined {
  const iso = PAGE_UPDATED[path];
  return iso ? new Date(iso) : undefined;
}
