import User from '../models/User.js';
import MembershipPlan from '../models/MembershipPlan.js';
import Membership from '../models/Membership.js';
import Payment from '../models/Payment.js';
import { computeRemainingDays, syncMembershipStatuses } from '../services/membershipService.js';
import { sanitizeUser } from '../utils/jwt.js';
import { escapeRegex, isValidObjectId, sanitizeString } from '../utils/sanitize.js';

function createSlug(name) {
  return String(name || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export async function getAdminStats(req, res, next) {
  try {
    await syncMembershipStatuses();
    const now = new Date();

    const [
      totalUsers,
      activeMemberships,
      expiredMemberships,
      revenueAgg,
      monthlyAgg,
      distributionAgg,
    ] = await Promise.all([
      User.countDocuments({ role: 'user' }),
      Membership.countDocuments({ status: 'active', endDate: { $gt: now } }),
      Membership.countDocuments({ status: 'expired' }),
      Payment.aggregate([
        { $match: { status: 'captured' } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
      Payment.aggregate([
        {
          $match: {
            status: 'captured',
            createdAt: {
              $gte: new Date(now.getFullYear(), now.getMonth() - 5, 1),
            },
          },
        },
        {
          $group: {
            _id: {
              year: { $year: '$createdAt' },
              month: { $month: '$createdAt' },
            },
            revenue: { $sum: '$amount' },
            count: { $sum: 1 },
          },
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
      ]),
      Membership.aggregate([
        { $match: { status: 'active', endDate: { $gt: now } } },
        {
          $group: {
            _id: '$planSnapshot.name',
            price: { $first: '$planSnapshot.price' },
            count: { $sum: 1 },
          },
        },
        { $sort: { count: -1 } },
      ]),
    ]);

    const totalRevenue = revenueAgg[0]?.total || 0;

    // Build continuous 6-month series
    const monthNames = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
    const monthlyRevenue = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const match = monthlyAgg.find(
        (m) => m._id.year === d.getFullYear() && m._id.month === d.getMonth() + 1
      );
      monthlyRevenue.push({
        label: monthNames[d.getMonth()],
        year: d.getFullYear(),
        revenue: match?.revenue || 0,
        count: match?.count || 0,
      });
    }

    const planDistribution = distributionAgg.map((item) => ({
      name: item._id || 'Plan',
      price: item.price || 0,
      count: item.count,
      percentage:
        activeMemberships > 0 ? Math.round((item.count / activeMemberships) * 100) : 0,
    }));

    return res.status(200).json({
      success: true,
      message: 'Admin statistics retrieved.',
      data: {
        totalUsers,
        totalRevenue,
        activeMemberships,
        expiredMemberships,
        monthlyRevenue,
        planDistribution,
      },
    });
  } catch (error) {
    return next(error);
  }
}

export async function getAllUsers(req, res, next) {
  try {
    await syncMembershipStatuses();

    const search = sanitizeString(req.query.search || '');
    const statusFilter = sanitizeString(req.query.status || '');
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 20));

    const query = { role: 'user' };
    if (search) {
      const regex = new RegExp(escapeRegex(search), 'i');
      query.$or = [{ name: regex }, { email: regex }, { phone: regex }];
    }
    if (statusFilter === 'active') {
      query.isActive = true;
    } else if (statusFilter === 'blocked' || statusFilter === 'inactive') {
      query.isActive = false;
    }

    const [users, total] = await Promise.all([
      User.find(query)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      User.countDocuments(query),
    ]);

    const userIds = users.map((u) => u._id);
    const memberships = await Membership.find({ userId: { $in: userIds } })
      .sort({ endDate: -1 })
      .lean();

    const latestByUser = new Map();
    for (const m of memberships) {
      const key = m.userId.toString();
      if (!latestByUser.has(key)) {
        latestByUser.set(key, m);
      }
    }

    const enrichedUsers = users.map((u) => {
      const latest = latestByUser.get(u._id.toString());
      return {
        ...sanitizeUser(u),
        latestMembership: latest
          ? {
              planName: latest.planSnapshot?.name || 'Plan',
              status: latest.status,
              startDate: latest.startDate,
              endDate: latest.endDate,
            }
          : null,
      };
    });

    return res.status(200).json({
      success: true,
      message: 'Users retrieved.',
      data: {
        users: enrichedUsers,
        pagination: { page, limit, total, pages: Math.ceil(total / limit) || 1 },
      },
    });
  } catch (error) {
    return next(error);
  }
}

export async function toggleUserStatus(req, res, next) {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid user ID format.' });
    }

    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot deactivate your own admin account.',
      });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    if (user.role === 'admin') {
      return res.status(400).json({
        success: false,
        message: 'Cannot change active status of another admin account.',
      });
    }

    user.isActive = !user.isActive;
    await user.save();

    return res.status(200).json({
      success: true,
      message: `User account ${user.isActive ? 'activated' : 'deactivated'} successfully.`,
      data: { user: sanitizeUser(user) },
    });
  } catch (error) {
    return next(error);
  }
}

export async function getAllPlans(req, res, next) {
  try {
    const plans = await MembershipPlan.find().sort({ displayOrder: 1, durationDays: 1 });
    return res.status(200).json({
      success: true,
      message: 'All membership plans retrieved.',
      data: { plans },
    });
  } catch (error) {
    return next(error);
  }
}

export async function createPlan(req, res, next) {
  try {
    const name = sanitizeString(req.body?.name);
    const description = sanitizeString(req.body?.description);
    const price = Number(req.body?.price);
    const durationDays = Number(req.body?.durationDays);
    const isPopular = Boolean(req.body?.isPopular);
    const badgeText = sanitizeString(req.body?.badgeText || '');
    const displayOrder = Number.isFinite(Number(req.body?.displayOrder))
      ? Number(req.body.displayOrder)
      : 0;

    const features = Array.isArray(req.body?.features)
      ? req.body.features.map((f) => sanitizeString(String(f))).filter(Boolean)
      : [];

    if (!name || !description || !Number.isFinite(price) || price < 1 || !Number.isInteger(durationDays) || durationDays < 1) {
      return res.status(400).json({
        success: false,
        message: 'Valid name, description, positive price, and whole-number durationDays are required.',
      });
    }

    const slug = createSlug(name);
    const duplicate = await MembershipPlan.findOne({ $or: [{ name }, { slug }] });
    if (duplicate) {
      return res.status(409).json({
        success: false,
        message: 'A membership plan with this name already exists.',
      });
    }

    const plan = await MembershipPlan.create({
      name,
      slug,
      description,
      price,
      durationDays,
      features,
      isPopular,
      badgeText,
      displayOrder,
      isActive: true,
    });

    return res.status(201).json({
      success: true,
      message: 'Membership plan created successfully.',
      data: { plan },
    });
  } catch (error) {
    return next(error);
  }
}

export async function updatePlan(req, res, next) {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid plan ID format.' });
    }

    const plan = await MembershipPlan.findById(req.params.id);
    if (!plan) {
      return res.status(404).json({ success: false, message: 'Membership plan not found.' });
    }

    const name = sanitizeString(req.body?.name ?? plan.name);
    const description = sanitizeString(req.body?.description ?? plan.description);
    const price = req.body?.price !== undefined ? Number(req.body.price) : plan.price;
    const durationDays =
      req.body?.durationDays !== undefined ? Number(req.body.durationDays) : plan.durationDays;
    const isPopular =
      req.body?.isPopular !== undefined ? Boolean(req.body.isPopular) : plan.isPopular;
    const badgeText =
      req.body?.badgeText !== undefined ? sanitizeString(req.body.badgeText) : plan.badgeText;
    const displayOrder =
      req.body?.displayOrder !== undefined ? Number(req.body.displayOrder) : plan.displayOrder;
    const features = Array.isArray(req.body?.features)
      ? req.body.features.map((f) => sanitizeString(String(f))).filter(Boolean)
      : plan.features;

    if (!name || !description || !Number.isFinite(price) || price < 1 || !Number.isInteger(durationDays) || durationDays < 1) {
      return res.status(400).json({
        success: false,
        message: 'Valid name, description, positive price, and whole-number durationDays are required.',
      });
    }

    const slug = createSlug(name);
    const duplicate = await MembershipPlan.findOne({
      _id: { $ne: plan._id },
      $or: [{ name }, { slug }],
    });
    if (duplicate) {
      return res.status(409).json({
        success: false,
        message: 'Another membership plan already uses this name.',
      });
    }

    plan.name = name;
    plan.slug = slug;
    plan.description = description;
    plan.price = price;
    plan.durationDays = durationDays;
    plan.features = features;
    plan.isPopular = isPopular;
    plan.badgeText = badgeText;
    plan.displayOrder = Number.isFinite(displayOrder) ? displayOrder : 0;

    await plan.save();

    return res.status(200).json({
      success: true,
      message: 'Membership plan updated successfully.',
      data: { plan },
    });
  } catch (error) {
    return next(error);
  }
}

export async function togglePlanActive(req, res, next) {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid plan ID format.' });
    }

    const plan = await MembershipPlan.findById(req.params.id);
    if (!plan) {
      return res.status(404).json({ success: false, message: 'Membership plan not found.' });
    }

    plan.isActive = !plan.isActive;
    await plan.save();

    return res.status(200).json({
      success: true,
      message: `Membership plan ${plan.isActive ? 'activated' : 'deactivated'} successfully.`,
      data: { plan },
    });
  } catch (error) {
    return next(error);
  }
}

export async function getAllMemberships(req, res, next) {
  try {
    await syncMembershipStatuses();

    const status = sanitizeString(req.query.status || '');
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 20));

    const query = {};
    if (['active', 'upcoming', 'expired'].includes(status)) {
      query.status = status;
    }

    const [memberships, total] = await Promise.all([
      Membership.find(query)
        .populate('userId', 'name email phone')
        .populate('planId', 'name price durationDays')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      Membership.countDocuments(query),
    ]);

    const now = new Date();
    const enriched = memberships.map((item) => ({
      ...item.toObject(),
      remainingDays:
        item.status === 'active' ? computeRemainingDays(item.endDate, now) : 0,
    }));

    return res.status(200).json({
      success: true,
      message: 'All memberships retrieved.',
      data: {
        memberships: enriched,
        pagination: { page, limit, total, pages: Math.ceil(total / limit) || 1 },
      },
    });
  } catch (error) {
    return next(error);
  }
}

export async function getAllPayments(req, res, next) {
  try {
    const status = sanitizeString(req.query.status || '');
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 20));

    const query = {};
    if (['created', 'captured', 'failed'].includes(status)) {
      query.status = status;
    }

    const [payments, total] = await Promise.all([
      Payment.find(query)
        .populate('userId', 'name email phone')
        .populate('planId', 'name durationDays price')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      Payment.countDocuments(query),
    ]);

    return res.status(200).json({
      success: true,
      message: 'All payments retrieved.',
      data: {
        payments,
        pagination: { page, limit, total, pages: Math.ceil(total / limit) || 1 },
      },
    });
  } catch (error) {
    return next(error);
  }
}
