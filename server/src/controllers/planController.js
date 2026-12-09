import MembershipPlan from '../models/MembershipPlan.js';
import { isValidObjectId } from '../utils/sanitize.js';

export async function getActivePlans(req, res, next) {
  try {
    const plans = await MembershipPlan.find({ isActive: true }).sort({
      displayOrder: 1,
      durationDays: 1,
    });

    return res.status(200).json({
      success: true,
      message: 'Active membership plans retrieved.',
      data: { plans },
    });
  } catch (error) {
    return next(error);
  }
}

export async function getActivePlanById(req, res, next) {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid plan ID format.',
      });
    }

    const plan = await MembershipPlan.findOne({ _id: req.params.id, isActive: true });
    if (!plan) {
      return res.status(404).json({
        success: false,
        message: 'Membership plan not found.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Membership plan retrieved.',
      data: { plan },
    });
  } catch (error) {
    return next(error);
  }
}
