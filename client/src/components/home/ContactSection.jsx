import { MapPin, Phone, Mail, Clock } from 'lucide-react';
import ContactForm from '../ContactForm';

export default function ContactSection() {
  return (
    <section id="contact" className="py-20 bg-surface-container-low">
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-5 flex flex-col gap-6">
          <span className="font-mono text-label-md text-primary uppercase tracking-widest">
            GET IN TOUCH
          </span>
          <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface uppercase">
            VISIT THE CLUB
          </h2>
          <p className="text-body-md text-on-surface-variant">
            Book a guided club tour, ask about corporate memberships, or connect with our head trainer.
          </p>

          <div className="flex flex-col gap-4 pt-2">
            <div className="flex items-start gap-4">
              <MapPin className="w-5 h-5 text-primary mt-0.5 shrink-0" aria-hidden="true" />
              <div>
                <div className="text-label-md text-on-surface">Club Address</div>
                <div className="text-body-md text-on-surface-variant">
                  42, 100 Feet Road, Indiranagar, Bengaluru 560038
                </div>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <Phone className="w-5 h-5 text-primary mt-0.5 shrink-0" aria-hidden="true" />
              <div>
                <div className="text-label-md text-on-surface">Phone</div>
                <div className="font-mono text-mono-md text-on-surface-variant tabular-nums">
                  +91 80 4123 9800
                </div>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <Mail className="w-5 h-5 text-primary mt-0.5 shrink-0" aria-hidden="true" />
              <div>
                <div className="text-label-md text-on-surface">Email</div>
                <div className="text-body-md text-on-surface-variant">
                  hello@fitzone.in
                </div>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <Clock className="w-5 h-5 text-primary mt-0.5 shrink-0" aria-hidden="true" />
              <div>
                <div className="text-label-md text-on-surface">Business Hours</div>
                <div className="text-body-md text-on-surface-variant">
                  24/7 Club Access · Coaches 5:00 AM – 11:00 PM Daily
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 bg-surface-container border border-outline-variant rounded-lg p-8">
          <ContactForm />
        </div>
      </div>
    </section>
  );
}
