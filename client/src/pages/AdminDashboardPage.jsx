import { useCallback, useEffect, useState } from 'react';
import {
  LayoutDashboard,
  Users,
  Layers,
  CreditCard,
  Wallet,
  Plus,
  BadgeCheck,
  Clock,
  TrendingUp,
  Search,
  AlertCircle,
  X,
  Loader2,
} from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import {
  getAdminStats,
  getAdminUsers,
  toggleAdminUserStatus,
  getAdminPlans,
  createAdminPlan,
  updateAdminPlan,
  toggleAdminPlan,
  getAdminMemberships,
  getAdminPayments,
} from '../services/adminService';
import { formatDate, formatINR } from '../utils/formatters';

const ADMIN_NAV_ITEMS = [
  { label: 'Dashboard', to: '/admin#overview', icon: LayoutDashboard },
  { label: 'Users', to: '/admin#users-management', icon: Users },
  { label: 'Membership Plans', to: '/admin#plan-management', icon: Layers },
  { label: 'Memberships', to: '/admin#registrations', icon: CreditCard },
  { label: 'Payments', to: '/admin#payments-management', icon: Wallet },
];

const EMPTY_PLAN_FORM = {
  name: '',
  description: '',
  price: '',
  durationDays: '',
  featuresText: '',
  badgeText: '',
  isPopular: false,
  displayOrder: 0,
};

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [plans, setPlans] = useState([]);
  const [users, setUsers] = useState([]);
  const [memberships, setMemberships] = useState([]);
  const [payments, setPayments] = useState([]);

  const [userSearch, setUserSearch] = useState('');
  const [userStatusFilter, setUserStatusFilter] = useState('all');
  const [membershipStatusFilter, setMembershipStatusFilter] = useState('all');
  const [paymentStatusFilter, setPaymentStatusFilter] = useState('all');

  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  // Plan Modal State
  const [planModalOpen, setPlanModalOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState(null);
  const [planForm, setPlanForm] = useState(EMPTY_PLAN_FORM);
  const [planSaving, setPlanSaving] = useState(false);
  const [planModalError, setPlanModalError] = useState('');

  // User Details Modal
  const [selectedUser, setSelectedUser] = useState(null);

  const loadDashboardData = useCallback(async () => {
    try {
      const [statsRes, plansRes, usersRes, memRes, payRes] = await Promise.all([
        getAdminStats(),
        getAdminPlans(),
        getAdminUsers({
          search: userSearch || undefined,
          status: userStatusFilter !== 'all' ? userStatusFilter : undefined,
        }),
        getAdminMemberships({
          status: membershipStatusFilter !== 'all' ? membershipStatusFilter : undefined,
        }),
        getAdminPayments({
          status: paymentStatusFilter !== 'all' ? paymentStatusFilter : undefined,
        }),
      ]);

      setStats(statsRes?.data || null);
      setPlans(plansRes?.data?.plans || []);
      setUsers(usersRes?.data?.users || []);
      setMemberships(memRes?.data?.memberships || []);
      setPayments(payRes?.data?.payments || []);
      setErrorMsg('');
    } catch (err) {
      setErrorMsg(
        err?.response?.data?.message || 'Unable to load admin dashboard data.'
      );
    } finally {
      setLoading(false);
    }
  }, [userSearch, userStatusFilter, membershipStatusFilter, paymentStatusFilter]);

  useEffect(() => {
    let active = true;
    Promise.all([
      getAdminStats(),
      getAdminPlans(),
      getAdminUsers({
        search: userSearch || undefined,
        status: userStatusFilter !== 'all' ? userStatusFilter : undefined,
      }),
      getAdminMemberships({
        status: membershipStatusFilter !== 'all' ? membershipStatusFilter : undefined,
      }),
      getAdminPayments({
        status: paymentStatusFilter !== 'all' ? paymentStatusFilter : undefined,
      }),
    ])
      .then(([statsRes, plansRes, usersRes, memRes, payRes]) => {
        if (!active) return;
        setStats(statsRes?.data || null);
        setPlans(plansRes?.data?.plans || []);
        setUsers(usersRes?.data?.users || []);
        setMemberships(memRes?.data?.memberships || []);
        setPayments(payRes?.data?.payments || []);
        setErrorMsg('');
      })
      .catch((err) => {
        if (!active) return;
        setErrorMsg(
          err?.response?.data?.message || 'Unable to load admin dashboard data.'
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [userSearch, userStatusFilter, membershipStatusFilter, paymentStatusFilter]);

  const openAddPlanModal = () => {
    setEditingPlan(null);
    setPlanForm(EMPTY_PLAN_FORM);
    setPlanModalError('');
    setPlanModalOpen(true);
  };

  const openEditPlanModal = (plan) => {
    setEditingPlan(plan);
    setPlanForm({
      name: plan.name || '',
      description: plan.description || '',
      price: String(plan.price || ''),
      durationDays: String(plan.durationDays || ''),
      featuresText: (plan.features || []).join('\n'),
      badgeText: plan.badgeText || '',
      isPopular: Boolean(plan.isPopular),
      displayOrder: plan.displayOrder ?? 0,
    });
    setPlanModalError('');
    setPlanModalOpen(true);
  };

  const handleSavePlan = async (e) => {
    e.preventDefault();
    if (planSaving) return;

    const payload = {
      name: planForm.name.trim(),
      description: planForm.description.trim(),
      price: Number(planForm.price),
      durationDays: Number(planForm.durationDays),
      features: planForm.featuresText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean),
      badgeText: planForm.badgeText.trim(),
      isPopular: planForm.isPopular,
      displayOrder: Number(planForm.displayOrder) || 0,
    };

    if (
      !payload.name ||
      !payload.description ||
      !Number.isFinite(payload.price) ||
      payload.price < 1 ||
      !Number.isInteger(payload.durationDays) ||
      payload.durationDays < 1
    ) {
      setPlanModalError(
        'Provide a valid name, description, positive price, and whole-number duration.'
      );
      return;
    }

    setPlanSaving(true);
    setPlanModalError('');

    try {
      if (editingPlan) {
        await updateAdminPlan(editingPlan._id, payload);
      } else {
        await createAdminPlan(payload);
      }
      setPlanModalOpen(false);
      await loadDashboardData();
    } catch (err) {
      setPlanModalError(
        err?.response?.data?.message || 'Unable to save membership plan.'
      );
    } finally {
      setPlanSaving(false);
    }
  };

  const handleTogglePlan = async (planId) => {
    try {
      await toggleAdminPlan(planId);
      await loadDashboardData();
    } catch (err) {
      setErrorMsg(err?.response?.data?.message || 'Unable to toggle plan status.');
    }
  };

  const handleToggleUserStatus = async (userId) => {
    try {
      await toggleAdminUserStatus(userId);
      await loadDashboardData();
    } catch (err) {
      setErrorMsg(err?.response?.data?.message || 'Unable to update user status.');
    }
  };

  const monthlyRevenue = stats?.monthlyRevenue || [];
  const maxMonthlyRev = Math.max(1, ...monthlyRevenue.map((m) => m.revenue));
  const planDistribution = stats?.planDistribution || [];

  return (
    <DashboardLayout navItems={ADMIN_NAV_ITEMS} roleLabel="ADMIN">
      {/* Header */}
      <header
        id="overview"
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div>
          <span className="font-mono text-label-sm text-primary uppercase tracking-widest">
            CLUB OPERATIONS
          </span>
          <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface uppercase mt-1">
            ADMIN DASHBOARD
          </h1>
        </div>
        <button
          type="button"
          onClick={openAddPlanModal}
          className="inline-flex self-start items-center gap-2 rounded-full bg-primary text-on-primary px-6 py-3 font-body text-label-lg font-semibold uppercase tracking-wide hover:bg-on-primary-container transition-colors duration-150 ease-out cursor-pointer"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>ADD MEMBERSHIP PLAN</span>
        </button>
      </header>

      {errorMsg && (
        <div
          role="alert"
          className="rounded-lg bg-error-container border border-error/40 text-on-error-container p-4 flex items-center gap-3"
        >
          <AlertCircle className="w-5 h-5 text-error shrink-0" aria-hidden="true" />
          <span className="text-body-md">{errorMsg}</span>
        </div>
      )}

      {/* 4 KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <article className="bg-surface-container border border-outline-variant rounded-lg p-6 flex flex-col gap-2">
          <div className="flex items-center justify-between text-on-surface-variant">
            <span className="text-label-md uppercase tracking-wider">Total Users</span>
            <Users className="w-5 h-5 text-primary" aria-hidden="true" />
          </div>
          <div className="font-mono text-headline-lg text-on-surface tabular-nums">
            {loading ? '—' : stats?.totalUsers ?? 0}
          </div>
          <div className="text-body-sm text-on-surface-variant">Registered members</div>
        </article>

        <article className="bg-surface-container border border-outline-variant rounded-lg p-6 flex flex-col gap-2">
          <div className="flex items-center justify-between text-on-surface-variant">
            <span className="text-label-md uppercase tracking-wider">
              Active Memberships
            </span>
            <BadgeCheck className="w-5 h-5 text-primary" aria-hidden="true" />
          </div>
          <div className="font-mono text-headline-lg text-primary tabular-nums">
            {loading ? '—' : stats?.activeMemberships ?? 0}
          </div>
          <div className="text-body-sm text-on-surface-variant">Currently valid</div>
        </article>

        <article className="bg-surface-container border border-outline-variant rounded-lg p-6 flex flex-col gap-2">
          <div className="flex items-center justify-between text-on-surface-variant">
            <span className="text-label-md uppercase tracking-wider">
              Expired Memberships
            </span>
            <Clock className="w-5 h-5 text-error" aria-hidden="true" />
          </div>
          <div className="font-mono text-headline-lg text-on-surface tabular-nums">
            {loading ? '—' : stats?.expiredMemberships ?? 0}
          </div>
          <div className="text-body-sm text-error">Eligible for renewal</div>
        </article>

        <article className="bg-surface-container border border-outline-variant rounded-lg p-6 flex flex-col gap-2">
          <div className="flex items-center justify-between text-on-surface-variant">
            <span className="text-label-md uppercase tracking-wider">Total Revenue</span>
            <TrendingUp className="w-5 h-5 text-primary" aria-hidden="true" />
          </div>
          <div className="font-mono text-headline-lg text-primary tabular-nums">
            {loading ? '—' : formatINR(stats?.totalRevenue ?? 0)}
          </div>
          <div className="text-body-sm text-on-surface-variant">Razorpay captured</div>
        </article>
      </section>

      {/* Analytics Charts Row */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-surface-container border border-outline-variant rounded-lg p-6 flex flex-col justify-between gap-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-title text-title-lg text-on-surface">
                Revenue Overview
              </h2>
              <p className="text-body-sm text-on-surface-variant">
                Monthly Razorpay collections (INR)
              </p>
            </div>
            <span className="font-mono text-label-md text-primary">LAST 6 MONTHS</span>
          </div>

          <div className="grid grid-cols-6 gap-2 sm:gap-4 items-end h-44 pt-4">
            {monthlyRevenue.map((month, idx) => {
              const pct = month.revenue > 0 ? Math.max(12, Math.round((month.revenue / maxMonthlyRev) * 100)) : 8;
              const isLatest = idx === monthlyRevenue.length - 1;
              return (
                <div
                  key={`${month.label}-${month.year}`}
                  className="flex flex-col items-center gap-2 h-full justify-end"
                >
                  <span className="font-mono text-label-sm text-on-surface-variant tabular-nums">
                    {formatINR(month.revenue)}
                  </span>
                  <div
                    className={`w-full rounded-sm ${
                      isLatest ? 'bg-primary' : month.revenue > 0 ? 'bg-primary/70' : 'bg-surface-container-high'
                    }`}
                    style={{ height: `${pct}%` }}
                  />
                  <span
                    className={`font-mono text-label-sm ${
                      isLatest ? 'text-primary' : 'text-on-surface-variant'
                    }`}
                  >
                    {month.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 bg-surface-container border border-outline-variant rounded-lg p-6 flex flex-col justify-between gap-6">
          <div>
            <h2 className="font-title text-title-lg text-on-surface">
              Membership Distribution
            </h2>
            <p className="text-body-sm text-on-surface-variant">
              Active members by plan tier
            </p>
          </div>

          {planDistribution.length === 0 ? (
            <div className="text-body-md text-on-surface-variant py-8">
              No active memberships yet.
            </div>
          ) : (
            <div className="flex flex-col gap-5">
              {planDistribution.map((tier) => (
                <div key={tier.name} className="flex flex-col gap-2">
                  <div className="flex items-center justify-between text-body-md">
                    <span className="text-on-surface">
                      {tier.name} ({formatINR(tier.price)})
                    </span>
                    <span className="font-mono text-primary tabular-nums">
                      {tier.percentage}% · {tier.count}
                    </span>
                  </div>
                  <div className="w-full h-3 rounded-full bg-surface-container-high overflow-hidden">
                    <div
                      className="h-full bg-primary rounded-full"
                      style={{ width: `${tier.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Membership Plan Management */}
      <section id="plan-management" className="flex flex-col gap-4">
        <h2 className="font-headline text-headline-md text-on-surface uppercase">
          MEMBERSHIP PLAN MANAGEMENT
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {plans.map((plan) => (
            <div
              key={plan._id}
              className="bg-surface-container border border-outline-variant rounded-lg p-6 flex flex-col justify-between gap-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-title text-title-lg text-on-surface">
                    {plan.name}
                  </h3>
                  <div className="font-mono text-headline-md text-primary tabular-nums mt-1">
                    {formatINR(plan.price)}{' '}
                    <span className="text-body-sm text-on-surface-variant">
                      / {plan.durationDays}d
                    </span>
                  </div>
                </div>
                <span
                  className={`inline-flex rounded-full px-3 py-1 text-label-sm uppercase border ${
                    plan.isActive
                      ? 'bg-primary-container text-on-primary-container border-primary/40'
                      : 'bg-error-container text-on-error-container border-error/40'
                  }`}
                >
                  {plan.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>

              <div className="flex items-center gap-3 pt-2 border-t border-outline-variant">
                <button
                  type="button"
                  onClick={() => openEditPlanModal(plan)}
                  className="text-label-md text-on-surface hover:text-primary cursor-pointer"
                >
                  Edit Plan
                </button>
                <span className="text-outline-variant">·</span>
                <button
                  type="button"
                  onClick={() => handleTogglePlan(plan._id)}
                  className={`text-label-md cursor-pointer ${
                    plan.isActive
                      ? 'text-on-surface-variant hover:text-error'
                      : 'text-primary hover:underline'
                  }`}
                >
                  {plan.isActive ? 'Deactivate' : 'Activate'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Users Management */}
      <section id="users-management" className="flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h2 className="font-headline text-headline-md text-on-surface uppercase">
            USERS MANAGEMENT
          </h2>
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex items-center">
              <Search
                className="w-4 h-4 absolute left-3.5 text-on-surface-variant pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder="Search members..."
                className="rounded-full bg-surface-container border border-outline-variant text-on-surface placeholder-on-surface-variant pl-10 pr-4 py-2 text-body-md focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </div>
            <select
              aria-label="Filter users by account status"
              value={userStatusFilter}
              onChange={(e) => setUserStatusFilter(e.target.value)}
              className="rounded-full bg-surface-container border border-outline-variant text-on-surface px-4 py-2 text-body-md focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            >
              <option value="all">All Accounts</option>
              <option value="active">Active</option>
              <option value="inactive">Deactivated</option>
            </select>
          </div>
        </div>

        <div className="w-full overflow-x-auto bg-surface-container border border-outline-variant rounded-lg">
          {users.length === 0 ? (
            <div className="p-8 text-center text-body-md text-on-surface-variant">
              No registered users match your filter.
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-outline-variant bg-surface-container-low">
                  <th className="px-5 py-3.5 text-on-surface-variant uppercase tracking-wider text-label-md whitespace-nowrap">
                    Member
                  </th>
                  <th className="px-5 py-3.5 text-on-surface-variant uppercase tracking-wider text-label-md whitespace-nowrap">
                    Phone
                  </th>
                  <th className="px-5 py-3.5 text-on-surface-variant uppercase tracking-wider text-label-md whitespace-nowrap">
                    Latest Plan
                  </th>
                  <th className="px-5 py-3.5 text-on-surface-variant uppercase tracking-wider text-label-md whitespace-nowrap">
                    Account
                  </th>
                  <th className="px-5 py-3.5 text-on-surface-variant uppercase tracking-wider text-label-md whitespace-nowrap">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-surface-container-high">
                    <td className="px-5 py-4 text-on-surface font-medium whitespace-nowrap">
                      {u.name}
                      <span className="block text-body-sm text-on-surface-variant font-normal">
                        {u.email}
                      </span>
                    </td>
                    <td className="px-5 py-4 font-mono text-on-surface-variant tabular-nums whitespace-nowrap">
                      {u.phone}
                    </td>
                    <td className="px-5 py-4 text-on-surface whitespace-nowrap">
                      {u.latestMembership
                        ? `${u.latestMembership.planName} (${u.latestMembership.status})`
                        : 'No Plan'}
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-label-sm uppercase border ${
                          u.isActive
                            ? 'bg-primary-container text-on-primary-container border-primary/40'
                            : 'bg-error-container text-on-error-container border-error/40'
                        }`}
                      >
                        {u.isActive ? 'Active' : 'Blocked'}
                      </span>
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setSelectedUser(u)}
                        className="text-label-md text-primary hover:underline cursor-pointer"
                      >
                        View Details
                      </button>
                      <span className="text-outline-variant">·</span>
                      <button
                        type="button"
                        onClick={() => handleToggleUserStatus(u.id)}
                        className="text-label-md text-on-surface-variant hover:text-error cursor-pointer"
                      >
                        {u.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>

      {/* All Memberships */}
      <section id="registrations" className="flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h2 className="font-headline text-headline-md text-on-surface uppercase">
            ALL MEMBERSHIPS
          </h2>
          <select
            aria-label="Filter memberships by status"
            value={membershipStatusFilter}
            onChange={(e) => setMembershipStatusFilter(e.target.value)}
            className="rounded-full bg-surface-container border border-outline-variant text-on-surface px-4 py-2 text-body-md focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none self-start"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active</option>
            <option value="upcoming">Upcoming</option>
            <option value="expired">Expired</option>
          </select>
        </div>

        <div className="w-full overflow-x-auto bg-surface-container border border-outline-variant rounded-lg">
          {memberships.length === 0 ? (
            <div className="p-8 text-center text-body-md text-on-surface-variant">
              No memberships found.
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-outline-variant bg-surface-container-low">
                  <th className="px-5 py-3.5 text-on-surface-variant uppercase tracking-wider text-label-md whitespace-nowrap">
                    Member
                  </th>
                  <th className="px-5 py-3.5 text-on-surface-variant uppercase tracking-wider text-label-md whitespace-nowrap">
                    Plan
                  </th>
                  <th className="px-5 py-3.5 text-on-surface-variant uppercase tracking-wider text-label-md whitespace-nowrap">
                    Start Date
                  </th>
                  <th className="px-5 py-3.5 text-on-surface-variant uppercase tracking-wider text-label-md whitespace-nowrap">
                    Expiry Date
                  </th>
                  <th className="px-5 py-3.5 text-on-surface-variant uppercase tracking-wider text-label-md whitespace-nowrap">
                    Remaining
                  </th>
                  <th className="px-5 py-3.5 text-on-surface-variant uppercase tracking-wider text-label-md whitespace-nowrap">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {memberships.map((m) => (
                  <tr key={m._id} className="hover:bg-surface-container-high">
                    <td className="px-5 py-4 text-on-surface whitespace-nowrap">
                      {m.userId?.name || 'Member'}
                      <span className="block text-body-sm text-on-surface-variant">
                        {m.userId?.email}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-on-surface whitespace-nowrap">
                      {m.planSnapshot?.name}
                    </td>
                    <td className="px-5 py-4 font-mono text-on-surface-variant tabular-nums whitespace-nowrap">
                      {formatDate(m.startDate)}
                    </td>
                    <td className="px-5 py-4 font-mono text-on-surface-variant tabular-nums whitespace-nowrap">
                      {formatDate(m.endDate)}
                    </td>
                    <td className="px-5 py-4 font-mono text-primary tabular-nums whitespace-nowrap">
                      {m.remainingDays} Days
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-label-sm uppercase border ${
                          m.status === 'active'
                            ? 'bg-primary-container text-on-primary-container border-primary/40'
                            : m.status === 'upcoming'
                              ? 'bg-surface-container-high text-warning border-warning/40'
                              : 'bg-error-container text-on-error-container border-error/40'
                        }`}
                      >
                        {m.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>

      {/* Payment Management */}
      <section id="payments-management" className="flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h2 className="font-headline text-headline-md text-on-surface uppercase">
            PAYMENT MANAGEMENT
          </h2>
          <select
            aria-label="Filter payments by status"
            value={paymentStatusFilter}
            onChange={(e) => setPaymentStatusFilter(e.target.value)}
            className="rounded-full bg-surface-container border border-outline-variant text-on-surface px-4 py-2 text-body-md focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none self-start"
          >
            <option value="all">All Payments</option>
            <option value="captured">Captured</option>
            <option value="created">Pending</option>
            <option value="failed">Failed</option>
          </select>
        </div>

        <div className="w-full overflow-x-auto bg-surface-container border border-outline-variant rounded-lg">
          {payments.length === 0 ? (
            <div className="p-8 text-center text-body-md text-on-surface-variant">
              No payment records found.
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-outline-variant bg-surface-container-low">
                  <th className="px-5 py-3.5 text-on-surface-variant uppercase tracking-wider text-label-md whitespace-nowrap">
                    Transaction ID
                  </th>
                  <th className="px-5 py-3.5 text-on-surface-variant uppercase tracking-wider text-label-md whitespace-nowrap">
                    Customer Name
                  </th>
                  <th className="px-5 py-3.5 text-on-surface-variant uppercase tracking-wider text-label-md whitespace-nowrap">
                    Membership Plan
                  </th>
                  <th className="px-5 py-3.5 text-on-surface-variant uppercase tracking-wider text-label-md whitespace-nowrap">
                    Amount
                  </th>
                  <th className="px-5 py-3.5 text-on-surface-variant uppercase tracking-wider text-label-md whitespace-nowrap">
                    Status
                  </th>
                  <th className="px-5 py-3.5 text-on-surface-variant uppercase tracking-wider text-label-md whitespace-nowrap">
                    Payment Date
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {payments.map((p) => (
                  <tr key={p._id} className="hover:bg-surface-container-high">
                    <td className="px-5 py-4 font-mono text-on-surface tabular-nums whitespace-nowrap">
                      {p.razorpayPaymentId || p.razorpayOrderId}
                    </td>
                    <td className="px-5 py-4 text-on-surface whitespace-nowrap">
                      {p.userId?.name || 'Member'}
                    </td>
                    <td className="px-5 py-4 text-on-surface-variant whitespace-nowrap">
                      {p.planId?.name || 'Plan'}
                    </td>
                    <td className="px-5 py-4 font-mono text-primary tabular-nums whitespace-nowrap">
                      {formatINR(p.amount)}
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-label-sm uppercase border ${
                          p.status === 'captured'
                            ? 'bg-primary-container text-on-primary-container border-primary/40'
                            : p.status === 'failed'
                              ? 'bg-error-container text-on-error-container border-error/40'
                              : 'bg-surface-container-high text-warning border-warning/40'
                        }`}
                      >
                        {p.status}
                      </span>
                    </td>
                    <td className="px-5 py-4 font-mono text-on-surface-variant tabular-nums whitespace-nowrap">
                      {formatDate(p.verifiedAt || p.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>

      {/* Add / Edit Plan Modal */}
      {planModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={editingPlan ? 'Edit Membership Plan' : 'Add Membership Plan'}
        >
          <div className="w-full max-w-lg bg-surface-container border border-outline-variant rounded-xl p-6 sm:p-8 flex flex-col gap-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-md text-on-surface uppercase">
                {editingPlan ? 'EDIT MEMBERSHIP PLAN' : 'ADD MEMBERSHIP PLAN'}
              </h2>
              <button
                type="button"
                onClick={() => setPlanModalOpen(false)}
                aria-label="Close modal"
                className="w-9 h-9 rounded-full bg-surface border border-outline-variant flex items-center justify-center text-on-surface-variant hover:text-primary cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {planModalError && (
              <div className="rounded-md bg-error-container border border-error/40 text-on-error-container p-3 text-body-sm">
                {planModalError}
              </div>
            )}

            <form onSubmit={handleSavePlan} className="flex flex-col gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="text-label-md text-on-surface">Plan Name</span>
                <input
                  type="text"
                  value={planForm.name}
                  onChange={(e) => setPlanForm((p) => ({ ...p, name: e.target.value }))}
                  required
                  className="rounded-md bg-surface-container-low border border-outline-variant text-on-surface px-4 py-2.5 text-body-md focus:border-primary focus:outline-none"
                />
              </label>

              <div className="grid grid-cols-2 gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className="text-label-md text-on-surface">Price (INR)</span>
                  <input
                    type="number"
                    min="1"
                    value={planForm.price}
                    onChange={(e) => setPlanForm((p) => ({ ...p, price: e.target.value }))}
                    required
                    className="rounded-md bg-surface-container-low border border-outline-variant text-on-surface px-4 py-2.5 text-body-md focus:border-primary focus:outline-none"
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="text-label-md text-on-surface">Duration (Days)</span>
                  <input
                    type="number"
                    min="1"
                    value={planForm.durationDays}
                    onChange={(e) =>
                      setPlanForm((p) => ({ ...p, durationDays: e.target.value }))
                    }
                    required
                    className="rounded-md bg-surface-container-low border border-outline-variant text-on-surface px-4 py-2.5 text-body-md focus:border-primary focus:outline-none"
                  />
                </label>
              </div>

              <label className="flex flex-col gap-1.5">
                <span className="text-label-md text-on-surface">Description</span>
                <textarea
                  rows={2}
                  value={planForm.description}
                  onChange={(e) =>
                    setPlanForm((p) => ({ ...p, description: e.target.value }))
                  }
                  required
                  className="rounded-md bg-surface-container-low border border-outline-variant text-on-surface px-4 py-2.5 text-body-md focus:border-primary focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-label-md text-on-surface">
                  Features (One per line)
                </span>
                <textarea
                  rows={3}
                  value={planForm.featuresText}
                  onChange={(e) =>
                    setPlanForm((p) => ({ ...p, featuresText: e.target.value }))
                  }
                  className="rounded-md bg-surface-container-low border border-outline-variant text-on-surface px-4 py-2.5 text-body-md focus:border-primary focus:outline-none"
                />
              </label>

              <div className="grid grid-cols-2 gap-4 items-center">
                <label className="flex flex-col gap-1.5">
                  <span className="text-label-md text-on-surface">Badge Label</span>
                  <input
                    type="text"
                    placeholder="MOST POPULAR"
                    value={planForm.badgeText}
                    onChange={(e) =>
                      setPlanForm((p) => ({ ...p, badgeText: e.target.value }))
                    }
                    className="rounded-md bg-surface-container-low border border-outline-variant text-on-surface px-4 py-2.5 text-body-md focus:border-primary focus:outline-none"
                  />
                </label>
                <label className="inline-flex items-center gap-2.5 pt-6 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={planForm.isPopular}
                    onChange={(e) =>
                      setPlanForm((p) => ({ ...p, isPopular: e.target.checked }))
                    }
                    className="rounded-sm bg-surface-container-low border-outline-variant text-primary focus:ring-primary"
                  />
                  <span className="text-body-md text-on-surface">Highlight card</span>
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setPlanModalOpen(false)}
                  className="rounded-full bg-surface border border-outline-variant text-on-surface px-5 py-2.5 text-label-md uppercase cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={planSaving}
                  className="inline-flex items-center gap-2 rounded-full bg-primary text-on-primary px-6 py-2.5 text-label-md font-semibold uppercase hover:bg-on-primary-container disabled:opacity-60 cursor-pointer"
                >
                  {planSaving && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>{editingPlan ? 'Save Plan' : 'Create Plan'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* User Details Modal */}
      {selectedUser && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Member Details"
        >
          <div className="w-full max-w-md bg-surface-container border border-outline-variant rounded-xl p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-sm text-on-surface uppercase">
                MEMBER DETAILS
              </h2>
              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                aria-label="Close member details"
                className="w-9 h-9 rounded-full bg-surface border border-outline-variant flex items-center justify-center text-on-surface-variant hover:text-primary cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex flex-col gap-3 text-body-md border-t border-outline-variant pt-4">
              <div>
                <span className="text-on-surface-variant text-body-sm block">Name</span>
                <span className="text-on-surface font-medium">{selectedUser.name}</span>
              </div>
              <div>
                <span className="text-on-surface-variant text-body-sm block">Email</span>
                <span className="text-on-surface">{selectedUser.email}</span>
              </div>
              <div>
                <span className="text-on-surface-variant text-body-sm block">Phone</span>
                <span className="font-mono text-on-surface tabular-nums">
                  {selectedUser.phone}
                </span>
              </div>
              <div>
                <span className="text-on-surface-variant text-body-sm block">
                  Joined Date
                </span>
                <span className="font-mono text-on-surface tabular-nums">
                  {formatDate(selectedUser.createdAt)}
                </span>
              </div>
              <div>
                <span className="text-on-surface-variant text-body-sm block">
                  Latest Membership
                </span>
                <span className="text-primary">
                  {selectedUser.latestMembership
                    ? `${selectedUser.latestMembership.planName} (${selectedUser.latestMembership.status}, expires ${formatDate(selectedUser.latestMembership.endDate)})`
                    : 'No membership purchased'}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
