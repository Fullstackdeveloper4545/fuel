import { appConfig } from "@/lib/env";

export default function sitemap() {
  return [
    {
      url: appConfig.site.url,
      lastModified: new Date(),
      changefreq: "weekly" as const,
      priority: 1,
    },
  ];
}
