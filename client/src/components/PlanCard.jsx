import { memo } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Loader2 } from 'lucide-react';

function PlanCard({
  name,
  accessLabel,
  price,
  durationDays,
  features = [],
  badge,
  highlighted = false,
  to = '/plans',
  onSelect,
  loading = false,
  ctaLabel = 'CHOOSE PLAN',
}) {
  const buttonClasses = `w-full inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 font-body text-label-lg font-semibold uppercase tracking-wide transition-colors duration-150 ease-out ${
    highlighted
      ? 'bg-primary text-on-primary hover:bg-on-primary-container'
      : 'bg-surface border border-outline-variant text-on-surface hover:border-primary hover:text-primary'
  }`;

  return (
    <article
      className={`h-full bg-surface-container rounded-lg p-8 flex flex-col justify-between gap-8 transition-colors duration-150 ease-out ${
        highlighted
          ? 'border-2 border-primary'
          : 'border border-outline-variant hover:border-primary/60'
      }`}
    >
      <div className="flex flex-col gap-6">
        <header className="flex flex-col gap-2">
          {badge && (
            <span
              className={`inline-flex self-start items-center rounded-full px-3 py-1 text-label-sm uppercase tracking-wider ${
                highlighted
                  ? 'bg-primary text-on-primary'
                  : 'bg-primary-container text-on-primary-container border border-primary/40'
              }`}
            >
              {badge}
            </span>
          )}
          {!badge && (
            <span className="font-mono text-label-md text-on-surface-variant uppercase tracking-wider">
              {accessLabel}
            </span>
          )}
          <h3 className="font-headline text-headline-md text-on-surface">{name}</h3>
          {badge && (
            <span
              className={`font-mono text-label-md uppercase tracking-wider ${
                highlighted ? 'text-primary' : 'text-on-surface-variant'
              }`}
            >
              {accessLabel}
            </span>
          )}
        </header>

        <div className="flex items-baseline gap-2 border-b border-outline-variant pb-6">
          <span
            className={`font-mono text-display-lg tabular-nums ${
              highlighted ? 'text-primary' : 'text-on-surface'
            }`}
          >
            {price}
          </span>
          <span className="text-body-sm text-on-surface-variant">
            / {durationDays} days
          </span>
        </div>

        <ul className="flex flex-col gap-3.5">
          {features.map((feature) => (
            <li key={feature} className="flex items-center gap-3 text-body-md text-on-surface">
              <CheckCircle2
                className="w-5 h-5 text-primary shrink-0"
                aria-hidden="true"
              />
              <span>{feature}</span>
            </li>
          ))}
        </ul>
      </div>

      <footer>
        {onSelect ? (
          <button
            type="button"
            onClick={onSelect}
            disabled={loading}
            className={`${buttonClasses} cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed`}
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
            <span>{loading ? 'STARTING CHECKOUT...' : ctaLabel}</span>
          </button>
        ) : (
          <Link to={to} className={buttonClasses}>
            {ctaLabel}
          </Link>
        )}
      </footer>
    </article>
  );
}

export default memo(PlanCard);
