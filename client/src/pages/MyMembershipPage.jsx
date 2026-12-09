import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, RefreshCw, AlertCircle } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import { MEMBER_NAV_ITEMS } from '../data/memberNav';
import { getCurrentMembership, getMyMemberships } from '../services/membershipService';
import { formatDate, formatINR } from '../utils/formatters';

export default function MyMembershipPage() {
  const [currentData, setCurrentData] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    let active = true;
    Promise.all([getCurrentMembership(), getMyMemberships()])
      .then(([currRes, histRes]) => {
        if (!active) return;
        setCurrentData(currRes?.data || null);
        setHistory(histRes?.data?.memberships || []);
      })
      .catch((err) => {
        if (!active) return;
        setErrorMsg(
          err?.response?.data?.message || 'Unable to load membership details.'
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const current = currentData?.currentMembership;
  const upcoming = currentData?.upcomingMemberships || [];
  const remainingDays = currentData?.remainingDays || 0;
  const displayMembership = current || currentData?.latestExpired;

  const renderStatusPill = (status) => {
    if (status === 'active') {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-container text-on-primary-container border border-primary/40 px-3 py-1 text-label-sm uppercase">
          Active
        </span>
      );
    }
    if (status === 'upcoming') {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-container-high text-warning border border-warning/40 px-3 py-1 text-label-sm uppercase">
          Upcoming
        </span>
      );
    }
    return (
      <span className="inline-flex items-center rounded-full bg-surface-container-high border border-outline-variant px-3 py-1 text-label-sm text-on-surface-variant uppercase">
        Expired
      </span>
    );
  };

  return (
    <DashboardLayout navItems={MEMBER_NAV_ITEMS} roleLabel="MEMBER">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="font-mono text-label-sm text-primary uppercase tracking-widest">
            MEMBERSHIP DETAILS
          </span>
          <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface uppercase mt-1">
            MY MEMBERSHIP
          </h1>
        </div>
        <Link
          to="/plans"
          className="inline-flex self-start items-center justify-center gap-2 rounded-full bg-primary text-on-primary px-6 py-3 font-body text-label-lg font-semibold uppercase tracking-wide hover:bg-on-primary-container transition-colors duration-150 ease-out"
        >
          <RefreshCw className="w-4 h-4" aria-hidden="true" />
          <span>RENEW MEMBERSHIP</span>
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

      {/* Current Membership Summary Card */}
      <section className="bg-surface-container border border-outline-variant rounded-lg p-8 flex flex-col gap-8">
        {loading ? (
          <div className="h-44 animate-pulse bg-surface-container-low rounded-md" />
        ) : !displayMembership ? (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-headline text-headline-md text-on-surface uppercase">
                NO MEMBERSHIP FOUND
              </h2>
              <p className="text-body-md text-on-surface-variant mt-1">
                You have not purchased a FitZone membership plan yet.
              </p>
            </div>
            <Link
              to="/plans"
              className="inline-flex items-center justify-center rounded-full bg-primary text-on-primary px-6 py-3 text-label-lg font-semibold uppercase"
            >
              Browse Plans
            </Link>
          </div>
        ) : (
          <>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-outline-variant">
              <div>
                <span className="text-label-md text-on-surface-variant uppercase tracking-wider">
                  {current ? 'Current Plan' : 'Last Plan'}
                </span>
                <h2 className="font-headline text-headline-md text-on-surface mt-1">
                  {displayMembership.planSnapshot?.name?.toUpperCase()}
                </h2>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-label-sm uppercase tracking-wider border ${
                    current
                      ? 'bg-primary-container text-on-primary-container border-primary/40'
                      : 'bg-error-container text-on-error-container border-error/40'
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      current ? 'bg-primary' : 'bg-error'
                    }`}
                    aria-hidden="true"
                  />
                  Membership: {current ? `Active (${remainingDays}d left)` : 'Expired'}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-container-high text-on-surface border border-outline-variant px-3.5 py-1.5 text-label-sm uppercase tracking-wider">
                  Payment: {displayMembership.paymentId?.status || 'Captured'}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div>
                <div className="text-body-sm text-on-surface-variant">Membership Price</div>
                <div className="font-mono text-headline-md text-primary tabular-nums mt-1">
                  {formatINR(displayMembership.planSnapshot?.price)}
                </div>
              </div>
              <div>
                <div className="text-body-sm text-on-surface-variant">Start Date</div>
                <div className="font-mono text-title-lg text-on-surface tabular-nums mt-1">
                  {formatDate(displayMembership.startDate)}
                </div>
              </div>
              <div>
                <div className="text-body-sm text-on-surface-variant">Expiry Date</div>
                <div className="font-mono text-title-lg text-on-surface tabular-nums mt-1">
                  {formatDate(displayMembership.endDate)}
                </div>
              </div>
              <div>
                <div className="text-body-sm text-on-surface-variant">Duration</div>
                <div className="font-mono text-title-lg text-on-surface tabular-nums mt-1">
                  {displayMembership.planSnapshot?.durationDays} Days
                </div>
              </div>
            </div>

            {Array.isArray(displayMembership.planId?.features) &&
              displayMembership.planId.features.length > 0 && (
                <div className="pt-6 border-t border-outline-variant flex flex-col gap-4">
                  <h3 className="font-title text-title-md text-on-surface uppercase tracking-wide">
                    Included Benefits
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {displayMembership.planId.features.map((feat) => (
                      <div
                        key={feat}
                        className="flex items-center gap-3 text-body-md text-on-surface"
                      >
                        <CheckCircle2
                          className="w-5 h-5 text-primary shrink-0"
                          aria-hidden="true"
                        />
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            {upcoming.length > 0 && (
              <div className="pt-4 border-t border-outline-variant text-body-md text-primary">
                Queued Renewal: {upcoming.length} upcoming plan(s) scheduled automatically after your current expiry date.
              </div>
            )}
          </>
        )}
      </section>

      {/* Membership History Table */}
      <section className="flex flex-col gap-4">
        <h2 className="font-headline text-headline-md text-on-surface uppercase">
          MEMBERSHIP HISTORY
        </h2>
        <div className="w-full overflow-x-auto bg-surface-container border border-outline-variant rounded-lg">
          {history.length === 0 ? (
            <div className="p-8 text-center text-body-md text-on-surface-variant">
              No membership records found.
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-outline-variant bg-surface-container-low">
                  <th
                    scope="col"
                    className="px-5 py-3.5 text-on-surface-variant uppercase tracking-wider text-label-md whitespace-nowrap"
                  >
                    Plan
                  </th>
                  <th
                    scope="col"
                    className="px-5 py-3.5 text-on-surface-variant uppercase tracking-wider text-label-md whitespace-nowrap"
                  >
                    Start Date
                  </th>
                  <th
                    scope="col"
                    className="px-5 py-3.5 text-on-surface-variant uppercase tracking-wider text-label-md whitespace-nowrap"
                  >
                    Expiry Date
                  </th>
                  <th
                    scope="col"
                    className="px-5 py-3.5 text-on-surface-variant uppercase tracking-wider text-label-md whitespace-nowrap"
                  >
                    Amount
                  </th>
                  <th
                    scope="col"
                    className="px-5 py-3.5 text-on-surface-variant uppercase tracking-wider text-label-md whitespace-nowrap"
                  >
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {history.map((item) => (
                  <tr key={item._id}>
                    <td className="px-5 py-4 text-on-surface whitespace-nowrap">
                      {item.planSnapshot?.name}
                    </td>
                    <td className="px-5 py-4 font-mono text-on-surface-variant tabular-nums whitespace-nowrap">
                      {formatDate(item.startDate)}
                    </td>
                    <td className="px-5 py-4 font-mono text-on-surface-variant tabular-nums whitespace-nowrap">
                      {formatDate(item.endDate)}
                    </td>
                    <td className="px-5 py-4 font-mono text-on-surface tabular-nums whitespace-nowrap">
                      {formatINR(item.planSnapshot?.price)}
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap">
                      {renderStatusPill(item.status)}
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
