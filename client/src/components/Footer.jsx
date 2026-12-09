import { Link } from 'react-router-dom';
import { Dumbbell, Camera, PlayCircle, Share2 } from 'lucide-react';

const QUICK_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'Services', to: '/services' },
  { label: 'Memberships', to: '/plans' },
  { label: 'Contact', to: '/contact' },
];

const FOOTER_SERVICES = [
  'Personal Training',
  'Strength Training',
  'Cardio Training',
  'Workout Planning',
];

export default function Footer() {
  return (
    <footer className="bg-surface border-t border-outline-variant py-14">
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-10 pb-10 border-b border-outline-variant">
        <div className="md:col-span-2 flex flex-col gap-4">
          <Link to="/" className="flex items-center gap-3 self-start">
            <div className="w-9 h-9 rounded-sm bg-primary flex items-center justify-center text-on-primary">
              <Dumbbell className="w-5 h-5" strokeWidth={2.5} aria-hidden="true" />
            </div>
            <span className="font-headline text-title-lg tracking-wider text-on-surface">
              FITZONE
            </span>
          </Link>
          <p className="text-body-md text-on-surface-variant max-w-sm">
            YOUR FITNESS. YOUR JOURNEY. YOUR ZONE. Premium strength, conditioning, and membership platform.
          </p>
        </div>

        <div className="flex flex-col gap-3">
          <h3 className="text-label-md text-on-surface uppercase tracking-wider">
            Quick Links
          </h3>
          {QUICK_LINKS.map((link) => (
            <Link
              key={link.label}
              to={link.to}
              className="text-body-md text-on-surface-variant hover:text-primary transition-colors duration-150 ease-out"
            >
              {link.label}
            </Link>
          ))}
        </div>

        <div className="flex flex-col gap-3">
          <h3 className="text-label-md text-on-surface uppercase tracking-wider">
            Services
          </h3>
          {FOOTER_SERVICES.map((service) => (
            <Link
              key={service}
              to="/services"
              className="text-body-md text-on-surface-variant hover:text-primary transition-colors duration-150 ease-out"
            >
              {service}
            </Link>
          ))}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <p className="text-body-sm text-on-surface-variant">
          © 2026 FitZone Fitness Pvt. Ltd. All rights reserved.
        </p>
        <div className="flex items-center gap-4">
          <Link
            to="/contact"
            aria-label="Instagram"
            className="w-9 h-9 rounded-full bg-surface-container border border-outline-variant flex items-center justify-center text-on-surface-variant hover:text-primary hover:border-primary transition-colors duration-150 ease-out"
          >
            <Camera className="w-4 h-4" aria-hidden="true" />
          </Link>
          <Link
            to="/contact"
            aria-label="YouTube"
            className="w-9 h-9 rounded-full bg-surface-container border border-outline-variant flex items-center justify-center text-on-surface-variant hover:text-primary hover:border-primary transition-colors duration-150 ease-out"
          >
            <PlayCircle className="w-4 h-4" aria-hidden="true" />
          </Link>
          <Link
            to="/contact"
            aria-label="Share"
            className="w-9 h-9 rounded-full bg-surface-container border border-outline-variant flex items-center justify-center text-on-surface-variant hover:text-primary hover:border-primary transition-colors duration-150 ease-out"
          >
            <Share2 className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </footer>
  );
}
