import { getPrimaryLocation, locations } from "@/lib/data/locations";

export interface NavItem {
  label: string;
  href: string;
  external?: boolean;
  children?: NavItem[];
}

// NOTE: this module imports the locations data, so client components must NOT
// import it at runtime. Server components (app/layout.tsx) build the nav from
// here and pass it down as props; client code may `import type { NavItem }`.
const primarySlug = getPrimaryLocation().slug;

// Primary-location service links shown under "Workspaces" (order = display order).
const WORKSPACE_LINKS: { serviceId: string; label: string }[] = [
  { serviceId: "coworking", label: "Coworking" },
  { serviceId: "day-pass", label: "Day Pass" },
  { serviceId: "private-office", label: "Private Offices" },
  { serviceId: "meeting-rooms", label: "Meeting Rooms" },
  { serviceId: "virtual-office", label: "Virtual Office" },
  { serviceId: "event-space", label: "Event Space" },
];

// One entry per location; coming-soon locations are labelled as such.
const locationNavChildren: NavItem[] = locations.map((loc) => ({
  label: loc.status === "active" ? loc.name : `${loc.name} (coming soon)`,
  href: `/locations/${loc.slug}`,
}));

export const mainNav: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "Locations", href: "/locations", children: locationNavChildren },
  {
    label: "Workspaces",
    href: "/workspace-memberships",
    children: WORKSPACE_LINKS.map(({ serviceId, label }) => ({
      label,
      href: `/${primarySlug}-${serviceId}`,
    })),
  },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
  { label: "Blog", href: "/blog" },
];

export const footerNav = {
  navigation: [
    { label: "Home", href: "/" },
    { label: "Locations", href: "/locations" },
    { label: "Memberships", href: "/workspace-memberships" },
    { label: "Events", href: `/${primarySlug}-event-space` },
    { label: "Blog", href: "/blog" },
    { label: "Muze + Cube World", href: "/muze-cube-world" },
    { label: "FAQ", href: "/#faq" },
    { label: "Privacy Policy", href: "/privacy-policy" },
  ],
  socials: [
    { label: "Twitter (X)", href: "https://x.com/muzeoffice" },
    { label: "Instagram", href: "https://www.instagram.com/muzeoffice" },
    { label: "LinkedIn", href: "https://www.linkedin.com/company/muzeoffice" },
    { label: "Facebook", href: "https://www.facebook.com/muzeoffice" },
    { label: "TikTok", href: "https://www.tiktok.com/@muzeoffice" },
  ],
};
