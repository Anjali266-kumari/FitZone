import mongoose from 'mongoose';

export function sanitizeString(value) {
  if (typeof value !== 'string') return '';
  return value.replace(/[<>]/g, '').trim();
}

export function hasNoSqlOperator(value) {
  if (Array.isArray(value)) {
    return value.some((item) => hasNoSqlOperator(item));
  }
  if (value && typeof value === 'object') {
    for (const key of Object.keys(value)) {
      if (key.startsWith('$') || key.includes('.')) {
        return true;
      }
      if (hasNoSqlOperator(value[key])) {
        return true;
      }
    }
  }
  return false;
}

export function findDisallowedFields(payload, allowedFields) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return [];
  }
  const allowed = new Set(allowedFields);
  return Object.keys(payload).filter((key) => !allowed.has(key));
}

export function isValidObjectId(id) {
  return typeof id === 'string' && mongoose.Types.ObjectId.isValid(id);
}

export function escapeRegex(value) {
  return String(value || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
