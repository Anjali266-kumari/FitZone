import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { SERVICES_DATA } from '../../data/servicesData';

export default function ServicesSection() {
  return (
    <section
      id="services"
      className="py-20 border-b border-outline-variant bg-surface-container-low"
    >
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl flex flex-col gap-3">
            <span className="font-mono text-label-md text-primary uppercase tracking-widest">
              TRAINING PROGRAMS
            </span>
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface uppercase">
              ENGINEERED FOR EVERY GOAL
            </h2>
          </div>
          <div className="flex flex-col items-start md:items-end gap-3 max-w-md">
            <p className="text-body-md text-on-surface-variant md:text-right">
              Six specialized training disciplines led by dedicated coaches and supported by pro-grade facilities.
            </p>
            <Link
              to="/services"
              className="inline-flex items-center gap-2 text-label-md text-primary uppercase tracking-wider hover:underline"
            >
              <span>Explore All Services</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
          {SERVICES_DATA.map((service) => (
            <article
              key={service.id}
              className="group h-full bg-surface-container border border-outline-variant rounded-lg overflow-hidden flex flex-col transition-colors duration-150 ease-out hover:border-primary"
            >
              <div className="overflow-hidden h-48 bg-surface-container-high">
                <img
                  src={service.image}
                  alt={service.alt}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-105"
                />
              </div>
              <div className="p-6 flex flex-col gap-2 flex-1">
                <h3 className="font-title text-title-lg text-on-surface">
                  {service.title}
                </h3>
                <p className="text-body-md text-on-surface-variant">
                  {service.summary}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
