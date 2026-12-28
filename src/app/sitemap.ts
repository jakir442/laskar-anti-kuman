import type { MetadataRoute } from "next";

const siteUrl = "https://domain-kamu.com";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  return [
    {
      url: siteUrl,
      lastModified,
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: `${siteUrl}/shooter`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${siteUrl}/platformer`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.8,
    },
  ];
}
