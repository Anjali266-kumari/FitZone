import Membership from '../models/Membership.js';

const MS_PER_DAY = 1000 * 60 * 60 * 24;

export function computeRemainingDays(endDate, now = new Date()) {
  if (!endDate) return 0;
  const diff = new Date(endDate).getTime() - now.getTime();
  return Math.max(0, Math.ceil(diff / MS_PER_DAY));
}

export async function syncMembershipStatuses(userId = null, session = null) {
  const now = new Date();
  const baseFilter = userId ? { userId } : {};
  const opts = session ? { session } : {};

  await Membership.updateMany(
    { ...baseFilter, status: 'active', endDate: { $lte: now } },
    { $set: { status: 'expired' } },
    opts
  );

  await Membership.updateMany(
    {
      ...baseFilter,
      status: 'upcoming',
      startDate: { $lte: now },
      endDate: { $gt: now },
    },
    { $set: { status: 'active' } },
    opts
  );
}

export async function activateMembershipFromPayment({ payment, plan, session = null }) {
  const findExistingQuery = Membership.findOne({ paymentId: payment._id });
  if (session) findExistingQuery.session(session);
  const existing = await findExistingQuery;
  if (existing) {
    return existing;
  }

  await syncMembershipStatuses(payment.userId, session);

  const now = new Date();
  const latestQuery = Membership.findOne({
    userId: payment.userId,
    status: { $in: ['active', 'upcoming'] },
    endDate: { $gt: now },
  }).sort({ endDate: -1 });
  if (session) latestQuery.session(session);
  const latestMembership = await latestQuery;

  const startDate = latestMembership ? new Date(latestMembership.endDate) : now;
  const durationDays = Number(plan.durationDays);
  const endDate = new Date(startDate.getTime() + durationDays * MS_PER_DAY);
  const status = latestMembership ? 'upcoming' : 'active';

  const [created] = await Membership.create(
    [
      {
        userId: payment.userId,
        planId: plan._id,
        paymentId: payment._id,
        planSnapshot: {
          name: plan.name,
          price: plan.price,
          durationDays,
        },
        startDate,
        endDate,
        status,
      },
    ],
    session ? { session } : undefined
  );

  return created;
}
