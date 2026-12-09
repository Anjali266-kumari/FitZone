import { useState } from 'react';
import { Send, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { submitContactMessage } from '../services/contactService';

const INITIAL_FORM = {
  fullName: '',
  email: '',
  phone: '',
  subject: '',
  message: '',
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[+\d][\d\s()-]{6,19}$/;

function validateClientForm(values) {
  const errors = {};
  const fullName = values.fullName.trim();
  const email = values.email.trim();
  const phone = values.phone.trim();
  const subject = values.subject.trim();
  const message = values.message.trim();

  if (fullName.length < 2 || fullName.length > 80) {
    errors.fullName = 'Full name must be between 2 and 80 characters.';
  }
  if (!EMAIL_REGEX.test(email)) {
    errors.email = 'Please enter a valid email address.';
  }
  if (phone && !PHONE_REGEX.test(phone)) {
    errors.phone = 'Please enter a valid phone number.';
  }
  if (subject.length < 2 || subject.length > 120) {
    errors.subject = 'Subject must be between 2 and 120 characters.';
  }
  if (message.length < 10 || message.length > 2000) {
    errors.message = 'Message must be between 10 and 2000 characters.';
  }

  return errors;
}

export default function ContactForm() {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [status, setStatus] = useState({ type: 'idle', message: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
    if (status.type !== 'idle') {
      setStatus({ type: 'idle', message: '' });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    const validationErrors = validateClientForm(formData);
    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors);
      setStatus({
        type: 'error',
        message: 'Please fix the highlighted fields and try again.',
      });
      return;
    }

    setIsSubmitting(true);
    setFieldErrors({});
    setStatus({ type: 'idle', message: '' });

    try {
      const result = await submitContactMessage({
        fullName: formData.fullName.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        subject: formData.subject.trim(),
        message: formData.message.trim(),
      });

      setStatus({
        type: 'success',
        message:
          result?.message ||
          'Thank you for contacting FitZone. Your message has been received.',
      });
      setFormData(INITIAL_FORM);
    } catch (error) {
      const apiData = error?.response?.data;
      if (Array.isArray(apiData?.errors)) {
        const mapped = {};
        apiData.errors.forEach((item) => {
          if (item.field) mapped[item.field] = item.message;
        });
        setFieldErrors(mapped);
      }

      setStatus({
        type: 'error',
        message:
          apiData?.message ||
          'Unable to send your message right now. Please try again shortly.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputBase =
    'w-full rounded-md bg-surface-container-low border text-on-surface placeholder-on-surface-variant px-4 py-3 text-body-md focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none transition-colors duration-150';

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="grid grid-cols-1 sm:grid-cols-2 gap-5"
    >
      {status.type === 'success' && (
        <div
          role="status"
          className="sm:col-span-2 rounded-md bg-primary-container border border-primary/40 text-on-primary-container p-4 flex items-center gap-3"
        >
          <CheckCircle2 className="w-5 h-5 text-primary shrink-0" aria-hidden="true" />
          <span className="text-body-md">{status.message}</span>
        </div>
      )}

      {status.type === 'error' && (
        <div
          role="alert"
          className="sm:col-span-2 rounded-md bg-error-container border border-error/40 text-on-error-container p-4 flex items-center gap-3"
        >
          <AlertCircle className="w-5 h-5 text-error shrink-0" aria-hidden="true" />
          <span className="text-body-md">{status.message}</span>
        </div>
      )}

      <label className="flex flex-col gap-2">
        <span className="text-label-md text-on-surface">
          Full Name <span className="text-primary">*</span>
        </span>
        <input
          type="text"
          name="fullName"
          value={formData.fullName}
          onChange={handleChange}
          placeholder="Aarav Sharma"
          required
          disabled={isSubmitting}
          className={`${inputBase} ${
            fieldErrors.fullName ? 'border-error' : 'border-outline-variant'
          }`}
        />
        {fieldErrors.fullName && (
          <span className="text-body-sm text-error">{fieldErrors.fullName}</span>
        )}
      </label>

      <label className="flex flex-col gap-2">
        <span className="text-label-md text-on-surface">
          Email Address <span className="text-primary">*</span>
        </span>
        <input
          type="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          placeholder="aarav@fitzone.in"
          required
          disabled={isSubmitting}
          className={`${inputBase} ${
            fieldErrors.email ? 'border-error' : 'border-outline-variant'
          }`}
        />
        {fieldErrors.email && (
          <span className="text-body-sm text-error">{fieldErrors.email}</span>
        )}
      </label>

      <label className="flex flex-col gap-2">
        <span className="text-label-md text-on-surface">
          Phone Number <span className="text-on-surface-variant font-normal">(Optional)</span>
        </span>
        <input
          type="tel"
          name="phone"
          value={formData.phone}
          onChange={handleChange}
          placeholder="+91 98765 43210"
          disabled={isSubmitting}
          className={`${inputBase} ${
            fieldErrors.phone ? 'border-error' : 'border-outline-variant'
          }`}
        />
        {fieldErrors.phone && (
          <span className="text-body-sm text-error">{fieldErrors.phone}</span>
        )}
      </label>

      <label className="flex flex-col gap-2">
        <span className="text-label-md text-on-surface">
          Subject <span className="text-primary">*</span>
        </span>
        <input
          type="text"
          name="subject"
          value={formData.subject}
          onChange={handleChange}
          placeholder="Club tour or membership inquiry"
          required
          disabled={isSubmitting}
          className={`${inputBase} ${
            fieldErrors.subject ? 'border-error' : 'border-outline-variant'
          }`}
        />
        {fieldErrors.subject && (
          <span className="text-body-sm text-error">{fieldErrors.subject}</span>
        )}
      </label>

      <label className="sm:col-span-2 flex flex-col gap-2">
        <span className="text-label-md text-on-surface">
          Message <span className="text-primary">*</span>
        </span>
        <textarea
          rows={4}
          name="message"
          value={formData.message}
          onChange={handleChange}
          placeholder="Tell us about your fitness goals or preferred visit time..."
          required
          disabled={isSubmitting}
          className={`${inputBase} ${
            fieldErrors.message ? 'border-error' : 'border-outline-variant'
          }`}
        />
        {fieldErrors.message && (
          <span className="text-body-sm text-error">{fieldErrors.message}</span>
        )}
      </label>

      <div className="sm:col-span-2 pt-1">
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-primary text-on-primary px-8 py-3.5 font-body text-label-lg font-semibold uppercase tracking-wide hover:bg-on-primary-container disabled:opacity-60 disabled:cursor-not-allowed transition-colors duration-150 ease-out cursor-pointer"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              <span>SENDING...</span>
            </>
          ) : (
            <>
              <span>SEND MESSAGE</span>
              <Send className="w-4 h-4" aria-hidden="true" />
            </>
          )}
        </button>
      </div>
    </form>
  );
}
