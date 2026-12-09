import User from '../models/User.js';
import { sanitizeUser } from '../utils/jwt.js';
import { sanitizeString } from '../utils/sanitize.js';

export function getProfile(req, res) {
  return res.status(200).json({
    success: true,
    message: 'Profile retrieved successfully.',
    data: { user: sanitizeUser(req.user) },
  });
}

export async function updateProfile(req, res, next) {
  try {
    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
      return res.status(400).json({ success: false, message: 'Invalid request payload.' });
    }

    const name = sanitizeString(req.body.name);
    const phone = sanitizeString(req.body.phone);
    const errors = [];

    if (!name || name.length < 2 || name.length > 80) {
      errors.push({ field: 'name', message: 'Full name must be between 2 and 80 characters.' });
    }

    const phoneDigits = phone.replace(/\D/g, '');
    if (phoneDigits.length < 10 || phoneDigits.length > 15) {
      errors.push({ field: 'phone', message: 'Phone number must contain 10 to 15 digits.' });
    }

    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed.',
        errors,
      });
    }

    // Only allow updating name and phone; role, email, isActive, password remain protected
    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      { $set: { name, phone } },
      { returnDocument: 'after', runValidators: true }
    );

    return res.status(200).json({
      success: true,
      message: 'Profile changes saved successfully.',
      data: { user: sanitizeUser(updatedUser) },
    });
  } catch (error) {
    return next(error);
  }
}

export async function changePassword(req, res, next) {
  try {
    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
      return res.status(400).json({ success: false, message: 'Invalid request payload.' });
    }

    const currentPassword =
      typeof req.body.currentPassword === 'string' ? req.body.currentPassword : '';
    const newPassword = typeof req.body.newPassword === 'string' ? req.body.newPassword : '';

    if (!currentPassword || newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'Current password and a new password (min 8 characters) are required.',
      });
    }

    const user = await User.findById(req.user._id).select('+password');
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Current password is incorrect.',
      });
    }

    user.password = newPassword;
    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Password updated successfully.',
    });
  } catch (error) {
    return next(error);
  }
}
