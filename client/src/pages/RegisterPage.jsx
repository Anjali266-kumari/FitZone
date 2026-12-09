import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  User,
  Mail,
  Phone,
  Lock,
  KeyRound,
  ArrowRight,
  AlertCircle,
  Loader2,
  CheckCircle2,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import AuthLayout from '../components/auth/AuthLayout';
import AuthField from '../components/auth/AuthField';
import PasswordStrengthMeter from '../components/auth/PasswordStrengthMeter';
import {
  mapApiFieldErrors,
  validateRegisterField,
  validateRegisterForm,
} from '../utils/authValidation';
import aboutFloorImg from '../assets/images/about-floor.webp';

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isDuplicateEmail, setIsDuplicateEmail] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const returnTo = location.state?.from;
  const pendingPlanId = location.state?.planId;

  const passwordsMatch =
    Boolean(formData.confirmPassword) && formData.password === formData.confirmPassword;

  const handleChange = (e) => {
    const { name, value } = e.target;
    const nextData = { ...formData, [name]: value };
    setFormData(nextData);

    if (errorMsg) setErrorMsg('');
    if (name === 'email' && isDuplicateEmail) setIsDuplicateEmail(false);

    if (touched[name] || fieldErrors[name]) {
      const nextErr = validateRegisterField(name, value, nextData);
      setFieldErrors((prev) => {
        const next = { ...prev };
        if (nextErr) next[name] = nextErr;
        else delete next[name];

        if (name === 'password' && (touched.confirmPassword || prev.confirmPassword)) {
          const confirmErr = validateRegisterField(
            'confirmPassword',
            nextData.confirmPassword,
            nextData
          );
          if (confirmErr) next.confirmPassword = confirmErr;
          else delete next.confirmPassword;
        }
        return next;
      });
    }
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
    const nextErr = validateRegisterField(name, value, formData);
    setFieldErrors((prev) => {
      const next = { ...prev };
      if (nextErr) next[name] = nextErr;
      else delete next[name];
      return next;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    const errors = validateRegisterForm(formData);
    setTouched({
      name: true,
      email: true,
      phone: true,
      password: true,
      confirmPassword: true,
    });

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setErrorMsg('Please review the highlighted fields and try again.');
      return;
    }

    const name = formData.name.trim();
    const email = formData.email.trim().toLowerCase();
    const phone = formData.phone.trim();

    setIsSubmitting(true);
    setErrorMsg('');
    setIsDuplicateEmail(false);
    setFieldErrors({});

    try {
      await register({
        name,
        email,
        phone,
        password: formData.password,
        confirmPassword: formData.confirmPassword,
      });

      const safeReturnTo =
        typeof returnTo === 'string' &&
        returnTo.startsWith('/') &&
        returnTo !== '/login' &&
        returnTo !== '/register'
          ? returnTo
          : '/dashboard';

      navigate(safeReturnTo, {
        replace: true,
        state: pendingPlanId ? { selectedPlanId: pendingPlanId } : undefined,
      });
    } catch (err) {
      const status = err?.response?.status;
      const apiData = err?.response?.data;
      const mapped = mapApiFieldErrors(apiData);
      if (Object.keys(mapped).length > 0) {
        setFieldErrors(mapped);
      }
      setIsDuplicateEmail(status === 409);
      setErrorMsg(apiData?.message || 'Unable to create account right now.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout
      mode="register"
      heroImage={aboutFloorImg}
      heroImageAlt="FitZone modern strength and conditioning training floor"
      showcaseEyebrow="YOUR FITNESS. YOUR JOURNEY. YOUR ZONE."
      showcaseTitle="START YOUR TRANSFORMATION TODAY."
      showcaseDescription="Create your FitZone member account to unlock instant plan activation, Razorpay checkout, and real-time membership tracking."
      eyebrow="MEMBER REGISTRATION"
      title="CREATE ACCOUNT"
      subtitlePrefix="Already have a FitZone account?"
      subtitleLinkText="Log in here"
      subtitleLinkTo="/login"
      maxWidthClass="max-w-lg"
    >
      {errorMsg && (
        <div
          role="alert"
          className="rounded-lg bg-error-container border border-error/40 text-on-error-container p-4 flex items-start gap-3"
        >
          <AlertCircle className="w-5 h-5 text-error shrink-0 mt-0.5" aria-hidden="true" />
          <div className="flex flex-col gap-1 text-body-md">
            <span>{errorMsg}</span>
            {isDuplicateEmail && (
              <Link
                to="/login"
                state={location.state}
                className="text-label-md text-primary hover:underline self-start"
              >
                Sign in with this email instead →
              </Link>
            )}
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
        <AuthField
          id="reg-name"
          name="name"
          label="Full Name"
          type="text"
          autoComplete="name"
          placeholder="Aarav Sharma"
          icon={User}
          value={formData.name}
          onChange={handleChange}
          onBlur={handleBlur}
          error={fieldErrors.name}
          disabled={isSubmitting}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <AuthField
            id="reg-email"
            name="email"
            label="Email Address"
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder="aarav@fitzone.in"
            icon={Mail}
            value={formData.email}
            onChange={handleChange}
            onBlur={handleBlur}
            error={fieldErrors.email}
            disabled={isSubmitting}
          />

          <AuthField
            id="reg-phone"
            name="phone"
            label="Phone Number"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="+91 98765 43210"
            icon={Phone}
            value={formData.phone}
            onChange={handleChange}
            onBlur={handleBlur}
            error={fieldErrors.phone}
            disabled={isSubmitting}
          />
        </div>

        <div className="flex flex-col gap-2.5">
          <AuthField
            id="reg-password"
            name="password"
            label="Password"
            autoComplete="new-password"
            placeholder="Minimum 8 characters"
            icon={Lock}
            value={formData.password}
            onChange={handleChange}
            onBlur={handleBlur}
            error={fieldErrors.password}
            disabled={isSubmitting}
            isPassword
            showPassword={showPassword}
            onTogglePassword={() => setShowPassword((prev) => !prev)}
          />
          <PasswordStrengthMeter password={formData.password} />
        </div>

        <AuthField
          id="reg-confirm"
          name="confirmPassword"
          label="Confirm Password"
          autoComplete="new-password"
          placeholder="Re-enter your password"
          icon={KeyRound}
          value={formData.confirmPassword}
          onChange={handleChange}
          onBlur={handleBlur}
          error={fieldErrors.confirmPassword}
          disabled={isSubmitting}
          isPassword
          showPassword={showConfirm}
          onTogglePassword={() => setShowConfirm((prev) => !prev)}
          labelHint={
            passwordsMatch && !fieldErrors.confirmPassword ? (
              <span className="inline-flex items-center gap-1 text-body-sm text-primary">
                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Passwords match</span>
              </span>
            ) : null
          }
        />

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-1 w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full bg-primary text-on-primary px-6 py-3.5 font-body text-label-lg font-semibold uppercase tracking-wide transition-colors duration-150 ease-out hover:bg-on-primary-container disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
              <span>CREATING ACCOUNT...</span>
            </>
          ) : (
            <>
              <span>CREATE ACCOUNT</span>
              <ArrowRight className="w-5 h-5" aria-hidden="true" />
            </>
          )}
        </button>
      </form>
    </AuthLayout>
  );
}
