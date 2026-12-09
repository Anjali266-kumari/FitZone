import crypto from 'crypto';
import mongoose from 'mongoose';
import MembershipPlan from '../models/MembershipPlan.js';
import Membership from '../models/Membership.js';
import Payment from '../models/Payment.js';
import { getRazorpayClient } from '../config/razorpay.js';
import { activateMembershipFromPayment } from '../services/membershipService.js';
import { isValidObjectId, sanitizeString } from '../utils/sanitize.js';

function timingSafeHexMatch(expectedHex, providedHex) {
  if (typeof expectedHex !== 'string' || typeof providedHex !== 'string') return false;
  const expectedBuf = Buffer.from(expectedHex, 'utf8');
  const providedBuf = Buffer.from(providedHex, 'utf8');
  if (expectedBuf.length !== providedBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, providedBuf);
}

async function finalizeCapturedPayment({
  paymentId,
  razorpayPaymentId,
  razorpaySignature,
  paymentMethod,
  plan,
}) {
  const session = await mongoose.startSession();
  let updatedPayment = null;
  let membership = null;

  try {
    await session.withTransaction(async () => {
      updatedPayment = await Payment.findOneAndUpdate(
        { _id: paymentId, status: { $ne: 'captured' } },
        {
          $set: {
            status: 'captured',
            razorpayPaymentId,
            ...(razorpaySignature ? { razorpaySignature } : {}),
            ...(paymentMethod ? { paymentMethod } : {}),
            verifiedAt: new Date(),
            failureReason: undefined,
          },
        },
        { returnDocument: 'after', session }
      );

      if (!updatedPayment) {
        updatedPayment = await Payment.findById(paymentId).session(session);
        membership = await Membership.findOne({ paymentId: updatedPayment._id })
          .populate('planId', 'name slug features')
          .session(session);
        return;
      }

      membership = await activateMembershipFromPayment({
        payment: updatedPayment,
        plan,
        session,
      });
    });
  } catch (txError) {
    // Fallback if MongoDB instance is standalone without replica-set transactions
    if (String(txError?.message || '').includes('Transaction numbers')) {
      updatedPayment = await Payment.findOneAndUpdate(
        { _id: paymentId, status: { $ne: 'captured' } },
        {
          $set: {
            status: 'captured',
            razorpayPaymentId,
            ...(razorpaySignature ? { razorpaySignature } : {}),
            ...(paymentMethod ? { paymentMethod } : {}),
            verifiedAt: new Date(),
            failureReason: undefined,
          },
        },
        { returnDocument: 'after' }
      );

      if (!updatedPayment) {
        updatedPayment = await Payment.findById(paymentId);
      }

      membership = await activateMembershipFromPayment({
        payment: updatedPayment,
        plan,
      });
    } else {
      throw txError;
    }
  } finally {
    await session.endSession();
  }

  return { payment: updatedPayment, membership };
}

export async function createOrder(req, res, next) {
  try {
    const planId = req.body?.planId;
    if (!isValidObjectId(planId)) {
      return res.status(400).json({
        success: false,
        message: 'A valid membership plan ID is required.',
      });
    }

    const plan = await MembershipPlan.findOne({ _id: planId, isActive: true });
    if (!plan) {
      return res.status(404).json({
        success: false,
        message: 'Selected membership plan is not available.',
      });
    }

    const razorpay = getRazorpayClient();
    if (!razorpay) {
      return res.status(503).json({
        success: false,
        message:
          'Razorpay payment gateway is not configured on the server yet. Please configure RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET.',
      });
    }

    const amountInPaise = Math.round(plan.price * 100);
    const receipt = `fz_${Date.now().toString(36)}_${req.user._id.toString().slice(-6)}`;

    const order = await razorpay.orders.create({
      amount: amountInPaise,
      currency: 'INR',
      receipt,
      notes: {
        userId: req.user._id.toString(),
        planId: plan._id.toString(),
        planName: plan.name,
      },
    });

    await Payment.create({
      userId: req.user._id,
      planId: plan._id,
      razorpayOrderId: order.id,
      amount: plan.price,
      amountInPaise,
      currency: 'INR',
      status: 'created',
    });

    return res.status(201).json({
      success: true,
      message: 'Payment order created successfully.',
      data: {
        orderId: order.id,
        amount: plan.price,
        amountInPaise,
        currency: 'INR',
        keyId: process.env.RAZORPAY_KEY_ID,
        plan: {
          id: plan._id,
          name: plan.name,
          durationDays: plan.durationDays,
          price: plan.price,
        },
        userPrefill: {
          name: req.user.name,
          email: req.user.email,
          contact: req.user.phone,
        },
      },
    });
  } catch (error) {
    return next(error);
  }
}

export async function verifyPayment(req, res, next) {
  try {
    const razorpayOrderId = sanitizeString(req.body?.razorpay_order_id);
    const razorpayPaymentId = sanitizeString(req.body?.razorpay_payment_id);
    const razorpaySignature = sanitizeString(req.body?.razorpay_signature);

    if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
      return res.status(400).json({
        success: false,
        message: 'Incomplete Razorpay payment verification payload.',
      });
    }

    const payment = await Payment.findOne({
      razorpayOrderId,
      userId: req.user._id,
    });

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Matching payment order was not found.',
      });
    }

    // Idempotent check: if already captured, return existing membership cleanly
    if (payment.status === 'captured') {
      const existingMembership = await Membership.findOne({ paymentId: payment._id }).populate(
        'planId',
        'name slug features'
      );
      return res.status(200).json({
        success: true,
        message: 'Payment already verified and membership active.',
        data: { payment, membership: existingMembership },
      });
    }

    const secret = process.env.RAZORPAY_KEY_SECRET;
    const razorpay = getRazorpayClient();
    if (!secret || !razorpay) {
      return res.status(503).json({
        success: false,
        message: 'Razorpay payment gateway is not configured on the server.',
      });
    }

    const expectedSignature = crypto
      .createHmac('sha256', secret)
      .update(`${razorpayOrderId}|${razorpayPaymentId}`)
      .digest('hex');

    if (!timingSafeHexMatch(expectedSignature, razorpaySignature)) {
      return res.status(400).json({
        success: false,
        message: 'Payment signature verification failed.',
      });
    }

    const fetchedPayment = await razorpay.payments.fetch(razorpayPaymentId);
    if (
      !fetchedPayment ||
      fetchedPayment.order_id !== razorpayOrderId ||
      fetchedPayment.status !== 'captured' ||
      Number(fetchedPayment.amount) !== payment.amountInPaise ||
      fetchedPayment.currency !== 'INR'
    ) {
      return res.status(400).json({
        success: false,
        message: 'Payment has not been captured or amount verification failed.',
      });
    }

    const plan = await MembershipPlan.findById(payment.planId);
    if (!plan) {
      return res.status(404).json({
        success: false,
        message: 'Associated membership plan no longer exists.',
      });
    }

    const result = await finalizeCapturedPayment({
      paymentId: payment._id,
      razorpayPaymentId,
      razorpaySignature,
      paymentMethod: fetchedPayment.method || undefined,
      plan,
    });

    return res.status(200).json({
      success: true,
      message: 'Payment verified and membership activated successfully.',
      data: result,
    });
  } catch (error) {
    return next(error);
  }
}

export async function recordFailure(req, res, next) {
  try {
    const razorpayOrderId = sanitizeString(req.body?.razorpay_order_id);
    const failureReason = sanitizeString(
      req.body?.reason || 'Payment cancelled or failed during checkout.'
    );

    if (!razorpayOrderId) {
      return res.status(400).json({
        success: false,
        message: 'Order ID is required.',
      });
    }

    const payment = await Payment.findOneAndUpdate(
      {
        razorpayOrderId,
        userId: req.user._id,
        status: 'created',
      },
      {
        $set: {
          status: 'failed',
          failureReason: failureReason.slice(0, 300),
        },
      },
      { returnDocument: 'after' }
    );

    return res.status(200).json({
      success: true,
      message: 'Payment failure recorded.',
      data: { payment },
    });
  } catch (error) {
    return next(error);
  }
}

export async function handleWebhook(req, res, next) {
  try {
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
    if (!webhookSecret) {
      return res.status(503).json({
        success: false,
        message: 'Razorpay webhook secret is not configured.',
      });
    }

    const signature = req.headers['x-razorpay-signature'];
    const rawBody = Buffer.isBuffer(req.body) ? req.body : Buffer.from(JSON.stringify(req.body || {}));

    const expectedSignature = crypto
      .createHmac('sha256', webhookSecret)
      .update(rawBody)
      .digest('hex');

    if (!timingSafeHexMatch(expectedSignature, String(signature || ''))) {
      return res.status(400).json({
        success: false,
        message: 'Invalid Razorpay webhook signature.',
      });
    }

    const payload = JSON.parse(rawBody.toString('utf8'));
    const event = payload?.event;
    const entity = payload?.payload?.payment?.entity;

    if (!entity?.order_id) {
      return res.status(200).json({ success: true, message: 'Webhook ignored.' });
    }

    const payment = await Payment.findOne({ razorpayOrderId: entity.order_id });
    if (!payment) {
      return res.status(200).json({ success: true, message: 'Order not found; ignored.' });
    }

    if (event === 'payment.captured' && entity.status === 'captured') {
      if (
        Number(entity.amount) === payment.amountInPaise &&
        entity.currency === 'INR' &&
        payment.status !== 'captured'
      ) {
        const plan = await MembershipPlan.findById(payment.planId);
        if (plan) {
          await finalizeCapturedPayment({
            paymentId: payment._id,
            razorpayPaymentId: entity.id,
            paymentMethod: entity.method || undefined,
            plan,
          });
        }
      }
    } else if (event === 'payment.failed' && payment.status === 'created') {
      await Payment.updateOne(
        { _id: payment._id, status: 'created' },
        {
          $set: {
            status: 'failed',
            failureReason: sanitizeString(
              entity.error_description || entity.error_reason || 'Payment failed'
            ),
          },
        }
      );
    }

    return res.status(200).json({ success: true, message: 'Webhook processed.' });
  } catch (error) {
    return next(error);
  }
}

export async function getMyPayments(req, res, next) {
  try {
    const payments = await Payment.find({ userId: req.user._id })
      .populate('planId', 'name durationDays price')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      message: 'Payment history retrieved.',
      data: { payments },
    });
  } catch (error) {
    return next(error);
  }
}
