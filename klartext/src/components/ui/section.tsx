import { Breadcrumbs } from "./breadcrumbs";

export function SectionHeading({ eyebrow, title, text, center = false }: { eyebrow?: string; title: React.ReactNode; text?: React.ReactNode; center?: boolean }) {
  return (
    <div className={`max-w-2xl ${center ? "mx-auto text-center" : ""}`}>
      {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
      <h2 className="text-3xl font-semibold sm:text-4xl">{title}</h2>
      {text && <p className="mt-4 text-lg leading-relaxed text-muted">{text}</p>}
    </div>
  );
}

export function PageHero({ eyebrow, title, text, crumbs }: { eyebrow?: string; title: React.ReactNode; text?: React.ReactNode; crumbs?: { name: string; path: string }[] }) {
  return (
    <section className="relative overflow-hidden pt-32 pb-12 sm:pt-40">
      <div aria-hidden className="pointer-events-none absolute left-1/2 top-0 h-80 w-[48rem] -translate-x-1/2 rounded-full bg-violet/20 blur-[120px]" />
      <div className="container-x relative">
        {crumbs && <Breadcrumbs items={crumbs} />}
        {eyebrow && <p className="eyebrow mb-4 animate-fade-up">{eyebrow}</p>}
        <h1 className="max-w-3xl text-4xl font-semibold sm:text-5xl">{title}</h1>
        {text && <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted">{text}</p>}
      </div>
    </section>
  );
}
