import { describe, expect, it } from "vitest";
import {
  EXTERNAL_SOCIAL_LINKS,
  getAvailableChapterIndexItems,
  getAvailableDesktopNavChapters,
  getAvailableMobileMenuChapters,
  GLOBAL_CHAPTERS,
  RESUME_ASSET,
} from "@/lib/navigation/chapters";

describe("PRT-C Global Chapter Registry & Navigation Contracts", () => {
  it("defines the 8-chapter global architecture (00 Home through 07 Contact, excluding footer)", () => {
    expect(GLOBAL_CHAPTERS.map((c) => `${c.number} ${c.label}`)).toEqual([
      "00 Home",
      "01 Work",
      "02 Experience",
      "03 Capabilities",
      "04 Services",
      "05 About",
      "06 Education",
      "07 Contact",
    ]);
  });

  it("exposes all 8 implemented chapters in PRT-D while preserving typed configuration", () => {
    const desktop = getAvailableDesktopNavChapters();
    const rail = getAvailableChapterIndexItems();
    const mobile = getAvailableMobileMenuChapters();

    expect(desktop.every((c) => c.available)).toBe(true);
    expect(rail.every((c) => c.available)).toBe(true);
    expect(mobile.every((c) => c.available)).toBe(true);

    expect(desktop.map((c) => c.id)).toEqual([
      "work",
      "experience",
      "capabilities",
      "services",
      "about",
      "education",
      "contact",
    ]);
    expect(rail.map((c) => c.id)).toEqual([
      "home",
      "work",
      "experience",
      "capabilities",
      "services",
      "about",
      "education",
      "contact",
    ]);
  });

  it("preserves verified resume asset and external GitHub/LinkedIn destinations", () => {
    expect(RESUME_ASSET.href).toBe("/resume.pdf");
    expect(RESUME_ASSET.download).toBe("Hardik_Rana_Resume.pdf");
    expect(EXTERNAL_SOCIAL_LINKS).toEqual([
      {
        id: "github",
        label: "GitHub",
        href: "https://github.com/hardikrana2515/",
      },
      {
        id: "linkedin",
        label: "LinkedIn",
        href: "https://www.linkedin.com/in/hardik-rana-9b470326b/",
      },
    ]);
  });
});
