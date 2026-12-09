import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import heroGymImg from '../../assets/images/hero-gym.webp';

const HERO_STATS = [
  { value: '24/7', label: 'Club Access', accent: true },
  { value: '40+', label: 'Certified Trainers', accent: false },
  { value: '15K+', label: 'Active Members', accent: false },
];

export default function HeroSection() {
  return (
    <section
      id="home"
      className="relative min-h-[680px] flex items-center border-b border-outline-variant overflow-hidden"
    >
      <img
        src={heroGymImg}
        alt="FitZone dark luxury training floor with Olympic squat racks and dramatic spotlighting"
        decoding="async"
        fetchPriority="high"
        className="absolute inset-0 w-full h-full object-cover object-center"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-surface via-surface/90 to-surface/70 md:to-surface/35" />

      <div className="relative z-10 max-w-7xl mx-auto px-6 py-20 w-full">
        <div className="max-w-2xl flex flex-col gap-6">
          <div className="inline-flex self-start items-center gap-2 rounded-full bg-surface-container border border-outline-variant px-4 py-1.5">
            <span className="w-2 h-2 rounded-full bg-primary shrink-0" aria-hidden="true" />
            <span className="font-mono text-label-sm text-primary uppercase tracking-widest">
              YOUR FITNESS. YOUR JOURNEY. YOUR ZONE.
            </span>
          </div>

          <h1 className="font-headline text-display-xl-mobile md:text-display-xl text-on-surface uppercase tracking-tight text-balance">
            BUILD YOUR BEST SELF.
          </h1>

          <p className="text-body-lg text-on-surface-variant max-w-xl text-pretty">
            Push your limits. Build your strength. Transform your lifestyle with FitZone.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <Link
              to="/register"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-primary text-on-primary px-8 py-4 font-body text-label-lg font-semibold uppercase tracking-wide transition-colors duration-150 ease-out hover:bg-on-primary-container"
            >
              <span>JOIN FITZONE</span>
              <ArrowRight className="w-5 h-5" aria-hidden="true" />
            </Link>
            <a
              href="#memberships"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-surface-container text-on-surface border border-outline-variant px-8 py-4 font-body text-label-lg font-semibold uppercase tracking-wide transition-colors duration-150 ease-out hover:border-primary hover:text-primary"
            >
              <span>EXPLORE PLANS</span>
            </a>
          </div>

          {/* Subtle Fitness Highlights */}
          <div className="grid grid-cols-3 gap-6 pt-8 mt-4 border-t border-outline-variant/80 max-w-lg">
            {HERO_STATS.map((stat) => (
              <div key={stat.label}>
                <div
                  className={`font-mono text-headline-md tabular-nums ${
                    stat.accent ? 'text-primary' : 'text-on-surface'
                  }`}
                >
                  {stat.value}
                </div>
                <div className="text-body-sm text-on-surface">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
