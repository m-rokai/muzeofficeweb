import type { MetadataRoute } from "next";
import { locations } from "@/lib/data/locations";
import { BRAND } from "@/lib/utils/constants";
import { getAllPosts } from "@/lib/blog";
import { people } from "@/lib/data/people";
import {
  CITY_SERVICE_PAGE_UPDATED,
  LOCATION_PAGE_UPDATED,
  getPageUpdated,
} from "@/lib/data/page-updated";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = BRAND.url;

  // Static pages
  const staticPages: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: getPageUpdated(""),
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: getPageUpdated("/about"),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: getPageUpdated("/contact"),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/book-a-tour`,
      lastModified: getPageUpdated("/book-a-tour"),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/workspace-memberships`,
      lastModified: getPageUpdated("/workspace-memberships"),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/locations`,
      lastModified: getPageUpdated("/locations"),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/privacy-policy`,
      lastModified: getPageUpdated("/privacy-policy"),
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${baseUrl}/blog`,
      lastModified: getPageUpdated("/blog"),
      changeFrequency: "weekly",
      priority: 0.6,
    },
    {
      url: `${baseUrl}/muze-cube-world`,
      lastModified: getPageUpdated("/muze-cube-world"),
      changeFrequency: "monthly",
      priority: 0.5,
    },
  ];

  // Include active locations plus coming-soon locations that run a waitlist hub
  // (Houston's substantive pre-opening page). Other future locations stay
  // excluded until their address and launch information are confirmed.
  const locationPages: MetadataRoute.Sitemap = locations
    .filter((loc) => loc.status === "active" || loc.hasWaitlist)
    .map((loc) => ({
      url: `${baseUrl}/locations/${loc.slug}`,
      lastModified: new Date(LOCATION_PAGE_UPDATED),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    }));

  // City-service pages (e.g. /las-vegas-virtual-office)
  const cityServicePages: MetadataRoute.Sitemap = locations
    .filter((loc) => loc.status === "active")
    .flatMap((loc) =>
      loc.services.map((serviceSlug) => ({
        url: `${baseUrl}/${loc.slug}-${serviceSlug}`,
        lastModified: new Date(CITY_SERVICE_PAGE_UPDATED),
        changeFrequency: "monthly" as const,
        priority: 0.8,
      }))
    );

  // Blog posts — exclude noindexed posts from sitemap
  const blogPosts: MetadataRoute.Sitemap = getAllPosts()
    .filter((post) => !post.noindex)
    .map((post) => ({
      url: `${baseUrl}/blog/${post.slug}`,
      lastModified: post.dateModified
        ? new Date(post.dateModified)
        : post.date
          ? new Date(post.date)
          : undefined,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    }));

  // Author profile pages — Person entity surface for E-E-A-T signals
  const authorPages: MetadataRoute.Sitemap = people.map((p) => ({
    url: `${baseUrl}/authors/${p.slug}`,
    changeFrequency: "monthly" as const,
    priority: 0.5,
  }));

  return [
    ...staticPages,
    ...locationPages,
    ...cityServicePages,
    ...blogPosts,
    ...authorPages,
  ];
}
