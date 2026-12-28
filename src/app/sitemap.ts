import type { MetadataRoute } from "next";

const siteUrl = "https://laskar-anti-kuman.vercel.app/";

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
  ];
}
