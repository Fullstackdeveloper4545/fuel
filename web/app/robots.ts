import { appConfig } from "@/lib/env";

export default function robots() {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
    sitemap: `${appConfig.site.url}/sitemap.xml`,
  };
}
