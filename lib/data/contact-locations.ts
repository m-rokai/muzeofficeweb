import { getAllLocations, getPrimaryLocation } from "@/lib/data/locations";

// Server-only: pulls in the full location data set, so client components must
// never import this. Pages call getContactLocationOptions() and pass the small
// result to <ContactForm /> as props; the server action imports the rest.

export interface ContactLocationOption {
  value: string;
  label: string;
}

/** Options for the contact form's Location select (coming-soon stay selectable). */
export function getContactLocationOptions(): ContactLocationOption[] {
  return getAllLocations().map((location) => ({
    value: location.id,
    label:
      location.status === "active"
        ? location.name
        : `${location.name} (coming soon)`,
  }));
}

export function getDefaultContactLocationId(): string {
  return getPrimaryLocation().id;
}

/** Returns a known location id, or the primary location for missing/unknown values. */
export function normalizeContactLocation(value?: string | null): string {
  return value && getAllLocations().some((l) => l.id === value)
    ? value
    : getDefaultContactLocationId();
}

export function getContactLocationName(id: string): string {
  return getAllLocations().find((l) => l.id === id)?.name ?? id;
}
