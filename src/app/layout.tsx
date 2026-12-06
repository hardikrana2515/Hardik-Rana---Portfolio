import type { Metadata } from "next";
import { ApertureRouteTransition } from "@/components/navigation/ApertureRouteTransition";
import "@/styles/globals.css";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || "https://example.com";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Hardik Rana — Full-Stack Developer",
    template: "%s — Hardik Rana",
  },
  description:
    "Full-Stack Developer based in Surat, India, building responsive web applications, reliable backend systems and interactive digital experiences. Available for full-time opportunities and freelance collaborations.",
  verification: {
    google: "r0jRbd4bqCmfNt56cNSn0bQYjKNjxi2QO-27QROXo9Y",
  },
  openGraph: {
    type: "website",
    siteName: "Hardik Rana — Portfolio",
    title: "Hardik Rana — Full-Stack Developer",
    description:
      "Full-Stack Developer based in Surat, India, building responsive web applications, reliable backend systems and interactive digital experiences. Available for full-time opportunities and freelance collaborations.",
    images: [
      {
        url: "/media/hero/hardik-hero-portrait.jpg",
        width: 1200,
        height: 630,
        alt: "Hardik Rana — Full-Stack Developer",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Hardik Rana — Full-Stack Developer",
    description:
      "Full-Stack Developer based in Surat, India, building responsive web applications, reliable backend systems and interactive digital experiences.",
    images: ["/media/hero/hardik-hero-portrait.jpg"],
  },
};

const PREPAINT_INTRO_GUARD = `(function(){try{if(window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;if(window.location.hash&&window.location.hash.length>1)return;if(window.sessionStorage.getItem("hr-portfolio-hero-intro-seen")==="1")return;document.documentElement.setAttribute("data-hero-intro-pending","true");}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: PREPAINT_INTRO_GUARD }} />
      </head>
      <body>
        <a className="skip-link" href="#main-content">
          Skip to main content
        </a>
        <main id="main-content" tabIndex={-1}>
          {children}
        </main>
        <ApertureRouteTransition />
      </body>
    </html>
  );
}
