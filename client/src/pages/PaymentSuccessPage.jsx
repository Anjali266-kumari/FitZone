import { Link, useLocation } from 'react-router-dom';
import { CheckCircle2, ArrowRight } from 'lucide-react';
import { formatDate, formatINR } from '../utils/formatters';

export default function PaymentSuccessPage() {
  const { state } = useLocation();
  const payment = state?.payment;
  const membership = state?.membership;
  const plan = state?.plan || membership?.planSnapshot;

  return (
    <div className="min-h-screen bg-surface text-on-surface font-body antialiased flex flex-col items-center justify-center p-6 selection:bg-primary selection:text-on-primary">
      <main className="w-full max-w-lg bg-surface-container border border-outline-variant rounded-xl p-8 sm:p-10 flex flex-col items-center text-center gap-6">
        <div className="w-20 h-20 rounded-full bg-primary-container border border-primary/50 flex items-center justify-center text-primary">
          <CheckCircle2 className="w-11 h-11" aria-hidden="true" />
        </div>

        <div className="flex flex-col gap-2">
          <span className="font-mono text-label-sm text-primary uppercase tracking-widest">
            RAZORPAY CONFIRMED
          </span>
          <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface uppercase">
            PAYMENT SUCCESSFUL!
          </h1>
          <p className="text-body-md text-on-surface-variant max-w-md">
            Your FitZone membership is now confirmed. Welcome to the zone—your digital pass is ready in your dashboard.
          </p>
        </div>

        <div className="w-full bg-surface-container-low border border-outline-variant rounded-lg p-6 flex flex-col gap-4 text-left">
          <div className="flex items-center justify-between gap-4 pb-3 border-b border-outline-variant">
            <span className="text-body-sm text-on-surface-variant">Membership Plan</span>
            <span className="font-title text-title-md text-on-surface">
              {plan ? `${plan.name} (${plan.durationDays} Days)` : 'FitZone Membership'}
            </span>
          </div>
          <div className="flex items-center justify-between gap-4 pb-3 border-b border-outline-variant">
            <span className="text-body-sm text-on-surface-variant">Transaction ID</span>
            <span className="font-mono text-body-md text-on-surface tabular-nums">
              {payment?.razorpayPaymentId || payment?.razorpayOrderId || 'Verified'}
            </span>
          </div>
          <div className="flex items-center justify-between gap-4 pb-3 border-b border-outline-variant">
            <span className="text-body-sm text-on-surface-variant">Payment Amount</span>
            <span className="font-mono text-title-lg text-primary tabular-nums">
              {payment?.amount ? `${formatINR(payment.amount)}.00` : plan?.price ? `${formatINR(plan.price)}.00` : '—'}
            </span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-body-sm text-on-surface-variant">
              Membership Expiry Date
            </span>
            <span className="font-mono text-body-md text-on-surface tabular-nums">
              {formatDate(membership?.endDate)}
            </span>
          </div>
        </div>

        <Link
          to="/dashboard"
          className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-primary text-on-primary px-6 py-4 font-body text-label-lg font-semibold uppercase tracking-wide hover:bg-on-primary-container transition-colors duration-150 ease-out"
        >
          <span>GO TO DASHBOARD</span>
          <ArrowRight className="w-5 h-5" aria-hidden="true" />
        </Link>
      </main>
    </div>
  );
}
