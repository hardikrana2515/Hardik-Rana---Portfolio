export interface HeroProjectIndexEntry {
  index: string;
  title: string;
  discipline: string;
  href: string;
}

const HERO_PROJECTS: HeroProjectIndexEntry[] = [
  {
    index: "01",
    title: "Nuvora",
    discipline: "AI Knowledge Workspace",
    href: "#nuvora",
  },
  {
    index: "02",
    title: "Talkyy",
    discipline: "Real-Time Video & Messaging",
    href: "#talkyy",
  },
  {
    index: "03",
    title: "Wordloom",
    discipline: "Editorial Publishing Platform",
    href: "#wordloom",
  },
];

interface HeroProjectIndexProps {
  className?: string;
  headingClassName?: string;
  listClassName?: string;
  itemClassName?: string;
  indexClassName?: string;
  titleClassName?: string;
  disciplineClassName?: string;
}

/**
 * Mechanical project index in the hero composition (01 Nuvora, 02 Talkyy, 03 Wordloom).
 * Links to #work anchor; full exhibitions belong to PRT-B/PRT-C.
 */
export function HeroProjectIndex({
  className,
  headingClassName,
  listClassName,
  itemClassName,
  indexClassName,
  titleClassName,
  disciplineClassName,
}: HeroProjectIndexProps) {
  return (
    <aside
      className={className}
      aria-label="Selected engineering work"
      data-hero-index="true"
    >
      <p className={headingClassName} data-hero-index-heading="true">
        Selected Index
      </p>
      <ol className={listClassName} data-hero-index-list="true">
        {HERO_PROJECTS.map((project) => (
          <li key={project.index} data-hero-index-item="true">
            <a
              href={project.href}
              className={itemClassName}
              data-pointer-pill-label="VIEW"
            >
              <span className={indexClassName}>{project.index}</span>
              <span className={titleClassName}>{project.title}</span>
              <span className={disciplineClassName}>{project.discipline}</span>
            </a>
          </li>
        ))}
      </ol>
    </aside>
  );
}
