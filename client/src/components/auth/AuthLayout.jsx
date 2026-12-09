import { Link, useLocation } from 'react-router-dom';
import { ArrowLeft, Dumbbell, ShieldCheck, Sparkles, Zap, Clock } from 'lucide-react';
import { formatINR } from '../../utils/formatters';

const DEFAULT_HIGHLIGHTS = [
  { icon: Clock, value: '24/7', label: 'Club Access' },
  { icon: Zap, value: 'Instant', label: 'Plan Activation' },
  { icon: ShieldCheck, value: 'Razorpay', label: 'Verified Billing' },
];

export default function AuthLayout({
  mode = 'login',
  heroImage,
  heroImageAlt,
  showcaseEyebrow,
  showcaseTitle,
  showcaseDescription,
  eyebrow,
  title,
  subtitlePrefix,
  subtitleLinkText,
  subtitleLinkTo,
  maxWidthClass = 'max-w-md',
  children,
}) {
  const location = useLocation();
  const isLogin = mode === 'login';
  const returnFromPlans = location.state?.from === '/plans';
  const selectedPlanName = location.state?.planName;
  const selectedPlanPrice = location.state?.planPrice;

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-surface text-on-surface font-body antialiased selection:bg-primary selection:text-on-primary">
      {/* Left Visual Brand Column */}
      <aside className="hidden lg:flex lg:col-span-5 relative overflow-hidden border-r border-outline-variant bg-surface-container">
        <img
          src={heroImage}
          alt={heroImageAlt}
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-surface via-surface/80 to-surface/35" />

        <div className="relative z-10 flex flex-col justify-between p-10 xl:p-12 w-full">
          {/* Top Brand + Back Navigation */}
          <div className="flex items-center justify-between gap-4">
            <Link
              to="/"
              className="flex items-center gap-3 group focus-visible:outline-2 focus-visible:outline-primary rounded-sm"
            >
              <div className="w-10 h-10 rounded-sm bg-primary flex items-center justify-center text-on-primary transition-transform duration-150 ease-out group-hover:scale-105">
                <Dumbbell className="w-5 h-5" strokeWidth={2.5} aria-hidden="true" />
              </div>
              <div className="flex flex-col">
                <span className="font-headline text-title-lg tracking-wider text-on-surface leading-none">
                  FITZONE
                </span>
                <span className="font-mono text-label-sm text-primary tracking-widest leading-none mt-1">
                  CLUB &amp; TRAINING
                </span>
              </div>
            </Link>

            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-full bg-surface/80 backdrop-blur-sm border border-outline-variant px-3.5 py-2 text-label-md text-on-surface-variant hover:text-primary hover:border-primary transition-colors duration-150 ease-out"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Website</span>
            </Link>
          </div>

          {/* Bottom Showcase Content */}
          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-3">
              <div className="inline-flex self-start items-center gap-2 rounded-full bg-surface/80 backdrop-blur-sm border border-outline-variant px-3.5 py-1.5">
                <span className="w-2 h-2 rounded-full bg-primary shrink-0" aria-hidden="true" />
                <span className="font-mono text-label-sm text-primary uppercase tracking-widest">
                  {showcaseEyebrow}
                </span>
              </div>
              <h2 className="font-headline text-headline-lg text-on-surface uppercase text-balance">
                {showcaseTitle}
              </h2>
              <p className="text-body-md text-on-surface-variant max-w-md text-pretty">
                {showcaseDescription}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3 bg-surface/85 backdrop-blur-md border border-outline-variant rounded-lg p-4">
              {DEFAULT_HIGHLIGHTS.map((item) => {
                const ItemIcon = item.icon;
                return (
                  <div key={item.label} className="flex flex-col gap-1">
                    <ItemIcon className="w-4 h-4 text-primary" aria-hidden="true" />
                    <span className="font-mono text-title-md text-on-surface tabular-nums">
                      {item.value}
                    </span>
                    <span className="text-body-sm text-on-surface-variant">{item.label}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </aside>

      {/* Right Interactive Auth Workspace */}
      <main className="lg:col-span-7 flex flex-col justify-between p-5 sm:p-8 lg:p-12">
        {/* Top Utility Bar */}
        <div className="w-full max-w-xl mx-auto flex items-center justify-between gap-4 pb-6 lg:pb-0">
          {/* Mobile Brand */}
          <Link
            to="/"
            className="flex lg:hidden items-center gap-2.5 min-h-[44px] focus-visible:outline-2 focus-visible:outline-primary rounded-sm"
          >
            <div className="w-9 h-9 rounded-sm bg-primary flex items-center justify-center text-on-primary">
              <Dumbbell className="w-4 h-4" strokeWidth={2.5} aria-hidden="true" />
            </div>
            <span className="font-headline text-title-lg tracking-wider text-on-surface">
              FITZONE
            </span>
          </Link>

          {/* Desktop Back Link */}
          <Link
            to="/plans"
            className="hidden lg:inline-flex items-center gap-1.5 text-label-md text-on-surface-variant hover:text-primary transition-colors duration-150 ease-out min-h-[44px]"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Explore Plans</span>
          </Link>

          {/* Segmented Auth Mode Switcher */}
          <nav
            aria-label="Authentication mode"
            className="inline-flex items-center rounded-full bg-surface-container border border-outline-variant p-1"
          >
            <Link
              to="/login"
              state={location.state}
              aria-current={isLogin ? 'page' : undefined}
              className={`inline-flex items-center justify-center rounded-full px-4 py-2 min-h-[36px] text-label-md uppercase tracking-wide transition-colors duration-150 ease-out ${
                isLogin
                  ? 'bg-primary text-on-primary font-semibold'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Login
            </Link>
            <Link
              to="/register"
              state={location.state}
              aria-current={!isLogin ? 'page' : undefined}
              className={`inline-flex items-center justify-center rounded-full px-4 py-2 min-h-[36px] text-label-md uppercase tracking-wide transition-colors duration-150 ease-out ${
                !isLogin
                  ? 'bg-primary text-on-primary font-semibold'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Sign Up
            </Link>
          </nav>
        </div>

        {/* Centered Form Card */}
        <div className="w-full flex-1 flex items-center justify-center py-4 lg:py-8">
          <div className={`w-full ${maxWidthClass} flex flex-col gap-6`}>
            {returnFromPlans && (
              <div
                role="status"
                className="rounded-lg bg-primary-container/70 border border-primary/40 px-4 py-3.5 flex items-start gap-3"
              >
                <Sparkles className="w-5 h-5 text-primary shrink-0 mt-0.5" aria-hidden="true" />
                <div className="text-body-sm text-on-primary-container">
                  {selectedPlanName ? (
                    <>
                      Selected plan:{' '}
                      <strong className="text-on-surface font-semibold">
                        {selectedPlanName}
                        {selectedPlanPrice ? ` (${formatINR(selectedPlanPrice)})` : ''}
                      </strong>
                      . {isLogin ? 'Sign in' : 'Create your account'} to continue to checkout.
                    </>
                  ) : (
                    <>
                      {isLogin ? 'Sign in' : 'Create your account'} to continue purchasing your
                      FitZone membership plan.
                    </>
                  )}
                </div>
              </div>
            )}

            <div className="bg-surface-container-low border border-outline-variant rounded-xl p-6 sm:p-8 flex flex-col gap-6">
              <header className="flex flex-col gap-2">
                <span className="font-mono text-label-md text-primary uppercase tracking-widest">
                  {eyebrow}
                </span>
                <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface uppercase">
                  {title}
                </h1>
                <p className="text-body-md text-on-surface-variant">
                  {subtitlePrefix}{' '}
                  <Link
                    to={subtitleLinkTo}
                    state={location.state}
                    className="text-primary font-semibold hover:underline"
                  >
                    {subtitleLinkText}
                  </Link>
                </p>
              </header>

              {children}
            </div>
          </div>
        </div>

        {/* Bottom Security & Brand Footer */}
        <footer className="w-full max-w-xl mx-auto pt-4 flex flex-wrap items-center justify-between gap-3 text-body-sm text-on-surface-variant">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
            <span>HTTP-only encrypted session cookies</span>
          </span>
          <span className="font-mono text-label-sm tracking-wider uppercase text-on-surface-variant">
            YOUR FITNESS. YOUR JOURNEY. YOUR ZONE.
          </span>
        </footer>
      </main>
    </div>
  );
}
