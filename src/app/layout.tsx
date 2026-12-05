import type { Metadata } from "next";
import { ApertureRouteTransition } from "@/components/navigation/ApertureRouteTransition";
import "@/styles/globals.css";

export const metadata: Metadata = {
  title: "Hardik Rana — PRT-00 Foundation Verification",
  description:
    "Neutral development verification shell for PRT-00 environment readiness.",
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
