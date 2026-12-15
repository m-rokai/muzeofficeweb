import {
  getActiveLocations,
  hasRealPhone,
  type Location,
} from "@/lib/data/locations";
import { getCityServiceData } from "@/lib/data/city-services";

/**
 * What is missing before a location can safely be "active". Pure and
 * server-side only (reads city-service page data). Coming-soon locations are
 * not expected to pass.
 */
export function getLocationReadinessProblems(location: Location): string[] {
  const problems: string[] = [];
  if (!hasRealPhone(location)) problems.push(`phoneRaw is "${location.phoneRaw}" (needs a real +E.164 number)`);
  if (!location.address.street.trim() || location.address.street === "TBD") {
    problems.push("address.street is empty or TBD");
  }
  if (!location.booking?.tourUrl || !location.booking?.signupUrl) {
    problems.push("booking.tourUrl / booking.signupUrl are not both set");
  }
  if (!location.heroImage) problems.push("heroImage is not set");
  if (location.services.length === 0) {
    problems.push("services is empty");
  }
  for (const serviceId of location.services) {
    if (!getCityServiceData(`${location.slug}-${serviceId}`)) {
      problems.push(`missing city-service data for ${location.slug}-${serviceId}`);
    }
  }
  return problems;
}

/**
 * Build-time guard: throws if any ACTIVE location is incomplete, so flipping a
 * location to "active" before its data exists fails the build instead of
 * shipping placeholders.
 */
export function assertActiveLocationsReady(): void {
  const failures = getActiveLocations().flatMap((loc) => {
    const problems = getLocationReadinessProblems(loc);
    return problems.length > 0
      ? [`  - ${loc.id}: ${problems.join("; ")}`]
      : [];
  });
  if (failures.length > 0) {
    throw new Error(
      `Active location(s) are not launch-ready (lib/data/locations.ts):\n${failures.join("\n")}`,
    );
  }
}
