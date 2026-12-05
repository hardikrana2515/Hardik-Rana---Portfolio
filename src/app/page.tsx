import type { Metadata } from "next";
import { HeroPrototypeHarness } from "@/components/prototype/HeroPrototypeHarness";

export const metadata: Metadata = {
  title: "Hardik Rana — Full-Stack Developer",
  description:
    "Industrial Cinema — Engineering in Focus. Portfolio of Hardik Rana, Full-Stack Developer.",
};

export default function HomePage() {
  return <HeroPrototypeHarness />;
}
