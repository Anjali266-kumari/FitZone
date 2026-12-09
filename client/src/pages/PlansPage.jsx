import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Check, AlertCircle, Sparkles } from 'lucide-react';
import PublicLayout from '../layouts/PublicLayout';
import PlanCard from '../components/PlanCard';
import { getActivePlans } from '../services/planService';
import { useAuth } from '../hooks/useAuth';
import { formatINR } from '../utils/formatters';
import { startRazorpayCheckout } from '../utils/razorpay';

const COMPARISON_ROWS = [
  {
    benefit: '24/7 Gym Floor Access',
    monthly: '30 Days',
    halfYearly: '180 Days',
    yearly: '365 Days',
  },
  {
    benefit: 'Standard & Olympic Equipment',
    monthly: true,
    halfYearly: true,
    yearly: true,
  },
  {
    benefit: 'Personal Fitness Assessment',
    monthly: false,
    halfYearly: true,
    yearly: true,
  },
  {
    benefit: 'Biometric Progress Tracking',
    monthly: false,
    halfYearly: true,
    yearly: true,
  },
  {
    benefit: 'Priority Trainer Support',
    monthly: false,
    halfYearly: false,
    yearly: true,
  },
];

export default function PlansPage() {
  const [plans, setPlans] = useState([]);
  const [loadingPlans, setLoadingPlans] = useState(true);
  const [checkoutPlanId, setCheckoutPlanId] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const selectedPlanId = location.state?.selectedPlanId;
  const resumedPlan = plans.find((plan) => plan._id === selectedPlanId);

  useEffect(() => {
    let active = true;
    getActivePlans()
      .then((res) => {
        if (!active) return;
        setPlans(res?.data?.plans || []);
      })
      .catch((err) => {
        if (!active) return;
        setErrorMsg(
          err?.response?.data?.message || 'Unable to load membership plans right now.'
        );
      })
      .finally(() => {
        if (active) setLoadingPlans(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleChoosePlan = (plan) => {
    setErrorMsg('');
    if (!isAuthenticated) {
      navigate('/login', {
        state: {
          from: '/plans',
          planId: plan._id,
          planName: plan.name,
          planPrice: plan.price,
        },
      });
      return;
    }

    startRazorpayCheckout({
      planId: plan._id,
      navigate,
      onStart: () => setCheckoutPlanId(plan._id),
      onError: (msg) => setErrorMsg(msg),
      onFinally: () => setCheckoutPlanId(null),
    });
  };

  const renderCell = (value, isHighlight = false) => {
    if (typeof value === 'string') {
      return (
        <span
          className={`font-mono tabular-nums ${
            isHighlight ? 'text-primary' : 'text-on-surface-variant'
          }`}
        >
          {value}
        </span>
      );
    }
    if (value) {
      return <Check className="w-5 h-5 text-primary" aria-label="Included" />;
    }
    return <span className="text-on-surface-variant">—</span>;
  };

  return (
    <PublicLayout>
      <div className="py-16">
        <div className="max-w-7xl mx-auto px-6 flex flex-col gap-16">
          {/* Page Header */}
          <div className="text-center max-w-2xl mx-auto flex flex-col gap-4">
            <span className="font-mono text-label-md text-primary uppercase tracking-widest">
              FITZONE MEMBERSHIPS
            </span>
            <h1 className="font-headline text-display-lg-mobile md:text-display-lg text-on-surface uppercase text-balance">
              CHOOSE YOUR FITNESS JOURNEY
            </h1>
            <p className="text-body-lg text-on-surface-variant">
              Instant activation with Razorpay. Upgrade or renew anytime from your member dashboard.
            </p>
          </div>

          {resumedPlan && isAuthenticated && (
            <div
              role="status"
              className="rounded-lg bg-primary-container/70 border border-primary/40 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 max-w-3xl mx-auto w-full"
            >
              <div className="flex items-start sm:items-center gap-3">
                <Sparkles className="w-5 h-5 text-primary shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
                <span className="text-body-md text-on-primary-container">
                  Ready to activate <strong className="text-on-surface">{resumedPlan.name}</strong>{' '}
                  ({formatINR(resumedPlan.price)})? Continue to Razorpay checkout.
                </span>
              </div>
              <button
                type="button"
                onClick={() => handleChoosePlan(resumedPlan)}
                disabled={checkoutPlanId === resumedPlan._id}
                className="inline-flex items-center justify-center rounded-full bg-primary text-on-primary px-5 py-2.5 font-body text-label-md font-semibold uppercase tracking-wide hover:bg-on-primary-container transition-colors duration-150 shrink-0 cursor-pointer disabled:opacity-60"
              >
                {checkoutPlanId === resumedPlan._id ? 'STARTING...' : 'PROCEED TO PAY'}
              </button>
            </div>
          )}

          {errorMsg && (
            <div
              role="alert"
              className="rounded-lg bg-error-container border border-error/40 text-on-error-container p-4 flex items-center gap-3 max-w-3xl mx-auto w-full"
            >
              <AlertCircle className="w-5 h-5 text-error shrink-0" aria-hidden="true" />
              <span className="text-body-md">{errorMsg}</span>
            </div>
          )}

          {/* Pricing Cards */}
          {loadingPlans ? (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="h-96 bg-surface-container border border-outline-variant rounded-lg p-8 animate-pulse"
                />
              ))}
            </div>
          ) : plans.length === 0 ? (
            <div className="bg-surface-container border border-outline-variant rounded-lg p-10 text-center text-on-surface-variant">
              No active membership plans are currently available. Please check back soon.
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
              {plans.map((plan) => (
                <PlanCard
                  key={plan._id}
                  name={plan.name.toUpperCase()}
                  accessLabel={`${plan.durationDays} DAYS ACCESS`}
                  price={formatINR(plan.price)}
                  durationDays={plan.durationDays}
                  features={plan.features || []}
                  badge={plan.badgeText || (plan.isPopular ? 'MOST POPULAR' : '')}
                  highlighted={Boolean(plan.isPopular)}
                  onSelect={() => handleChoosePlan(plan)}
                  loading={checkoutPlanId === plan._id}
                />
              ))}
            </div>
          )}

          {/* Plan Comparison Table */}
          <section className="flex flex-col gap-6">
            <div className="flex flex-col gap-2">
              <h2 className="font-headline text-headline-md text-on-surface uppercase">
                PLAN COMPARISON
              </h2>
              <p className="text-body-md text-on-surface-variant">
                Compare benefits across all three FitZone membership tiers.
              </p>
            </div>

            <div className="w-full overflow-x-auto bg-surface-container border border-outline-variant rounded-lg">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-outline-variant bg-surface-container-low">
                    <th
                      scope="col"
                      className="px-6 py-4 text-on-surface-variant uppercase tracking-wider whitespace-nowrap text-label-md"
                    >
                      Benefit
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-4 text-on-surface uppercase tracking-wider whitespace-nowrap text-label-md"
                    >
                      {plans[0] ? `${plans[0].name} (${formatINR(plans[0].price)})` : 'Monthly (₹999)'}
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-4 text-primary uppercase tracking-wider whitespace-nowrap text-label-md"
                    >
                      {plans[1] ? `${plans[1].name} (${formatINR(plans[1].price)})` : 'Half-Yearly (₹4,999)'}
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-4 text-on-surface uppercase tracking-wider whitespace-nowrap text-label-md"
                    >
                      {plans[2] ? `${plans[2].name} (${formatINR(plans[2].price)})` : 'Yearly (₹8,999)'}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant">
                  {COMPARISON_ROWS.map((row) => (
                    <tr key={row.benefit}>
                      <td className="px-6 py-4 text-on-surface text-body-md">
                        {row.benefit}
                      </td>
                      <td className="px-6 py-4">{renderCell(row.monthly)}</td>
                      <td className="px-6 py-4">{renderCell(row.halfYearly, true)}</td>
                      <td className="px-6 py-4">{renderCell(row.yearly)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </div>
    </PublicLayout>
  );
}
