import { Link, useLocation } from 'react-router-dom';
import { XCircle, RefreshCw } from 'lucide-react';

export default function PaymentFailedPage() {
  const { state } = useLocation();
  const reason = state?.reason;

  return (
    <div className="min-h-screen bg-surface text-on-surface font-body antialiased flex flex-col items-center justify-center p-6 selection:bg-primary selection:text-on-primary">
      <main className="w-full max-w-xl bg-surface-container border border-outline-variant rounded-xl p-8 sm:p-10 flex flex-col items-center text-center gap-6">
        <div className="w-20 h-20 rounded-full bg-error-container border border-error/40 flex items-center justify-center text-error">
          <XCircle className="w-11 h-11" aria-hidden="true" />
        </div>

        <div className="flex flex-col gap-2">
          <span className="font-mono text-label-sm text-error uppercase tracking-widest">
            TRANSACTION INCOMPLETE
          </span>
          <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface uppercase">
            PAYMENT FAILED
          </h1>
          <p className="text-body-md text-on-surface-variant max-w-md">
            {reason ||
              "We couldn't complete your payment due to a bank timeout or cancelled checkout. No membership was charged—if any amount was debited, it will automatically refund within 3–5 business days."}
          </p>
        </div>

        <div className="w-full flex flex-col sm:flex-row gap-3 pt-2">
          <Link
            to="/plans"
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-primary text-on-primary px-6 py-4 font-body text-label-lg font-semibold uppercase tracking-wide whitespace-nowrap hover:bg-on-primary-container transition-colors duration-150 ease-out"
          >
            <RefreshCw className="w-5 h-5" aria-hidden="true" />
            <span>TRY AGAIN</span>
          </Link>
          <Link
            to="/plans"
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-surface-container border border-outline-variant text-on-surface px-6 py-4 font-body text-label-lg font-semibold uppercase tracking-wide whitespace-nowrap hover:border-primary hover:text-primary transition-colors duration-150 ease-out"
          >
            <span>BACK TO MEMBERSHIPS</span>
          </Link>
        </div>
      </main>
    </div>
  );
}
