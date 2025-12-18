import "./globals.css";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import type { CSSProperties } from "react";
import { appConfig } from "@/lib/env";

const inter = Inter({ subsets: ["latin"] });

const safeMetadataBase = (() => {
  try {
    return new URL(appConfig.site.url);
  } catch {
    return undefined;
  }
})();

export const metadata: Metadata = {
  metadataBase: safeMetadataBase,
  title: {
    default: appConfig.site.name,
    template: `%s | ${appConfig.site.name}`,
  },
  description: appConfig.site.tagline,
  openGraph: {
    title: appConfig.site.name,
    description: appConfig.site.tagline,
    url: appConfig.site.url,
    siteName: appConfig.site.name,
    images: appConfig.assets.heroImageUrl ? [appConfig.assets.heroImageUrl] : undefined,
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const themeVars: CSSProperties = {
    "--color-primary": appConfig.theme.primaryColor,
    "--color-secondary": appConfig.theme.secondaryColor,
    "--color-accent": appConfig.theme.accentColor,
    "--color-background": appConfig.theme.backgroundColor,
    "--color-text": appConfig.theme.textColor,
  };

  return (
    <html lang="en">
      <body className={inter.className} style={themeVars}>
        {children}
      </body>
    </html>
  );
}
