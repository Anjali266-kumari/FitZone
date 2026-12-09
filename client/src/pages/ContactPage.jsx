import { MapPin, Phone, Mail, Clock } from 'lucide-react';
import PublicLayout from '../layouts/PublicLayout';
import PageHeroBanner from '../components/PageHeroBanner';
import ContactForm from '../components/ContactForm';

const CONTACT_DETAILS = [
  {
    icon: MapPin,
    label: 'Club Address',
    value: '42, 100 Feet Road, Indiranagar, Bengaluru 560038',
    mono: false,
  },
  {
    icon: Phone,
    label: 'Phone',
    value: '+91 80 4123 9800',
    mono: true,
  },
  {
    icon: Mail,
    label: 'Email',
    value: 'hello@fitzone.in',
    mono: false,
  },
  {
    icon: Clock,
    label: 'Business Hours',
    value: '24/7 Club Access · Front Desk & Floor Coaches 5:00 AM – 11:00 PM Daily',
    mono: false,
  },
];

export default function ContactPage() {
  return (
    <PublicLayout>
      <PageHeroBanner
        eyebrow="GET IN TOUCH"
        title="VISIT OR MESSAGE FITZONE"
        description="Book a guided club tour, ask about memberships, or connect directly with our Indiranagar coaching team."
      />

      <section className="py-20 bg-surface">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Contact Details Column */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            <div className="bg-surface-container border border-outline-variant rounded-xl p-8 flex flex-col gap-6">
              <div className="flex flex-col gap-2">
                <span className="font-mono text-label-sm text-primary uppercase tracking-widest">
                  CLUB INFORMATION
                </span>
                <h2 className="font-headline text-headline-md text-on-surface uppercase">
                  INDIRANAGAR FLAGSHIP
                </h2>
                <p className="text-body-md text-on-surface-variant">
                  Walk in during front desk hours or send us a message using the inquiry form.
                </p>
              </div>

              <div className="flex flex-col gap-5 pt-2 border-t border-outline-variant">
                {CONTACT_DETAILS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.label} className="flex items-start gap-4">
                      <div className="w-10 h-10 rounded-md bg-surface-container-low border border-outline-variant flex items-center justify-center text-primary shrink-0">
                        <Icon className="w-5 h-5" aria-hidden="true" />
                      </div>
                      <div>
                        <div className="text-label-md text-on-surface">{item.label}</div>
                        <div
                          className={`text-body-md text-on-surface-variant mt-0.5 ${
                            item.mono ? 'font-mono tabular-nums' : ''
                          }`}
                        >
                          {item.value}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Contact Form Column */}
          <div className="lg:col-span-7 bg-surface-container border border-outline-variant rounded-xl p-8">
            <div className="mb-6 flex flex-col gap-1.5">
              <span className="font-mono text-label-sm text-primary uppercase tracking-widest">
                SEND AN INQUIRY
              </span>
              <h2 className="font-headline text-headline-md text-on-surface uppercase">
                DIRECT MESSAGE
              </h2>
            </div>

            <ContactForm />
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
