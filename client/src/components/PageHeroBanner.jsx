export default function PageHeroBanner({
  eyebrow,
  title,
  description,
  children,
}) {
  return (
    <section className="bg-surface-container-low border-b border-outline-variant py-16 md:py-20">
      <div className="max-w-7xl mx-auto px-6 flex flex-col gap-5">
        <span className="font-mono text-label-md text-primary uppercase tracking-widest">
          {eyebrow}
        </span>
        <h1 className="font-headline text-display-lg-mobile md:text-display-lg text-on-surface uppercase max-w-3xl text-balance">
          {title}
        </h1>
        <p className="text-body-lg text-on-surface-variant max-w-2xl text-pretty">
          {description}
        </p>
        {children && <div className="flex flex-wrap items-center gap-4 pt-2">{children}</div>}
      </div>
    </section>
  );
}
