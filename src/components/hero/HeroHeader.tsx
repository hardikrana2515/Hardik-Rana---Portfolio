"use client";

import { useEffect, useRef, useState } from "react";
import { M02_SOURCE } from "@/lib/m02-geometry";

interface HeroHeaderProps {
  className?: string;
  innerClassName?: string;
  brandClassName?: string;
  navClassName?: string;
  navLinkClassName?: string;
  resumeClassName?: string;
  menuButtonClassName?: string;
  drawerClassName?: string;
  drawerLinkClassName?: string;
}

const NAV_ITEMS = [
  { label: "Work", href: "#work" },
  { label: "Capabilities", href: "#capabilities" },
  { label: "About", href: "#about" },
  { label: "Contact", href: "#contact" },
] as const;

/**
 * Editorial header scoped to hero evaluation (PRT-A).
 * Renders independent M02 monogram, desktop nav links, Resume download,
 * and accessible mobile disclosure menu (<1024px).
 */
export function HeroHeader({
  className,
  innerClassName,
  brandClassName,
  navClassName,
  navLinkClassName,
  resumeClassName,
  menuButtonClassName,
  drawerClassName,
  drawerLinkClassName,
}: HeroHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        buttonRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  return (
    <header className={className} data-hero-header="true">
      <div className={innerClassName}>
        <a
          href="#top"
          className={brandClassName}
          aria-label="Hardik Rana — Top"
        >
          <svg
            viewBox={M02_SOURCE.viewBox}
            width={38}
            height={24}
            aria-hidden="true"
          >
            <path d={M02_SOURCE.outerPath} fill={M02_SOURCE.fills.ivory} />
            <path d={M02_SOURCE.counterPath} fill={M02_SOURCE.fills.canvas} />
            <rect
              x={M02_SOURCE.crossbar.x}
              y={M02_SOURCE.crossbar.y}
              width={M02_SOURCE.crossbar.width}
              height={M02_SOURCE.crossbar.height}
              fill={M02_SOURCE.fills.brass}
            />
          </svg>
        </a>

        <nav className={navClassName} aria-label="Primary">
          {NAV_ITEMS.map((item) => (
            <a key={item.href} href={item.href} className={navLinkClassName}>
              {item.label}
            </a>
          ))}
        </nav>

        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          <a
            href="/resume.pdf"
            download="Hardik_Rana_Resume.pdf"
            className={resumeClassName}
          >
            Resume
          </a>
          <button
            ref={buttonRef}
            type="button"
            className={menuButtonClassName}
            aria-expanded={menuOpen}
            aria-controls="hero-mobile-drawer"
            aria-label={
              menuOpen ? "Close navigation menu" : "Open navigation menu"
            }
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? "Close" : "Menu"}
          </button>
        </div>
      </div>

      {menuOpen ? (
        <nav
          id="hero-mobile-drawer"
          className={drawerClassName}
          aria-label="Mobile navigation"
        >
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className={drawerLinkClassName}
              onClick={() => setMenuOpen(false)}
            >
              {item.label}
            </a>
          ))}
        </nav>
      ) : null}
    </header>
  );
}
