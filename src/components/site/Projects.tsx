import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useMemo, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { projectFilters, type Project, type ProjectCategory } from "@/data/projects";
import { usePortfolioData } from "@/context/PortfolioContext";
import { FadeIn } from "@/components/motion/Text";
import { useFloatingPreview } from "@/components/motion/FloatingPreview";
import { SectionHeader } from "./SectionHeader";
import { IPhoneFrame } from "./IPhoneFrame";
import { cn } from "@/lib/utils";

const ease = [0.22, 1, 0.36, 1] as const;
const FEATURED_COUNT = 4;
const LIST_PREVIEW = 8;

const handleImgError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
  const target = e.currentTarget;
  const currentSrc = target.getAttribute("src") || target.src || "";

  if (!target.dataset.triedFallback && currentSrc.includes("/apps/")) {
    target.dataset.triedFallback = "true";
    const filename = currentSrc.split("/").pop()?.split("?")[0];
    if (filename) {
      target.src = `/assets/images/${filename}`;
      return;
    }
  }

  if (!target.dataset.triedFallback2 && currentSrc.includes("/assets/images/")) {
    target.dataset.triedFallback2 = "true";
    const filename = currentSrc.split("/").pop()?.split("?")[0];
    if (filename) {
      target.src = `/apps/${filename}`;
      return;
    }
  }

  if (!target.dataset.triedPlaceholder) {
    target.dataset.triedPlaceholder = "true";
    target.src = "/assets/images/logo.png";
  }
};

function FeaturedCard({ project, index }: { project: Project; index: number }) {
  const primary = project.links[0];
  return (
    <FadeIn delay={(index % 2) * 0.1} className={cn(index % 2 === 1 && "md:mt-24")}>
      <article className="group">
        <a
          href={primary?.href}
          target="_blank"
          rel="noopener noreferrer"
          data-cursor="View"
          className="relative block aspect-[5/6] overflow-hidden rounded-3xl sm:aspect-[4/5] border border-white/[0.06] bg-card"
        >
          {project.mockup === "iphone" ? (
            <div className="flex h-full w-full items-center justify-center bg-[radial-gradient(ellipse_at_50%_110%,hsl(var(--primary)/0.14),transparent_60%)]">
              <IPhoneFrame
                src={project.image}
                alt={`${project.title}, ${project.categoryLabel} by Abhishek Sharma`}
                className="h-[84%] translate-y-[6%] transition-transform duration-[1.2s] ease-out group-hover:translate-y-[2%] group-hover:-rotate-2"
              />
            </div>
          ) : (
            <img
              src={project.image}
              alt={`${project.title}, ${project.categoryLabel} by Abhishek Sharma`}
              loading="lazy"
              onError={handleImgError}
              className="h-full w-full object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-[1.05]"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 transition-opacity duration-700 group-hover:opacity-100" />
          <div className="absolute bottom-4 left-4 flex translate-y-2 flex-wrap gap-1.5 opacity-0 transition-all duration-500 ease-out group-hover:translate-y-0 group-hover:opacity-100">
            {project.technologies.slice(0, 4).map((t) => (
              <span key={t} className="rounded-full bg-black/50 px-2.5 py-1 text-[11px] text-white/90 backdrop-blur-md">
                {t}
              </span>
            ))}
          </div>
        </a>
        <div className="mt-5 flex items-start justify-between gap-4">
          <div>
            <h3 className="text-xl font-medium tracking-tight md:text-2xl">{project.title}</h3>
            <p className="mt-1.5 max-w-md text-sm leading-relaxed text-muted-foreground">{project.description}</p>
          </div>
          <span className="shrink-0 pt-1.5 font-mono text-xs text-muted-foreground">{project.categoryLabel}</span>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {project.links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group/link inline-flex items-center gap-1 rounded-full border border-white/[0.08] px-3.5 py-2 text-xs text-muted-foreground transition-all sm:px-3 sm:py-1 duration-300 hover:border-primary/40 hover:text-foreground"
            >
              {link.label}
              <ArrowUpRight className="h-3 w-3 transition-transform duration-300 group-hover/link:-translate-y-px group-hover/link:translate-x-px" />
            </a>
          ))}
        </div>
      </article>
    </FadeIn>
  );
}

function ProjectList({ items }: { items: Project[] }) {
  const reduced = useReducedMotion();
  const { containerProps, show, preview } = useFloatingPreview();

  return (
    <div className="relative" {...containerProps}>
      <ul className="border-t border-border">
        <AnimatePresence initial={false} mode="popLayout">
          {items.map((project, i) => (
            <motion.li
              key={project.id}
              layout={!reduced}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5, delay: Math.min(i, 8) * 0.03, ease }}
              className="border-b border-border"
            >
              <div
                onPointerEnter={show(project.image, { contain: project.logo })}
                className="group flex flex-col gap-3 py-5 md:grid md:grid-cols-[3rem_minmax(0,1.5fr)_minmax(7rem,0.7fr)_auto] md:items-center md:gap-x-6 md:py-6"
              >
                <div className="flex min-w-0 items-start gap-4 md:contents">
                  {/* a small visual anchor per row; the hover preview only exists with a mouse */}
                  <img
                    src={project.image}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    width={48}
                    height={48}
                    onError={handleImgError}
                    className={cn(
                      "h-12 w-12 shrink-0 rounded-xl border border-white/[0.08] transition-transform duration-500 ease-out group-hover:-rotate-3",
                      project.logo ? "bg-white object-cover" : "bg-card object-cover object-top"
                    )}
                  />
                  <div className="min-w-0">
                    <p className="flex flex-wrap items-center gap-x-2 text-lg font-medium tracking-tight transition-transform duration-500 ease-out group-hover:translate-x-2 md:text-xl">
                      {project.title}
                      {project.isNew && (
                        <span className="rounded-full bg-primary/10 px-2 py-0.5 font-mono text-[10px] font-normal tracking-normal text-primary">
                          New
                        </span>
                      )}
                      {project.closedTesting && (
                        <span className="rounded-full bg-amber-500/10 px-2 py-0.5 font-mono text-[10px] font-normal tracking-normal text-amber-400 border border-amber-500/20">
                          Closed Testing
                        </span>
                      )}
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground md:hidden">{project.categoryLabel}</p>
                    <p className="mt-1 text-xs text-muted-foreground md:text-sm">
                      {project.technologies.slice(0, 3).join(" · ")}
                    </p>
                  </div>
                </div>
                <span className="hidden text-sm text-muted-foreground md:block">{project.categoryLabel}</span>
                <div className="flex flex-wrap gap-2 pl-16 md:justify-end md:pl-0">
                  {project.links.map((link) => (
                    <a
                      key={link.href}
                      href={link.href}
                      target={link.href.startsWith("/") ? undefined : "_blank"}
                      rel={link.href.startsWith("/") ? undefined : "noopener noreferrer"}
                      className="group/link inline-flex items-center gap-1 rounded-full border border-white/[0.08] px-3.5 py-2 text-xs text-muted-foreground transition-all duration-300 hover:border-primary/40 hover:text-foreground"
                    >
                      {link.label}
                      <ArrowUpRight className="h-3 w-3 transition-transform duration-300 group-hover/link:-translate-y-px group-hover/link:translate-x-px" />
                    </a>
                  ))}
                </div>
              </div>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      {preview}
    </div>
  );
}

export function Projects() {
  const { projects } = usePortfolioData();
  const [filter, setFilter] = useState<"all" | ProjectCategory>("all");
  const [expanded, setExpanded] = useState(false);

  // Dynamic Featured selection respecting admin hierarchy & explicit placement
  const featured = useMemo(() => {
    // 1. Projects explicitly marked `featured: true` (in their admin hierarchy order)
    const explicitlyFeatured = projects.filter((p) => p.featured === true);
    if (explicitlyFeatured.length >= FEATURED_COUNT) {
      return explicitlyFeatured.slice(0, FEATURED_COUNT);
    }
    // 2. If less than FEATURED_COUNT, fill with the top projects in hierarchy (excluding explicit featured: false)
    const explicitIds = new Set(explicitlyFeatured.map((p) => p.id));
    const candidateFillers = projects.filter(
      (p) => !explicitIds.has(p.id) && p.featured !== false
    );
    return [...explicitlyFeatured, ...candidateFillers].slice(0, FEATURED_COUNT);
  }, [projects]);

  const rest = useMemo(() => {
    const featuredIds = new Set(featured.map((p) => p.id));
    return projects
      .filter((p) => !featuredIds.has(p.id))
      .filter((p) => filter === "all" || p.category === filter);
  }, [projects, featured, filter]);
  const visible = expanded ? rest : rest.slice(0, LIST_PREVIEW);

  return (
    <section id="projects" className="section">
      <div className="container-max">
        <SectionHeader
          index="02"
          label="Selected work"
          title="Things I've"
          accent="shipped."
          aside={
            <p className="max-w-xs text-sm text-muted-foreground">
              {projects.length} projects: production apps, open-source packages, games and experiments.
            </p>
          }
        />

        <div className="grid gap-12 sm:gap-16 md:grid-cols-2 md:gap-x-10 md:gap-y-12">
          {featured.map((p, i) => (
            <FeaturedCard key={p.id} project={p} index={i} />
          ))}
        </div>

        <div className="mt-20 sm:mt-28 md:mt-40">
          <FadeIn className="mb-8 flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <h3 className="text-2xl font-medium tracking-tight">
              More projects <span className="font-mono text-sm text-muted-foreground">({rest.length})</span>
            </h3>
            <div className="no-scrollbar isolate -mx-5 flex gap-1 overflow-x-auto px-5 sm:-mx-1 sm:px-1" role="tablist" aria-label="Filter projects">
              {projectFilters.map((f) => (
                <button
                  key={f.id}
                  role="tab"
                  aria-selected={filter === f.id}
                  onClick={() => {
                    setFilter(f.id);
                    setExpanded(false);
                  }}
                  className={cn(
                    "relative shrink-0 rounded-full px-4 py-2.5 text-[13px] sm:px-3.5 sm:py-1.5 transition-colors duration-300",
                    filter === f.id ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {filter === f.id && (
                    <motion.span
                      layoutId="project-filter"
                      className="absolute inset-0 -z-10 rounded-full bg-foreground"
                      transition={{ type: "spring", stiffness: 400, damping: 34 }}
                    />
                  )}
                  {f.id === "all" ? "All" : f.label}
                </button>
              ))}
            </div>
          </FadeIn>

          <ProjectList items={visible} />

          {rest.length > LIST_PREVIEW && (
            <div className="mt-10 flex justify-center">
              <button
                onClick={() => setExpanded((v) => !v)}
                className="rounded-full border border-white/10 px-5 py-2.5 text-sm text-muted-foreground transition-all duration-300 hover:border-white/25 hover:text-foreground active:scale-[0.97]"
              >
                {expanded ? "Show less" : `Show all ${rest.length}`}
              </button>
            </div>
          )}

          <FadeIn className="mt-16 sm:mt-20">
            <p className="max-w-xl text-lg leading-relaxed text-muted-foreground">
              <a
                href="https://www.usethisweb.com/"
                target="_blank"
                rel="noopener"
                className="group/link inline-flex items-center gap-1 font-medium text-foreground"
              >
                <span className="link-underline">Use This Web</span>
                <ArrowUpRight className="h-4 w-4 text-primary transition-transform duration-300 group-hover/link:-translate-y-px group-hover/link:translate-x-px" />
              </a>{" "}
              collects my apps, web tools and small games in one place.
            </p>
          </FadeIn>
        </div>
      </div>
    </section>
  );
}
