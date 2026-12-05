import type { Metadata } from "next";
import { HeroPrototypeHarness } from "@/components/prototype/HeroPrototypeHarness";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || "https://example.com";

export const metadata: Metadata = {
  title: "Hardik Rana — Full-Stack Developer",
  description:
    "Full-Stack Developer based in Surat, India, building responsive web applications, reliable backend systems and interactive digital experiences. Available for full-time opportunities and freelance collaborations.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    url: "/",
    title: "Hardik Rana — Full-Stack Developer",
    description:
      "Full-Stack Developer based in Surat, India, building responsive web applications, reliable backend systems and interactive digital experiences. Available for full-time opportunities and freelance collaborations.",
  },
};

const PERSON_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Hardik Rana",
  jobTitle: "Full-Stack Developer",
  url: `${siteUrl}/`,
  address: {
    "@type": "PostalAddress",
    addressLocality: "Surat",
    addressRegion: "Gujarat",
    addressCountry: "IN",
  },
  alumniOf: {
    "@type": "CollegeOrUniversity",
    name: "Vishwakarma Government Engineering College, Ahmedabad",
  },
  sameAs: [
    "https://github.com/hardikrana2515/",
    "https://www.linkedin.com/in/hardik-rana-2515/",
  ],
};

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(PERSON_JSON_LD) }}
      />
      <HeroPrototypeHarness />
    </>
  );
}
