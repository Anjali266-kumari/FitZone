import { Link } from 'react-router-dom';
import {
  Target,
  Compass,
  Award,
  Dumbbell,
  Activity,
  Sparkles,
  Clock,
  MapPin,
  Phone,
  Mail,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import PublicLayout from '../layouts/PublicLayout';
import PageHeroBanner from '../components/PageHeroBanner';
import aboutFloorImg from '../assets/images/about-floor.webp';
import heroGymImg from '../assets/images/hero-gym.webp';

const CLUB_METRICS = [
  { value: '12+ YEARS', label: 'Coaching Excellence', highlight: true },
  { value: '28,000 SQ FT', label: 'Performance Floor', highlight: false },
  { value: '40+', label: 'Certified Trainers', highlight: false },
  { value: '15K+', label: 'Active Members', highlight: true },
];

const PHILOSOPHY_PILLARS = [
  {
    number: '01',
    title: 'Progressive Architecture',
    description:
      'Every rack, platform, and machine station is laid out for purposeful strength progression without peak-hour clutter.',
  },
  {
    number: '02',
    title: 'Biometric Precision',
    description:
      'Monthly InBody composition scans and strength benchmarks ensure your training decisions rest on measurable data.',
  },
  {
    number: '03',
    title: 'Guided Accountability',
    description:
      'Dedicated floor coaches stay accessible from 5 AM to 11 PM daily to refine lifting mechanics and keep you consistent.',
  },
];

const FACILITY_ZONES = [
  {
    icon: Dumbbell,
    title: 'Strength & Olympic Zone',
    description:
      'Competition racks, calibrated Eleiko plates, Olympic lifting platforms, and matte-black dumbbell bays up to 60 kg.',
  },
  {
    icon: Activity,
    title: 'Cardio & Conditioning Studio',
    description:
      'Curved non-motorized treadmills, Concept2 rowers, and assault air bikes built for Zone 2 endurance and HIIT.',
  },
  {
    icon: ShieldCheck,
    title: 'Turf & Functional Lane',
    description:
      'Dedicated indoor turf lane with sleds, kettlebell bays, and mobility stations for athletic speed and core stability.',
  },
  {
    icon: Sparkles,
    title: 'Climate & Recovery Suites',
    description:
      'HEPA-filtered climate control, continuously sanitized surfaces, and luxury locker and shower amenities.',
  },
];

const TRAINER_SPECIALTIES = [
  {
    role: 'Head Strength Coach',
    name: 'Coach Vikram',
    focus: 'Barbell Strength · Powerlifting Mechanics · 1RM Progression',
  },
  {
    role: 'Conditioning & Mobility Team',
    name: '40+ Accredited Specialists',
    focus: 'Hypertrophy · Metabolic Conditioning · Postural Recovery',
  },
];

export default function AboutPage() {
  return (
    <PublicLayout>
      <PageHeroBanner
        eyebrow="ABOUT FITZONE"
        title="MORE THAN A GYM. A LIFESTYLE."
        description="Built in Indiranagar, Bengaluru, FitZone unites competition-grade strength architecture, precision biometric tracking, and nationally accredited coaching under one roof."
      >
        <Link
          to="/register"
          className="inline-flex items-center justify-center gap-2 rounded-full bg-primary text-on-primary px-7 py-3.5 font-body text-label-lg font-semibold uppercase tracking-wide hover:bg-on-primary-container transition-colors duration-150 ease-out"
        >
          <span>JOIN FITZONE</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
        <Link
          to="/services"
          className="inline-flex items-center justify-center rounded-full bg-surface-container border border-outline-variant text-on-surface px-7 py-3.5 font-body text-label-lg font-semibold uppercase tracking-wide hover:border-primary hover:text-primary transition-colors duration-150 ease-out"
        >
          EXPLORE SERVICES
        </Link>
      </PageHeroBanner>

      {/* Introduction & History */}
      <section className="py-20 border-b border-outline-variant bg-surface">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6">
            <div className="relative rounded-xl overflow-hidden border border-outline-variant bg-surface-container">
              <img
                src={aboutFloorImg}
                alt="FitZone modern training floor with strength machines and turf lane"
                className="w-full h-[400px] object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-6 flex flex-col gap-6">
            <span className="font-mono text-label-md text-primary uppercase tracking-widest">
              OUR STORY
            </span>
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface uppercase">
              BUILT FOR FOCUSED PERFORMANCE
            </h2>
            <p className="text-body-lg text-on-surface-variant">
              Over 12+ years of coaching excellence, FitZone was founded to replace crowded commercial gyms and pushy sales floors with a disciplined training environment. Every square foot of our 28,000 sq ft club is intentionally engineered to eliminate distractions and fuel measurable progress.
            </p>
            <p className="text-body-md text-on-surface-variant">
              Whether you are stepping under a barbell for the first time or chasing new competition totals, our transparent memberships and online dashboard put your training journey completely in your hands.
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-outline-variant">
              {CLUB_METRICS.map((metric) => (
                <div key={metric.label}>
                  <div
                    className={`font-mono text-title-lg tabular-nums ${
                      metric.highlight ? 'text-primary' : 'text-on-surface'
                    }`}
                  >
                    {metric.value}
                  </div>
                  <div className="text-body-sm text-on-surface-variant mt-1">
                    {metric.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-20 border-b border-outline-variant bg-surface-container-low">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          <article className="bg-surface-container border border-outline-variant rounded-lg p-8 flex flex-col gap-4">
            <div className="w-11 h-11 rounded-md bg-primary-container border border-primary/40 flex items-center justify-center text-primary">
              <Target className="w-5 h-5" aria-hidden="true" />
            </div>
            <span className="font-mono text-label-sm text-primary uppercase tracking-widest">
              OUR MISSION
            </span>
            <h2 className="font-headline text-headline-md text-on-surface uppercase">
              DELIVER MEASURABLE STRENGTH
            </h2>
            <p className="text-body-md text-on-surface-variant">
              Empower every member with competition-grade equipment, honest coaching, and frictionless digital membership tools so consistency becomes second nature.
            </p>
          </article>

          <article className="bg-surface-container border border-outline-variant rounded-lg p-8 flex flex-col gap-4">
            <div className="w-11 h-11 rounded-md bg-primary-container border border-primary/40 flex items-center justify-center text-primary">
              <Compass className="w-5 h-5" aria-hidden="true" />
            </div>
            <span className="font-mono text-label-sm text-primary uppercase tracking-widest">
              OUR VISION
            </span>
            <h2 className="font-headline text-headline-md text-on-surface uppercase">
              SET THE BENCHMARK FOR URBAN CLUBS
            </h2>
            <p className="text-body-md text-on-surface-variant">
              Build an inclusive yet uncompromising athletic community where beginners and seasoned lifters train side by side in a spotless, purpose-driven space.
            </p>
          </article>
        </div>
      </section>

      {/* Training Philosophy */}
      <section className="py-20 border-b border-outline-variant bg-surface">
        <div className="max-w-7xl mx-auto px-6">
          <div className="max-w-2xl mb-12 flex flex-col gap-3">
            <span className="font-mono text-label-md text-primary uppercase tracking-widest">
              TRAINING PHILOSOPHY
            </span>
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface uppercase">
              DISCIPLINE OVER GUESSWORK
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {PHILOSOPHY_PILLARS.map((pillar) => (
              <div
                key={pillar.number}
                className="bg-surface-container border border-outline-variant rounded-lg p-7 flex flex-col gap-3"
              >
                <span className="font-mono text-title-lg text-primary tabular-nums">
                  {pillar.number}
                </span>
                <h3 className="font-title text-title-lg text-on-surface">
                  {pillar.title}
                </h3>
                <p className="text-body-md text-on-surface-variant">
                  {pillar.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Facilities & Equipment */}
      <section className="py-20 border-b border-outline-variant bg-surface-container-low">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center mb-12">
            <div className="lg:col-span-7 flex flex-col gap-3">
              <span className="font-mono text-label-md text-primary uppercase tracking-widest">
                FACILITIES &amp; EQUIPMENT
              </span>
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface uppercase">
                28,000 SQ FT OF PRO-GRADE ZONES
              </h2>
              <p className="text-body-md text-on-surface-variant max-w-2xl">
                Every training zone is maintained to competition spec and kept climate-controlled with HEPA air filtration.
              </p>
            </div>
            <div className="lg:col-span-5 rounded-xl overflow-hidden border border-outline-variant h-48">
              <img
                src={heroGymImg}
                alt="FitZone Olympic squat racks and main training floor"
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {FACILITY_ZONES.map((zone) => {
              const Icon = zone.icon;
              return (
                <article
                  key={zone.title}
                  className="bg-surface-container border border-outline-variant rounded-lg p-6 flex flex-col gap-3 hover:border-primary/60 transition-colors duration-150 ease-out"
                >
                  <Icon className="w-6 h-6 text-primary" aria-hidden="true" />
                  <h3 className="font-title text-title-md text-on-surface">
                    {zone.title}
                  </h3>
                  <p className="text-body-sm text-on-surface-variant">
                    {zone.description}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Trainers & Operating Hours */}
      <section className="py-20 border-b border-outline-variant bg-surface">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-7 bg-surface-container border border-outline-variant rounded-lg p-8 flex flex-col justify-between gap-6">
            <div className="flex flex-col gap-3">
              <span className="font-mono text-label-md text-primary uppercase tracking-widest">
                COACHING ROSTER
              </span>
              <h2 className="font-headline text-headline-md text-on-surface uppercase">
                CERTIFIED TRAINERS ON THE FLOOR
              </h2>
              <p className="text-body-md text-on-surface-variant">
                Our team of 40+ nationally accredited strength, conditioning, and mobility specialists leads assessments, form checks, and custom workout splits without high-pressure sales tactics.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {TRAINER_SPECIALTIES.map((trainer) => (
                <div
                  key={trainer.name}
                  className="bg-surface-container-low border border-outline-variant rounded-md p-5 flex flex-col gap-2"
                >
                  <div className="flex items-center gap-2 text-primary">
                    <Award className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span className="font-mono text-label-sm uppercase tracking-wider">
                      {trainer.role}
                    </span>
                  </div>
                  <div className="font-title text-title-md text-on-surface">
                    {trainer.name}
                  </div>
                  <p className="text-body-sm text-on-surface-variant">
                    {trainer.focus}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 bg-surface-container border border-outline-variant rounded-lg p-8 flex flex-col justify-between gap-6">
            <div className="flex flex-col gap-4">
              <span className="font-mono text-label-md text-primary uppercase tracking-widest">
                CLUB HOURS &amp; LOCATION
              </span>
              <h2 className="font-headline text-headline-md text-on-surface uppercase">
                VISIT FITZONE
              </h2>

              <div className="flex flex-col gap-4 pt-2">
                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-primary shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <div className="text-label-md text-on-surface">Operating Hours</div>
                    <div className="text-body-sm text-on-surface-variant">
                      24/7 Club Access · Floor Coaches 5:00 AM – 11:00 PM Daily
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-primary shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <div className="text-label-md text-on-surface">Club Address</div>
                    <div className="text-body-sm text-on-surface-variant">
                      42, 100 Feet Road, Indiranagar, Bengaluru 560038
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="w-5 h-5 text-primary shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <div className="text-label-md text-on-surface">Phone</div>
                    <div className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                      +91 80 4123 9800
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Mail className="w-5 h-5 text-primary shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <div className="text-label-md text-on-surface">Email</div>
                    <div className="text-body-sm text-on-surface-variant">
                      hello@fitzone.in
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <Link
              to="/contact"
              className="w-full inline-flex items-center justify-center rounded-full bg-surface border border-outline-variant text-on-surface px-6 py-3.5 font-body text-label-lg font-semibold uppercase tracking-wide hover:border-primary hover:text-primary transition-colors duration-150 ease-out"
            >
              BOOK A CLUB TOUR
            </Link>
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="py-16 bg-surface-container-low">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex flex-col gap-2">
            <span className="font-mono text-label-sm text-primary uppercase tracking-widest">
              READY TO START
            </span>
            <h2 className="font-headline text-headline-md md:text-headline-lg text-on-surface uppercase">
              STEP INTO YOUR ZONE TODAY
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Link
              to="/plans"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-primary text-on-primary px-7 py-3.5 font-body text-label-lg font-semibold uppercase tracking-wide hover:bg-on-primary-container transition-colors duration-150 ease-out"
            >
              <span>EXPLORE PLANS</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
