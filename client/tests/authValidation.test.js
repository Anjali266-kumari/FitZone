import test from 'node:test';
import assert from 'node:assert/strict';
import {
  validateLoginForm,
  validateRegisterForm,
  evaluatePasswordStrength,
  mapApiFieldErrors,
} from '../src/utils/authValidation.js';

test('validateLoginForm validates email format and required password', () => {
  const invalid = validateLoginForm({ email: 'not-an-email', password: '' });
  assert.equal(invalid.email, 'Please enter a valid email address.');
  assert.equal(invalid.password, 'Password is required.');

  const valid = validateLoginForm({ email: 'aarav@fitzone.in', password: 'Password1!' });
  assert.deepEqual(valid, {});
});

test('validateRegisterForm enforces name, email, phone digits, password length, and match', () => {
  const invalid = validateRegisterForm({
    name: 'A',
    email: 'bad-email',
    phone: '12345',
    password: 'short',
    confirmPassword: 'different',
  });

  assert.ok(invalid.name);
  assert.ok(invalid.email);
  assert.ok(invalid.phone);
  assert.ok(invalid.password);
  assert.ok(invalid.confirmPassword);

  const valid = validateRegisterForm({
    name: 'Aarav Sharma',
    email: 'aarav@fitzone.in',
    phone: '+91 98765 43210',
    password: 'Password1!',
    confirmPassword: 'Password1!',
  });

  assert.deepEqual(valid, {});
});

test('evaluatePasswordStrength scores weak through strong passwords', () => {
  assert.equal(evaluatePasswordStrength('').score, 0);
  assert.equal(evaluatePasswordStrength('abcdefg').label, 'Weak');
  assert.equal(evaluatePasswordStrength('password1').label, 'Fair');
  assert.equal(evaluatePasswordStrength('Password1!').label, 'Good');
  assert.equal(evaluatePasswordStrength('StrongPassword1!').label, 'Strong');
});

test('mapApiFieldErrors maps server validation arrays cleanly', () => {
  const mapped = mapApiFieldErrors({
    errors: [
      { field: 'email', message: 'Email is already registered.' },
      { field: 'phone', message: 'Invalid phone.' },
    ],
  });
  assert.deepEqual(mapped, {
    email: 'Email is already registered.',
    phone: 'Invalid phone.',
  });
});
