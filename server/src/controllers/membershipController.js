import Membership from '../models/Membership.js';
import { computeRemainingDays, syncMembershipStatuses } from '../services/membershipService.js';

export async function getCurrentMembership(req, res, next) {
  try {
    await syncMembershipStatuses(req.user._id);
    const now = new Date();

    const activeMembership = await Membership.findOne({
      userId: req.user._id,
      status: 'active',
      endDate: { $gt: now },
    })
      .populate('planId', 'name slug description features durationDays price')
      .populate('paymentId', 'razorpayPaymentId razorpayOrderId amount status verifiedAt')
      .sort({ endDate: 1 });

    const upcomingMemberships = await Membership.find({
      userId: req.user._id,
      status: 'upcoming',
      endDate: { $gt: now },
    })
      .populate('planId', 'name slug description features durationDays price')
      .sort({ startDate: 1 });

    const latestExpired = !activeMembership
      ? await Membership.findOne({ userId: req.user._id, status: 'expired' })
          .populate('planId', 'name slug')
          .sort({ endDate: -1 })
      : null;

    const remainingDays = activeMembership
      ? computeRemainingDays(activeMembership.endDate, now)
      : 0;

    const queuedDays = upcomingMemberships.reduce(
      (sum, item) => sum + (item.planSnapshot?.durationDays || 0),
      0
    );

    return res.status(200).json({
      success: true,
      message: 'Current membership status retrieved.',
      data: {
        currentMembership: activeMembership,
        upcomingMemberships,
        latestExpired,
        remainingDays,
        queuedDays,
      },
    });
  } catch (error) {
    return next(error);
  }
}

export async function getMyMemberships(req, res, next) {
  try {
    await syncMembershipStatuses(req.user._id);

    const memberships = await Membership.find({ userId: req.user._id })
      .populate('planId', 'name slug description features')
      .populate('paymentId', 'razorpayPaymentId razorpayOrderId amount status verifiedAt')
      .sort({ startDate: -1, createdAt: -1 });

    const now = new Date();
    const enriched = memberships.map((item) => ({
      ...item.toObject(),
      remainingDays:
        item.status === 'active' ? computeRemainingDays(item.endDate, now) : 0,
    }));

    return res.status(200).json({
      success: true,
      message: 'Membership history retrieved.',
      data: { memberships: enriched },
    });
  } catch (error) {
    return next(error);
  }
}
