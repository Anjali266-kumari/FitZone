import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  RefreshCw,
  AlertCircle,
  Mail,
  Phone,
  Calendar,
} from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import PlanCard from '../components/PlanCard';
import { MEMBER_NAV_ITEMS } from '../data/memberNav';
import { useAuth } from '../hooks/useAuth';
import { getCurrentMembership } from '../services/membershipService';
import { getMyPayments } from '../services/paymentService';
import { getActivePlans } from '../services/planService';
import { formatDate, formatINR } from '../utils/formatters';
import { startRazorpayCheckout } from '../utils/razorpay';

export default function MemberDashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [membershipState, setMembershipState] = useState(null);
  const [payments, setPayments] = useState([]);
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [checkoutPlanId, setCheckoutPlanId] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    let active = true;
    Promise.all([getCurrentMembership(), getMyPayments(), getActivePlans()])
      .then(([mRes, pRes, planRes]) => {
        if (!active) return;
        setMembershipState(mRes?.data || null);
        setPayments(pRes?.data?.payments || []);
        setPlans(planRes?.data?.plans || []);
      })
      .catch((err) => {
        if (!active) return;
        setErrorMsg(
          err?.response?.data?.message || 'Unable to load your dashboard data right now.'
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const current = membershipState?.currentMembership;
  const upcoming = membershipState?.upcomingMemberships || [];
  const latestExpired = membershipState?.latestExpired;
  const remainingDays = membershipState?.remainingDays || 0;
  const queuedDays = membershipState?.queuedDays || 0;

  const firstName = (user?.name || 'Member').split(' ')[0].toUpperCase();
  const totalDays = current?.planSnapshot?.durationDays || 0;
  const elapsedDays = totalDays > 0 ? Math.max(0, totalDays - remainingDays) : 0;
  const progressPct =
    totalDays > 0 ? Math.min(100, Math.round((elapsedDays / totalDays) * 100)) : 0;

  const handlePurchasePlan = (planId) => {
    setErrorMsg('');
    startRazorpayCheckout({
      planId,
      navigate,
      onStart: () => setCheckoutPlanId(planId),
      onError: (msg) => setErrorMsg(msg),
      onFinally: () => setCheckoutPlanId(null),
    });
  };

  const renderStatusBadge = () => {
    if (current) {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-container text-on-primary-container border border-primary/40 px-3 py-1 text-label-sm uppercase tracking-wider">
          <span className="w-1.5 h-1.5 rounded-full bg-primary" aria-hidden="true" />
          Active
        </span>
      );
    }
    if (latestExpired) {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-error-container text-on-error-container border border-error/40 px-3 py-1 text-label-sm uppercase tracking-wider">
          Expired
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-container-high text-on-surface-variant border border-outline-variant px-3 py-1 text-label-sm uppercase tracking-wider">
        No Active Plan
      </span>
    );
  };

  const renderPaymentBadge = (status) => {
    if (status === 'captured') {
      return (
        <span className="inline-flex items-center rounded-full bg-primary-container text-on-primary-container border border-primary/40 px-3 py-1 text-label-sm uppercase">
          Captured
        </span>
      );
    }
    if (status === 'failed') {
      return (
        <span className="inline-flex items-center rounded-full bg-error-container text-on-error-container border border-error/40 px-3 py-1 text-label-sm uppercase">
          Failed
        </span>
      );
    }
    return (
      <span className="inline-flex items-center rounded-full bg-surface-container-high text-warning border border-warning/40 px-3 py-1 text-label-sm uppercase">
        Pending
      </span>
    );
  };

  return (
    <DashboardLayout navItems={MEMBER_NAV_ITEMS} roleLabel="MEMBER">
      {/* Welcome Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="font-mono text-label-sm text-primary uppercase tracking-widest">
            MEMBER DASHBOARD
          </span>
          <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface uppercase mt-1">
            WELCOME BACK, {firstName}
          </h1>
        </div>
        <Link
          to="/plans"
          className="inline-flex self-start items-center justify-center gap-2 rounded-full bg-primary text-on-primary px-6 py-3 font-body text-label-lg font-semibold uppercase tracking-wide hover:bg-on-primary-container transition-colors duration-150 ease-out"
        >
          <RefreshCw className="w-4 h-4" aria-hidden="true" />
          <span>{current ? 'EXTEND MEMBERSHIP' : 'BUY MEMBERSHIP'}</span>
        </Link>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="rounded-lg bg-error-container border border-error/40 text-on-error-container p-4 flex items-center gap-3"
        >
          <AlertCircle className="w-5 h-5 text-error shrink-0" aria-hidden="true" />
          <span className="text-body-md">{errorMsg}</span>
        </div>
      )}

      {/* Membership Status + Profile Overview Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Current Membership Card */}
        <section className="lg:col-span-7 bg-surface-container border border-primary/60 rounded-lg p-6 flex flex-col justify-between gap-6">
          {loading ? (
            <div className="h-44 animate-pulse bg-surface-container-low rounded-md" />
          ) : (
            <>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="text-label-md text-on-surface-variant uppercase tracking-wider">
                    Current Membership Plan
                  </span>
                  <h2 className="font-headline text-headline-md text-on-surface mt-1">
                    {current?.planSnapshot?.name?.toUpperCase() ||
                      latestExpired?.planSnapshot?.name?.toUpperCase() ||
                      'NO ACTIVE MEMBERSHIP'}
                  </h2>
                </div>
                {renderStatusBadge()}
              </div>

              <div className="grid grid-cols-3 gap-4 pt-4 border-t border-outline-variant">
                <div>
                  <div className="text-body-sm text-on-surface-variant">Start Date</div>
                  <div className="font-mono text-title-md text-on-surface tabular-nums mt-1">
                    {formatDate(current?.startDate || latestExpired?.startDate)}
                  </div>
                </div>
                <div>
                  <div className="text-body-sm text-on-surface-variant">Expiry Date</div>
                  <div className="font-mono text-title-md text-on-surface tabular-nums mt-1">
                    {formatDate(current?.endDate || latestExpired?.endDate)}
                  </div>
                </div>
                <div>
                  <div className="text-body-sm text-on-surface-variant">Remaining Days</div>
                  <div className="font-mono text-title-md text-primary tabular-nums mt-1">
                    {remainingDays} Days
                  </div>
                </div>
              </div>

              {current ? (
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between text-body-sm">
                    <span className="text-on-surface-variant">Cycle Progress</span>
                    <span className="font-mono text-on-surface tabular-nums">
                      {elapsedDays} / {totalDays} Days
                    </span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-surface-container-high overflow-hidden">
                    <div
                      className="h-full bg-primary rounded-full transition-all duration-300"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                  {upcoming.length > 0 && (
                    <div className="text-body-sm text-primary mt-1">
                      +{queuedDays} queued renewal days scheduled starting{' '}
                      {formatDate(upcoming[0].startDate)}.
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-body-md text-on-surface-variant">
                  Choose a membership plan below to unlock 24/7 FitZone club access and floor coaching.
                </p>
              )}
            </>
          )}
        </section>

        {/* User Profile Summary Card */}
        <section className="lg:col-span-5 bg-surface-container border border-outline-variant rounded-lg p-6 flex flex-col justify-between gap-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <span className="text-label-md text-on-surface-variant uppercase tracking-wider">
                Member Profile
              </span>
              <h2 className="font-headline text-headline-sm text-on-surface mt-1">
                {user?.name}
              </h2>
            </div>
            <Link
              to="/profile"
              className="text-label-md text-primary hover:underline shrink-0"
            >
              Edit Profile
            </Link>
          </div>

          <div className="flex flex-col gap-3 pt-4 border-t border-outline-variant">
            <div className="flex items-center gap-3 text-body-md text-on-surface-variant">
              <Mail className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
              <span className="truncate text-on-surface">{user?.email}</span>
            </div>
            <div className="flex items-center gap-3 text-body-md text-on-surface-variant">
              <Phone className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
              <span className="font-mono tabular-nums text-on-surface">
                {user?.phone}
              </span>
            </div>
            <div className="flex items-center gap-3 text-body-md text-on-surface-variant">
              <Calendar className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
              <span>Joined {formatDate(user?.createdAt)}</span>
            </div>
          </div>

          <Link
            to="/my-membership"
            className="w-full inline-flex items-center justify-center rounded-full bg-surface border border-outline-variant text-on-surface px-5 py-2.5 text-label-md font-semibold uppercase tracking-wide hover:border-primary hover:text-primary transition-colors duration-150 ease-out"
          >
            View Membership History
          </Link>
        </section>
      </div>

      {/* Purchase / Extend Plans */}
      {plans.length > 0 && (
        <section className="flex flex-col gap-4">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-headline text-headline-md text-on-surface uppercase">
              {current ? 'EXTEND YOUR MEMBERSHIP' : 'AVAILABLE MEMBERSHIP PLANS'}
            </h2>
            <Link to="/plans" className="text-label-md text-primary hover:underline">
              Compare plans
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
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
                ctaLabel={current ? 'EXTEND PLAN' : 'PURCHASE PLAN'}
                onSelect={() => handlePurchasePlan(plan._id)}
                loading={checkoutPlanId === plan._id}
              />
            ))}
          </div>
        </section>
      )}

      {/* Recent Payment History */}
      <section id="payment-history" className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="font-headline text-headline-md text-on-surface uppercase">
            RECENT PAYMENT HISTORY
          </h2>
          <Link to="/my-membership" className="text-label-md text-primary hover:underline">
            View memberships
          </Link>
        </div>

        <div className="w-full overflow-x-auto bg-surface-container border border-outline-variant rounded-lg">
          {payments.length === 0 ? (
            <div className="p-8 text-center text-body-md text-on-surface-variant">
              No payment transactions recorded yet.
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-outline-variant bg-surface-container-low">
                  <th
                    scope="col"
                    className="px-5 py-3.5 text-on-surface-variant uppercase tracking-wider whitespace-nowrap text-label-md"
                  >
                    Transaction ID
                  </th>
                  <th
                    scope="col"
                    className="px-5 py-3.5 text-on-surface-variant uppercase tracking-wider whitespace-nowrap text-label-md"
                  >
                    Plan
                  </th>
                  <th
                    scope="col"
                    className="px-5 py-3.5 text-on-surface-variant uppercase tracking-wider whitespace-nowrap text-label-md"
                  >
                    Amount
                  </th>
                  <th
                    scope="col"
                    className="px-5 py-3.5 text-on-surface-variant uppercase tracking-wider whitespace-nowrap text-label-md"
                  >
                    Date
                  </th>
                  <th
                    scope="col"
                    className="px-5 py-3.5 text-on-surface-variant uppercase tracking-wider whitespace-nowrap text-label-md"
                  >
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {payments.map((pay) => (
                  <tr
                    key={pay._id}
                    className="hover:bg-surface-container-high transition-colors duration-150 ease-out"
                  >
                    <td className="px-5 py-4 font-mono text-mono-sm text-on-surface tabular-nums whitespace-nowrap">
                      {pay.razorpayPaymentId || pay.razorpayOrderId}
                    </td>
                    <td className="px-5 py-4 text-body-md text-on-surface whitespace-nowrap">
                      {pay.planId?.name || 'Membership Plan'}
                    </td>
                    <td className="px-5 py-4 font-mono text-mono-md text-primary tabular-nums whitespace-nowrap">
                      {formatINR(pay.amount)}
                    </td>
                    <td className="px-5 py-4 font-mono text-body-md text-on-surface-variant tabular-nums whitespace-nowrap">
                      {formatDate(pay.verifiedAt || pay.createdAt)}
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap">
                      {renderPaymentBadge(pay.status)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>
    </DashboardLayout>
  );
}
