export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const PHONE_CHAR_REGEX = /^[+\d\s()-]{10,20}$/;

export function validateLoginField(field, value) {
  if (field === 'email') {
    const cleanEmail = String(value || '').trim().toLowerCase();
    if (!cleanEmail) return 'Email address is required.';
    if (!EMAIL_REGEX.test(cleanEmail) || cleanEmail.length > 120) {
      return 'Please enter a valid email address.';
    }
    return '';
  }

  if (field === 'password') {
    if (!value) return 'Password is required.';
    if (String(value).length > 128) return 'Password cannot exceed 128 characters.';
    return '';
  }

  return '';
}

export function validateLoginForm({ email, password }) {
  const errors = {};
  const emailErr = validateLoginField('email', email);
  const passwordErr = validateLoginField('password', password);
  if (emailErr) errors.email = emailErr;
  if (passwordErr) errors.password = passwordErr;
  return errors;
}

export function validateRegisterField(field, value, formData = {}) {
  if (field === 'name') {
    const name = String(value || '').trim();
    if (!name) return 'Full name is required.';
    if (name.length < 2 || name.length > 80) {
      return 'Full name must be between 2 and 80 characters.';
    }
    return '';
  }

  if (field === 'email') {
    const email = String(value || '').trim().toLowerCase();
    if (!email) return 'Email address is required.';
    if (!EMAIL_REGEX.test(email) || email.length > 120) {
      return 'Please provide a valid email address.';
    }
    return '';
  }

  if (field === 'phone') {
    const phone = String(value || '').trim();
    const digits = phone.replace(/\D/g, '');
    if (!phone) return 'Phone number is required.';
    if (!PHONE_CHAR_REGEX.test(phone) || digits.length < 10 || digits.length > 15) {
      return 'Phone number must contain 10 to 15 digits.';
    }
    return '';
  }

  if (field === 'password') {
    const password = String(value || '');
    if (!password) return 'Password is required.';
    if (password.length < 8) return 'Password must be at least 8 characters.';
    if (password.length > 128) return 'Password cannot exceed 128 characters.';
    return '';
  }

  if (field === 'confirmPassword') {
    const confirm = String(value || '');
    if (!confirm) return 'Please confirm your password.';
    if (confirm !== String(formData.password || '')) {
      return 'Passwords do not match.';
    }
    return '';
  }

  return '';
}

export function validateRegisterForm(formData) {
  const errors = {};
  ['name', 'email', 'phone', 'password', 'confirmPassword'].forEach((field) => {
    const message = validateRegisterField(field, formData[field], formData);
    if (message) errors[field] = message;
  });
  return errors;
}

export function evaluatePasswordStrength(password = '') {
  const value = String(password);
  const rules = [
    { id: 'length', label: '8+ characters', met: value.length >= 8 },
    { id: 'number', label: 'Contains a number', met: /\d/.test(value) },
    {
      id: 'caseOrSymbol',
      label: 'Uppercase or symbol',
      met: /[A-Z]/.test(value) || /[^A-Za-z0-9]/.test(value),
    },
  ];

  if (!value) {
    return { score: 0, label: '', rules };
  }

  let score = 0;
  if (value.length >= 8) score += 1;
  if (value.length >= 12) score += 1;
  if (/\d/.test(value)) score += 1;
  if (/[A-Z]/.test(value) || /[^A-Za-z0-9]/.test(value)) score += 1;

  const labels = ['Weak', 'Weak', 'Fair', 'Good', 'Strong'];
  return {
    score,
    label: labels[score] || 'Weak',
    rules,
  };
}

export function mapApiFieldErrors(apiData) {
  if (!Array.isArray(apiData?.errors)) return {};
  const mapped = {};
  apiData.errors.forEach((item) => {
    if (item?.field && item?.message && !mapped[item.field]) {
      mapped[item.field] = item.message;
    }
  });
  return mapped;
}
