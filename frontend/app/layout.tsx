import type { Metadata } from "next";
import { Suspense } from "react";
import { Geist, JetBrains_Mono, Allura } from "next/font/google";
import localFont from "next/font/local";
import { COMPACT_LAPTOP_QUERY, MOBILE_NAV_QUERY } from "@/lib/nav-config";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
  preload: true,
});

const jetBrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
  preload: true,
});

const allura = Allura({
  weight: "400",
  variable: "--font-allura",
  subsets: ["latin"],
  display: "swap",
});

const ivyOraDisplay = localFont({
  src: "../public/fonts/IvyOraDisplay-LightItalic.ttf",
  variable: "--font-ivyora",
  style: "italic",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Srikresh - Software Engineer",
  description: "Portfolio of Srikesh TR, Software Developer.",
};

import { SiteShell } from "@/components/shared/SiteShell";
import { SoundProvider } from "@/components/shared/SoundProvider";
import { Analytics } from "@vercel/analytics/next";

export default function RootLayout({
  children,
  projectView,
}: {
  children: React.ReactNode;
  projectView: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      data-theme="dark"
      suppressHydrationWarning
      className={`${geistSans.variable} ${jetBrainsMono.variable} ${allura.variable} ${ivyOraDisplay.variable} h-full antialiased`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem("portfolio-theme")||"dark";document.documentElement.setAttribute("data-theme",t);if(t==="light")document.documentElement.classList.add("light");else document.documentElement.classList.remove("light");var isMobile=window.matchMedia(${JSON.stringify(MOBILE_NAV_QUERY)}).matches;if(isMobile)document.documentElement.setAttribute("data-mobile","true");var c=sessionStorage.getItem("nav:compact");var isCompact=isMobile||window.matchMedia(${JSON.stringify(COMPACT_LAPTOP_QUERY)}).matches||(c!==null?(c==="true"||c==="1"):(window.scrollY>80));document.documentElement.setAttribute("data-nav",isCompact?"compact":"expanded");var a=sessionStorage.getItem("nav:active");document.documentElement.setAttribute("data-nav-active",a||"home");}catch(e){}})();`,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col text-[var(--ink)] bg-[var(--bg)] font-sans overflow-x-clip" suppressHydrationWarning>
        <SoundProvider>
          <Suspense fallback={children}><SiteShell projectView={projectView}>{children}</SiteShell></Suspense>
          <Analytics />
        </SoundProvider>
      </body>
    </html>
  );
}
