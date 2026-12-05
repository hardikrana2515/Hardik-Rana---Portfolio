import type { ExhibitionId } from "@/lib/exhibitions";

export type GlobalChapterId =
  | "home"
  | "work"
  | "experience"
  | "capabilities"
  | "services"
  | "about"
  | "education"
  | "contact";

export interface GlobalChapterDefinition {
  id: GlobalChapterId;
  number: string;
  label: string;
  accessibleLabel: string;
  anchorId: string;
  href: string;
  /** True when the section is implemented on the current prototype route; false for PRT-D placeholders. */
  available: boolean;
  desktopNavPriority: number | null;
  showInDesktopHeader: boolean;
  showInChapterIndex: boolean;
}

export const GLOBAL_CHAPTERS: readonly GlobalChapterDefinition[] = [
  {
    id: "home",
    number: "00",
    label: "Home",
    accessibleLabel: "Chapter 00: Home",
    anchorId: "top",
    href: "/prototype/hero#top",
    available: true,
    desktopNavPriority: null,
    showInDesktopHeader: false,
    showInChapterIndex: true,
  },
  {
    id: "work",
    number: "01",
    label: "Work",
    accessibleLabel: "Chapter 01: Selected Work",
    anchorId: "work",
    href: "/prototype/hero#work",
    available: true,
    desktopNavPriority: 1,
    showInDesktopHeader: true,
    showInChapterIndex: true,
  },
  {
    id: "experience",
    number: "02",
    label: "Experience",
    accessibleLabel: "Chapter 02: Experience",
    anchorId: "experience",
    href: "/prototype/hero#experience",
    available: false,
    desktopNavPriority: 2,
    showInDesktopHeader: true,
    showInChapterIndex: true,
  },
  {
    id: "capabilities",
    number: "03",
    label: "Capabilities",
    accessibleLabel: "Chapter 03: Capabilities",
    anchorId: "capabilities",
    href: "/prototype/hero#capabilities",
    available: false,
    desktopNavPriority: null,
    showInDesktopHeader: false,
    showInChapterIndex: true,
  },
  {
    id: "services",
    number: "04",
    label: "Services",
    accessibleLabel: "Chapter 04: Services",
    anchorId: "services",
    href: "/prototype/hero#services",
    available: false,
    desktopNavPriority: null,
    showInDesktopHeader: false,
    showInChapterIndex: true,
  },
  {
    id: "about",
    number: "05",
    label: "About",
    accessibleLabel: "Chapter 05: About",
    anchorId: "about",
    href: "/prototype/hero#about",
    available: false,
    desktopNavPriority: 3,
    showInDesktopHeader: true,
    showInChapterIndex: true,
  },
  {
    id: "education",
    number: "06",
    label: "Education",
    accessibleLabel: "Chapter 06: Education",
    anchorId: "education",
    href: "/prototype/hero#education",
    available: false,
    desktopNavPriority: null,
    showInDesktopHeader: false,
    showInChapterIndex: true,
  },
  {
    id: "contact",
    number: "07",
    label: "Contact",
    accessibleLabel: "Chapter 07: Contact",
    anchorId: "contact",
    href: "/prototype/hero#contact",
    available: false,
    desktopNavPriority: 4,
    showInDesktopHeader: true,
    showInChapterIndex: true,
  },
] as const;

export function getAvailableDesktopNavChapters(): GlobalChapterDefinition[] {
  return GLOBAL_CHAPTERS.filter(
    (c) => c.available && c.showInDesktopHeader
  ).sort((a, b) => (a.desktopNavPriority ?? 99) - (b.desktopNavPriority ?? 99));
}

export function getAvailableChapterIndexItems(): GlobalChapterDefinition[] {
  return GLOBAL_CHAPTERS.filter((c) => c.available && c.showInChapterIndex);
}

export function getAvailableMobileMenuChapters(): GlobalChapterDefinition[] {
  return GLOBAL_CHAPTERS.filter((c) => c.available);
}

export const RESUME_ASSET = {
  label: "Resume",
  href: "/resume.pdf",
  download: "Hardik_Rana_Resume.pdf",
} as const;

export const EXTERNAL_SOCIAL_LINKS = [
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
] as const;

export const WORK_RESTORE_STORAGE_KEY = "hr-portfolio-work-restore";

export interface WorkRestorationState {
  projectId: ExhibitionId;
  scrollY: number;
  timestamp: number;
}

export function saveWorkRestorationState(state: WorkRestorationState): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(
      WORK_RESTORE_STORAGE_KEY,
      JSON.stringify(state)
    );
    window.sessionStorage.setItem("hr-portfolio-hero-intro-seen", "1");
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

export function readWorkRestorationState(): WorkRestorationState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(WORK_RESTORE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<WorkRestorationState>;
    if (
      parsed &&
      (parsed.projectId === "nuvora" ||
        parsed.projectId === "talkyy" ||
        parsed.projectId === "wordloom") &&
      typeof parsed.scrollY === "number"
    ) {
      return {
        projectId: parsed.projectId,
        scrollY: parsed.scrollY,
        timestamp: typeof parsed.timestamp === "number" ? parsed.timestamp : 0,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function clearWorkRestorationState(): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(WORK_RESTORE_STORAGE_KEY);
  } catch {
    // Ignore
  }
}
