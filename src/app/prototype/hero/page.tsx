import type { Metadata } from "next";
import { HeroPrototypeHarness } from "@/components/prototype/HeroPrototypeHarness";

export const metadata: Metadata = {
  title: "Hardik Rana — Full-Stack Developer (PRT-A Hero Prototype)",
  description:
    "Industrial Cinema — Engineering in Focus. Isolated PRT-A cinematic hero prototype.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function HeroPrototypePage() {
  return <HeroPrototypeHarness />;
}
