import { Link } from 'react-router-dom';
import { Award, Dumbbell, ArrowRight } from 'lucide-react';
import aboutFloorImg from '../../assets/images/about-floor.webp';

const ABOUT_HIGHLIGHTS = [
  {
    icon: Award,
    title: 'Certified Trainers',
    description:
      'Nationally accredited strength, conditioning, and mobility specialists.',
  },
  {
    icon: Dumbbell,
    title: 'Olympic Equipment',
    description:
      'Calibrated Eleiko plates, competition racks, and smart cardio consoles.',
  },
];

export default function AboutSection() {
  return (
    <section id="about" className="py-20 border-b border-outline-variant bg-surface">
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-6">
          <div className="relative rounded-xl overflow-hidden border border-outline-variant bg-surface-container">
            <img
              src={aboutFloorImg}
              alt="FitZone modern training floor with strength machines and turf lane"
              loading="lazy"
              decoding="async"
              className="w-full h-[420px] object-cover"
            />
            <div className="absolute bottom-4 left-4 right-4 bg-surface/90 backdrop-blur-sm border border-outline-variant rounded-lg p-4 flex items-center justify-between gap-4">
              <div>
                <div className="font-mono text-title-lg text-primary tabular-nums">
                  12+ YEARS
                </div>
                <div className="text-body-sm text-on-surface-variant">
                  Coaching Excellence
                </div>
              </div>
              <div className="h-8 w-px bg-outline-variant" />
              <div>
                <div className="font-mono text-title-lg text-on-surface tabular-nums">
                  28,000 SQ FT
                </div>
                <div className="text-body-sm text-on-surface-variant">
                  Performance Floor
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 flex flex-col gap-6">
          <span className="font-mono text-label-md text-primary uppercase tracking-widest">
            ABOUT FITZONE
          </span>
          <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface uppercase text-balance">
            MORE THAN A GYM. A LIFESTYLE.
          </h2>
          <p className="text-body-lg text-on-surface-variant text-pretty">
            FitZone combines competition-grade strength architecture, precision biometric tracking, and elite coaching under one roof. Every square foot is engineered to eliminate distractions and fuel measurable progress.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            {ABOUT_HIGHLIGHTS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="bg-surface-container border border-outline-variant rounded-lg p-5 flex items-start gap-4 transition-colors duration-150 ease-out hover:border-primary/60"
                >
                  <Icon
                    className="w-7 h-7 text-primary shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <h3 className="font-title text-title-md text-on-surface mb-1">
                      {item.title}
                    </h3>
                    <p className="text-body-sm text-on-surface-variant">
                      {item.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pt-1">
            <Link
              to="/about"
              className="inline-flex items-center gap-2 text-label-md text-primary uppercase tracking-wider hover:underline"
            >
              <span>Learn More About FitZone</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
