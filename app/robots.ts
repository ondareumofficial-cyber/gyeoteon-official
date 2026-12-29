import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: "/api/",
    },
    sitemap: "https://archive.ondareum.kr/sitemap.xml",
    host: "https://archive.ondareum.kr",
  };
}
