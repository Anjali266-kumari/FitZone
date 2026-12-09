import {
  ShieldCheck,
  Settings,
  CalendarCheck,
  BarChart3,
  Sparkles,
} from 'lucide-react';

const STANDARDS = [
  {
    icon: ShieldCheck,
    title: 'Professional Trainers',
    description: 'Dedicated floor coaches on-site from 5 AM to 11 PM daily.',
  },
  {
    icon: Settings,
    title: 'Modern Equipment',
    description: 'Biomechanically tuned machines maintained to competition spec.',
  },
  {
    icon: CalendarCheck,
    title: 'Flexible Memberships',
    description: 'Transparent 30, 180, and 365-day plans with instant Razorpay checkout.',
  },
  {
    icon: BarChart3,
    title: 'Personalized Guidance',
    description: 'Custom fitness assessments and tracked strength progression.',
  },
  {
    icon: Sparkles,
    title: 'Clean Environment',
    description: 'HEPA-filtered climate control, sanitized zones, and luxury locker rooms.',
  },
];

export default function WhyChooseSection() {
  return (
    <section className="py-20 border-b border-outline-variant bg-surface">
      <div className="max-w-7xl mx-auto px-6">
        <div className="max-w-2xl mb-12 flex flex-col gap-3">
          <span className="font-mono text-label-md text-primary uppercase tracking-widest">
            THE FITZONE STANDARD
          </span>
          <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface uppercase">
            WHY CHOOSE FITZONE
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          {STANDARDS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="bg-surface-container border border-outline-variant rounded-lg p-6 flex flex-col gap-3 transition-colors duration-150 ease-out hover:border-primary/60"
              >
                <Icon className="w-7 h-7 text-primary" aria-hidden="true" />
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
  );
}
