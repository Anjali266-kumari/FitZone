import { Star } from 'lucide-react';
import rohanImg from '../../assets/images/testimonial-rohan.webp';
import ananyaImg from '../../assets/images/testimonial-ananya.webp';
import kabirImg from '../../assets/images/testimonial-kabir.webp';

const TESTIMONIALS = [
  {
    name: 'Rohan Kulkarni',
    membership: 'Yearly Member',
    avatar: rohanImg,
    quote:
      '"The strength floor is spotless and never feels crowded even at 7 PM. My deadlift went from 110 kg to 165 kg in six months with Coach Vikram."',
  },
  {
    name: 'Ananya Nair',
    membership: 'Half-Yearly Member',
    avatar: ananyaImg,
    quote:
      '"Joining FitZone completely changed my morning routine. Having my fitness assessment and membership tracking online makes everything effortless."',
  },
  {
    name: 'Kabir Mehta',
    membership: 'Yearly Member',
    avatar: kabirImg,
    quote:
      '"Top-tier equipment, zero pushy sales tactics, and trainers who actually check your form. Worth every rupee of the annual plan."',
  },
];

export default function TestimonialsSection() {
  return (
    <section className="py-20 border-b border-outline-variant bg-surface">
      <div className="max-w-7xl mx-auto px-6">
        <div className="max-w-2xl mb-12 flex flex-col gap-3">
          <span className="font-mono text-label-md text-primary uppercase tracking-widest">
            MEMBER STORIES
          </span>
          <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface uppercase">
            BUILT IN THE ZONE
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {TESTIMONIALS.map((item) => (
            <article
              key={item.name}
              className="h-full bg-surface-container border border-outline-variant rounded-lg p-6 flex flex-col justify-between gap-6 transition-colors duration-150 ease-out hover:border-primary/60"
            >
              <div className="flex flex-col gap-4">
                <div
                  className="flex items-center gap-1 text-primary"
                  aria-label="5 out of 5 stars"
                >
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <Star
                      key={idx}
                      className="w-4 h-4 fill-primary text-primary"
                      aria-hidden="true"
                    />
                  ))}
                </div>
                <p className="text-body-md text-on-surface">{item.quote}</p>
              </div>

              <div className="flex items-center gap-3 pt-4 border-t border-outline-variant">
                <img
                  src={item.avatar}
                  alt={item.name}
                  loading="lazy"
                  decoding="async"
                  className="w-11 h-11 rounded-full object-cover border border-outline-variant"
                />
                <div>
                  <div className="font-title text-title-md text-on-surface">
                    {item.name}
                  </div>
                  <div className="text-body-sm text-on-surface-variant">
                    {item.membership}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
