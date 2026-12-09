import User from '../models/User.js';
import { AUTH_COOKIE_NAME, getAuthCookieOptions, sanitizeUser, signAuthToken } from '../utils/jwt.js';
import { findDisallowedFields, hasNoSqlOperator, sanitizeString } from '../utils/sanitize.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_CHAR_REGEX = /^[+\d\s()-]{10,20}$/;
const REGISTER_ALLOWED_FIELDS = ['name', 'email', 'phone', 'password', 'confirmPassword', 'role'];
const LOGIN_ALLOWED_FIELDS = ['email', 'password', 'rememberMe'];

export async function register(req, res, next) {
  try {
    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
      return res.status(400).json({ success: false, message: 'Invalid request payload.' });
    }

    if (hasNoSqlOperator(req.body)) {
      return res.status(400).json({ success: false, message: 'Invalid characters in request payload.' });
    }

    const disallowed = findDisallowedFields(req.body, REGISTER_ALLOWED_FIELDS);
    if (disallowed.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Unexpected fields in registration payload.',
        errors: disallowed.map((field) => ({ field, message: `Field "${field}" is not allowed.` })),
      });
    }

    const name = sanitizeString(req.body.name);
    const email = sanitizeString(req.body.email).toLowerCase();
    const phone = sanitizeString(req.body.phone);
    const password = typeof req.body.password === 'string' ? req.body.password : '';
    const confirmPassword =
      typeof req.body.confirmPassword === 'string' ? req.body.confirmPassword : undefined;

    const errors = [];
    if (!name || name.length < 2 || name.length > 80) {
      errors.push({ field: 'name', message: 'Full name must be between 2 and 80 characters.' });
    }
    if (!email || !EMAIL_REGEX.test(email) || email.length > 120) {
      errors.push({ field: 'email', message: 'Please provide a valid email address.' });
    }
    const phoneDigits = phone.replace(/\D/g, '');
    if (!PHONE_CHAR_REGEX.test(phone) || phoneDigits.length < 10 || phoneDigits.length > 15) {
      errors.push({ field: 'phone', message: 'Phone number must contain 10 to 15 digits.' });
    }
    if (password.length < 8 || password.length > 128) {
      errors.push({ field: 'password', message: 'Password must be between 8 and 128 characters.' });
    }
    if (confirmPassword !== undefined && password !== confirmPassword) {
      errors.push({ field: 'confirmPassword', message: 'Passwords do not match.' });
    }

    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed. Please check your details.',
        errors,
      });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.',
        errors: [{ field: 'email', message: 'Email is already registered.' }],
      });
    }

    // Strictly assign role: 'user' regardless of any payload role property
    const user = await User.create({
      name,
      email,
      phone,
      password,
      role: 'user',
    });

    const token = signAuthToken(user);
    res.cookie(AUTH_COOKIE_NAME, token, getAuthCookieOptions({ rememberMe: true }));

    return res.status(201).json({
      success: true,
      message: 'Account created successfully.',
      data: { user: sanitizeUser(user) },
    });
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.',
        errors: [{ field: 'email', message: 'Email is already registered.' }],
      });
    }
    return next(error);
  }
}

export async function login(req, res, next) {
  try {
    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
      return res.status(400).json({ success: false, message: 'Invalid request payload.' });
    }

    if (hasNoSqlOperator(req.body)) {
      return res.status(400).json({ success: false, message: 'Invalid characters in request payload.' });
    }

    const disallowed = findDisallowedFields(req.body, LOGIN_ALLOWED_FIELDS);
    if (disallowed.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Unexpected fields in login payload.',
        errors: disallowed.map((field) => ({ field, message: `Field "${field}" is not allowed.` })),
      });
    }

    const email = sanitizeString(req.body.email).toLowerCase();
    const password = typeof req.body.password === 'string' ? req.body.password : '';
    const rememberMe = typeof req.body.rememberMe === 'boolean' ? req.body.rememberMe : true;

    const errors = [];
    if (!email || !EMAIL_REGEX.test(email) || email.length > 120) {
      errors.push({ field: 'email', message: 'Please enter a valid email address.' });
    }
    if (!password || password.length > 128) {
      errors.push({ field: 'password', message: 'Please enter your password.' });
    }

    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email and password.',
        errors,
      });
    }

    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Your account has been deactivated. Please contact FitZone support.',
      });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    const token = signAuthToken(user, {
      expiresIn: rememberMe ? undefined : '1d',
    });
    res.cookie(AUTH_COOKIE_NAME, token, getAuthCookieOptions({ rememberMe }));

    return res.status(200).json({
      success: true,
      message: 'Logged in successfully.',
      data: { user: sanitizeUser(user) },
    });
  } catch (error) {
    return next(error);
  }
}

export function logout(req, res) {
  const cookieOpts = getAuthCookieOptions();
  res.clearCookie(AUTH_COOKIE_NAME, {
    httpOnly: cookieOpts.httpOnly,
    secure: cookieOpts.secure,
    sameSite: cookieOpts.sameSite,
    path: cookieOpts.path,
  });

  return res.status(200).json({
    success: true,
    message: 'Logged out successfully.',
  });
}

export function getMe(req, res) {
  return res.status(200).json({
    success: true,
    message: 'Authenticated user retrieved.',
    data: { user: sanitizeUser(req.user) },
  });
}
