import { useEffect, useState } from 'react';
import PlanCard from '../PlanCard';
import { getActivePlans } from '../../services/planService';
import { formatINR } from '../../utils/formatters';

const FALLBACK_PLANS = [
  {
    name: 'MONTHLY PLAN',
    accessLabel: '30 DAYS ACCESS',
    price: '₹999',
    durationDays: 30,
    highlighted: false,
    features: [
      'Gym access for 30 days',
      'Standard equipment access',
      'Basic workout guidance',
    ],
  },
  {
    name: 'HALF-YEARLY PLAN',
    accessLabel: '180 DAYS ACCESS',
    price: '₹4,999',
    durationDays: 180,
    badge: 'MOST POPULAR',
    highlighted: true,
    features: [
      'Gym access for 180 days',
      'Workout guidance',
      'Personal fitness assessment',
      'Progress tracking',
    ],
  },
  {
    name: 'YEARLY PLAN',
    accessLabel: '365 DAYS ACCESS',
    price: '₹8,999',
    durationDays: 365,
    badge: 'BEST VALUE',
    highlighted: false,
    features: [
      'Gym access for 365 days',
      'Workout guidance',
      'Fitness assessment',
      'Priority trainer support',
    ],
  },
];

export default function MembershipPlansSection() {
  const [plans, setPlans] = useState(FALLBACK_PLANS);

  useEffect(() => {
    let active = true;
    getActivePlans()
      .then((res) => {
        const apiPlans = res?.data?.plans;
        if (!active || !Array.isArray(apiPlans) || apiPlans.length === 0) return;
        setPlans(
          apiPlans.map((plan) => ({
            id: plan._id,
            name: plan.name.toUpperCase(),
            accessLabel: `${plan.durationDays} DAYS ACCESS`,
            price: formatINR(plan.price),
            durationDays: plan.durationDays,
            badge: plan.badgeText || (plan.isPopular ? 'MOST POPULAR' : ''),
            highlighted: Boolean(plan.isPopular),
            features: plan.features || [],
          }))
        );
      })
      .catch(() => {
        // Keep initial fallback plans if API is unreachable
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <section
      id="memberships"
      className="py-20 border-b border-outline-variant bg-surface-container-low"
    >
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center max-w-2xl mx-auto mb-14 flex flex-col gap-3">
          <span className="font-mono text-label-md text-primary uppercase tracking-widest">
            MEMBERSHIP PLANS
          </span>
          <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface uppercase">
            SIMPLE, TRANSPARENT PRICING
          </h2>
          <p className="text-body-md text-on-surface-variant">
            Zero hidden joining fees. Choose the duration that fits your training commitment.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
          {plans.map((plan) => (
            <PlanCard key={plan.id || plan.name} {...plan} to="/plans" />
          ))}
        </div>
      </div>
    </section>
  );
}
