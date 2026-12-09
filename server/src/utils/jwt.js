import jwt from 'jsonwebtoken';

export const AUTH_COOKIE_NAME = 'fitzone_token';

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET environment variable is not defined.');
  }
  return secret;
}

export function signAuthToken(user, { expiresIn } = {}) {
  return jwt.sign(
    {
      userId: user._id.toString(),
      role: user.role,
    },
    getJwtSecret(),
    {
      expiresIn: expiresIn || process.env.JWT_EXPIRES_IN || '7d',
    }
  );
}

export function verifyAuthToken(token) {
  return jwt.verify(token, getJwtSecret());
}

export function getAuthCookieOptions({ rememberMe = true } = {}) {
  const isProd = process.env.NODE_ENV === 'production';
  const options = {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    path: '/',
  };

  if (rememberMe !== false) {
    options.maxAge = 7 * 24 * 60 * 60 * 1000;
  }

  return options;
}

export function sanitizeUser(user) {
  if (!user) return null;
  return {
    id: user._id.toString(),
    _id: user._id.toString(),
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    isActive: user.isActive,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}
