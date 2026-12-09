import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  ArrowRight,
  Clock,
  Activity,
  Sparkles,
  ShieldCheck,
} from 'lucide-react';
import PublicLayout from '../layouts/PublicLayout';
import PageHeroBanner from '../components/PageHeroBanner';
import { SERVICES_DATA } from '../data/servicesData';

const INCLUDED_AMENITIES = [
  {
    icon: Clock,
    title: '24/7 Club Floor Access',
    description:
      'Train on your own schedule any hour of the day with active membership access.',
  },
  {
    icon: Activity,
    title: 'Monthly InBody Assessments',
    description:
      'Track skeletal muscle mass, body fat percentage, and strength benchmarks.',
  },
  {
    icon: ShieldCheck,
    title: 'Floor Coaching (5 AM – 11 PM)',
    description:
      'Certified trainers on the floor daily for form checks and spot support.',
  },
  {
    icon: Sparkles,
    title: 'Luxury Locker & Shower Suites',
    description:
      'HEPA-filtered air quality, sanitized equipment zones, and private changing rooms.',
  },
];

export default function ServicesPage() {
  return (
    <PublicLayout>
      <PageHeroBanner
        eyebrow="TRAINING PROGRAMS"
        title="ENGINEERED FOR EVERY GOAL"
        description="Explore all six FitZone training disciplines designed by accredited strength, conditioning, and mobility specialists."
      >
        <Link
          to="/plans"
          className="inline-flex items-center justify-center gap-2 rounded-full bg-primary text-on-primary px-7 py-3.5 font-body text-label-lg font-semibold uppercase tracking-wide hover:bg-on-primary-container transition-colors duration-150 ease-out"
        >
          <span>EXPLORE MEMBERSHIPS</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
        <Link
          to="/contact"
          className="inline-flex items-center justify-center rounded-full bg-surface-container border border-outline-variant text-on-surface px-7 py-3.5 font-body text-label-lg font-semibold uppercase tracking-wide hover:border-primary hover:text-primary transition-colors duration-150 ease-out"
        >
          BOOK A CLUB TOUR
        </Link>
      </PageHeroBanner>

      {/* Detailed Service Cards */}
      <section className="py-20 border-b border-outline-variant bg-surface">
        <div className="max-w-7xl mx-auto px-6 flex flex-col gap-8">
          {SERVICES_DATA.map((service, index) => {
            const reverseOnDesktop = index % 2 === 1;
            return (
              <article
                key={service.id}
                className="bg-surface-container border border-outline-variant rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 transition-colors duration-150 ease-out hover:border-primary/60"
              >
                <div
                  className={`lg:col-span-5 h-64 lg:h-auto min-h-[280px] bg-surface-container-high overflow-hidden ${
                    reverseOnDesktop ? 'lg:order-2' : ''
                  }`}
                >
                  <img
                    src={service.image}
                    alt={service.alt}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover"
                  />
                </div>

                <div
                  className={`lg:col-span-7 p-8 md:p-10 flex flex-col justify-between gap-6 ${
                    reverseOnDesktop ? 'lg:order-1' : ''
                  }`}
                >
                  <div className="flex flex-col gap-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <span className="font-mono text-label-sm text-primary uppercase tracking-widest">
                        {service.tag}
                      </span>
                      <span className="font-mono text-label-sm text-on-surface-variant">
                        {service.focus}
                      </span>
                    </div>

                    <h2 className="font-headline text-headline-md text-on-surface uppercase">
                      {service.title}
                    </h2>

                    <p className="text-body-md text-on-surface-variant">
                      {service.details}
                    </p>

                    <ul className="grid grid-cols-1 gap-2.5 pt-2">
                      {service.benefits.map((benefit) => (
                        <li
                          key={benefit}
                          className="flex items-center gap-3 text-body-md text-on-surface"
                        >
                          <CheckCircle2
                            className="w-4 h-4 text-primary shrink-0"
                            aria-hidden="true"
                          />
                          <span>{benefit}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-4 border-t border-outline-variant flex flex-wrap items-center gap-4">
                    <Link
                      to="/plans"
                      className="inline-flex items-center justify-center gap-2 rounded-full bg-primary text-on-primary px-6 py-3 font-body text-label-md font-semibold uppercase tracking-wide hover:bg-on-primary-container transition-colors duration-150 ease-out"
                    >
                      <span>CHOOSE A PLAN</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Link>
                    <Link
                      to="/contact"
                      className="inline-flex items-center justify-center rounded-full bg-surface border border-outline-variant text-on-surface px-6 py-3 font-body text-label-md font-semibold uppercase tracking-wide hover:border-primary hover:text-primary transition-colors duration-150 ease-out"
                    >
                      ASK A TRAINER
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Included Amenities */}
      <section className="py-20 border-b border-outline-variant bg-surface-container-low">
        <div className="max-w-7xl mx-auto px-6">
          <div className="max-w-2xl mb-12 flex flex-col gap-3">
            <span className="font-mono text-label-md text-primary uppercase tracking-widest">
              INCLUDED WITH MEMBERSHIP
            </span>
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface uppercase">
              CLUB STANDARDS &amp; AMENITIES
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {INCLUDED_AMENITIES.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="bg-surface-container border border-outline-variant rounded-lg p-6 flex flex-col gap-3"
                >
                  <Icon className="w-6 h-6 text-primary" aria-hidden="true" />
                  <h3 className="font-title text-title-md text-on-surface">
                    {item.title}
                  </h3>
                  <p className="text-body-sm text-on-surface-variant">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="py-16 bg-surface">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex flex-col gap-2">
            <span className="font-mono text-label-sm text-primary uppercase tracking-widest">
              START YOUR JOURNEY
            </span>
            <h2 className="font-headline text-headline-md md:text-headline-lg text-on-surface uppercase">
              READY TO TRAIN WITH US?
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Link
              to="/register"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-primary text-on-primary px-7 py-3.5 font-body text-label-lg font-semibold uppercase tracking-wide hover:bg-on-primary-container transition-colors duration-150 ease-out"
            >
              <span>JOIN FITZONE</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <Link
              to="/about"
              className="inline-flex items-center justify-center rounded-full bg-surface-container border border-outline-variant text-on-surface px-7 py-3.5 font-body text-label-lg font-semibold uppercase tracking-wide hover:border-primary hover:text-primary transition-colors duration-150 ease-out"
            >
              ABOUT THE CLUB
            </Link>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
