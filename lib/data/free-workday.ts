// Single source of truth for the "tour, then work here free for a day" offer.
// The popup and the city-service CTA both derive from this list so the two
// surfaces can never drift apart.
export const FREE_WORKDAY_SERVICE_IDS = [
  "coworking",
  "hot-desk",
  "dedicated-desk",
  "private-office",
] as const;

export function isFreeWorkdayService(serviceId: string): boolean {
  return (FREE_WORKDAY_SERVICE_IDS as readonly string[]).includes(serviceId);
}

/** Paths where the free-workday popup may appear (Las Vegas only). */
export const FREE_WORKDAY_PATHS = new Set<string>([
  "/",
  "/workspace-memberships",
  "/locations/las-vegas",
  ...FREE_WORKDAY_SERVICE_IDS.map((id) => `/las-vegas-${id}`),
]);

/**
 * Owner-set terms for the free workday. Every surface that mentions the offer
 * must use these so the wording never drifts. No other conditions exist.
 */
export const FREE_WORKDAY_TERMS_SHORT =
  "One-time offer for Nevada residents. Bring a valid Nevada ID to your tour.";

export const FREE_WORKDAY_TERMS_LONG =
  "The free workday is a one-time offer for Nevada residents. Bring a valid Nevada ID and show it at your tour to claim it.";

export const FREE_WORKDAY_TERM_BULLETS = [
  "One-time offer: one free workday per person",
  "Nevada residents only: show a valid Nevada ID at your tour",
] as const;
