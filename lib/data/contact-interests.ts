// Single source of truth for the contact form's interest select. The client
// form renders CONTACT_INTERESTS; the server action derives labels from it,
// so the dropdown and the lead-notification email can never drift apart.
export const CONTACT_INTERESTS = [
  { value: "virtual-office", label: "Virtual Office" },
  { value: "coworking", label: "Coworking" },
  { value: "private-office", label: "Private Office" },
  { value: "meeting-rooms", label: "Meeting Rooms" },
  { value: "event-space", label: "Event Space" },
  { value: "houston-waitlist", label: "Houston Waitlist (opening soon)" },
  { value: "houston-prelease", label: "Houston Galleria Pre-Lease Inquiry" },
  { value: "general", label: "General Inquiry" },
] as const;

export const interestLabels: Record<string, string> = Object.fromEntries(
  CONTACT_INTERESTS.map((i) => [i.value, i.label])
);

export const CONTACT_DISCOVERY_SOURCES = [
  { value: "google-search", label: "Google Search" },
  { value: "google-maps", label: "Google Maps" },
  { value: "ai-assistant", label: "ChatGPT or another AI assistant" },
  { value: "directory", label: "A directory or coworking marketplace" },
  { value: "referral", label: "A personal referral" },
  { value: "existing-customer", label: "I am already a customer or member" },
  { value: "other", label: "Other" },
] as const;

export const discoverySourceLabels: Record<string, string> = Object.fromEntries(
  CONTACT_DISCOVERY_SOURCES.map((source) => [source.value, source.label])
);

// Houston waitlist "what are you looking for?" choices. Shared by the waitlist
// form and the server action (which whitelists the label shown in the subject).
export const HOUSTON_WORKSPACE_OPTIONS = [
  { value: "virtual-office", label: "Virtual office / business address" },
  { value: "coworking", label: "Coworking or day passes" },
  { value: "private-office", label: "Private office" },
  { value: "meeting-event", label: "Meeting or event space" },
  { value: "not-sure", label: "Not sure yet" },
] as const;
