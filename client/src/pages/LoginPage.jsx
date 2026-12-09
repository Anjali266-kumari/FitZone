import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Mail,
  Lock,
  LogIn,
  AlertCircle,
  Loader2,
  Info,
  Check,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import AuthLayout from '../components/auth/AuthLayout';
import AuthField from '../components/auth/AuthField';
import {
  mapApiFieldErrors,
  validateLoginField,
  validateLoginForm,
} from '../utils/authValidation';
import heroGymImg from '../assets/images/hero-gym.webp';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [showForgotInfo, setShowForgotInfo] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const returnTo = location.state?.from;
  const pendingPlanId = location.state?.planId;

  const handleFieldChange = (field, value) => {
    if (field === 'email') setEmail(value);
    if (field === 'password') setPassword(value);

    if (errorMsg) setErrorMsg('');
    if (touched[field] || fieldErrors[field]) {
      const nextErr = validateLoginField(field, value);
      setFieldErrors((prev) => {
        const next = { ...prev };
        if (nextErr) next[field] = nextErr;
        else delete next[field];
        return next;
      });
    }
  };

  const handleFieldBlur = (field, value) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const nextErr = validateLoginField(field, value);
    setFieldErrors((prev) => {
      const next = { ...prev };
      if (nextErr) next[field] = nextErr;
      else delete next[field];
      return next;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    const cleanEmail = email.trim().toLowerCase();
    const errors = validateLoginForm({ email: cleanEmail, password });
    setTouched({ email: true, password: true });

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setErrorMsg('Please fix the highlighted fields to sign in.');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg('');
    setFieldErrors({});

    try {
      const loggedInUser = await login({
        email: cleanEmail,
        password,
        rememberMe,
      });

      if (loggedInUser?.role === 'admin') {
        navigate('/admin', { replace: true });
        return;
      }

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
      const apiData = err?.response?.data;
      const mapped = mapApiFieldErrors(apiData);
      if (Object.keys(mapped).length > 0) {
        setFieldErrors(mapped);
      }
      setErrorMsg(
        apiData?.message || 'Unable to sign in. Please check your credentials.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout
      mode="login"
      heroImage={heroGymImg}
      heroImageAlt="FitZone athlete training under dramatic dark club lighting"
      showcaseEyebrow="WELCOME BACK"
      showcaseTitle="STEP BACK INTO YOUR ZONE."
      showcaseDescription="Access your active membership card, check remaining days, and manage your Razorpay billing history."
      eyebrow="MEMBER PORTAL"
      title="SIGN IN TO FITZONE"
      subtitlePrefix="New to FitZone?"
      subtitleLinkText="Create an account"
      subtitleLinkTo="/register"
      maxWidthClass="max-w-md"
    >
      {errorMsg && (
        <div
          role="alert"
          className="rounded-lg bg-error-container border border-error/40 text-on-error-container p-4 flex items-start gap-3"
        >
          <AlertCircle className="w-5 h-5 text-error shrink-0 mt-0.5" aria-hidden="true" />
          <span className="text-body-md">{errorMsg}</span>
        </div>
      )}

      {showForgotInfo && (
        <div
          role="status"
          className="rounded-lg bg-surface-container border border-outline-variant text-on-surface-variant p-4 flex items-start gap-3"
        >
          <Info className="w-5 h-5 text-primary shrink-0 mt-0.5" aria-hidden="true" />
          <div className="text-body-sm flex flex-col gap-1.5">
            <span>
              Need help recovering access? Contact FitZone support at{' '}
              <strong className="text-on-surface">hello@fitzone.in</strong> or visit the club front
              desk.
            </span>
            <Link to="/contact" className="text-label-md text-primary hover:underline self-start">
              Open Contact Support →
            </Link>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
        <AuthField
          id="login-email"
          name="email"
          label="Email Address"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="aarav@fitzone.in"
          icon={Mail}
          value={email}
          onChange={(e) => handleFieldChange('email', e.target.value)}
          onBlur={(e) => handleFieldBlur('email', e.target.value)}
          error={fieldErrors.email}
          disabled={isSubmitting}
        />

        <AuthField
          id="login-password"
          name="password"
          label="Password"
          autoComplete="current-password"
          placeholder="Enter your password"
          icon={Lock}
          value={password}
          onChange={(e) => handleFieldChange('password', e.target.value)}
          onBlur={(e) => handleFieldBlur('password', e.target.value)}
          error={fieldErrors.password}
          disabled={isSubmitting}
          isPassword
          showPassword={showPassword}
          onTogglePassword={() => setShowPassword((prev) => !prev)}
        />

        <div className="flex items-center justify-between gap-4">
          <label className="inline-flex items-center gap-2.5 min-h-[44px] cursor-pointer select-none">
            <span className="relative inline-flex items-center justify-center w-5 h-5">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                disabled={isSubmitting}
                className="peer sr-only"
              />
              <span className="w-5 h-5 rounded-sm bg-surface-container border border-outline-variant peer-checked:bg-primary peer-checked:border-primary peer-focus-visible:ring-2 peer-focus-visible:ring-primary transition-colors duration-150 flex items-center justify-center">
                {rememberMe && (
                  <Check className="w-3.5 h-3.5 text-on-primary" strokeWidth={3} aria-hidden="true" />
                )}
              </span>
            </span>
            <span className="text-body-md text-on-surface-variant">Remember me for 7 days</span>
          </label>

          <button
            type="button"
            onClick={() => setShowForgotInfo((prev) => !prev)}
            aria-expanded={showForgotInfo}
            className="min-h-[44px] px-1 text-label-md text-primary hover:underline cursor-pointer"
          >
            Forgot password?
          </button>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-1 w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full bg-primary text-on-primary px-6 py-3.5 font-body text-label-lg font-semibold uppercase tracking-wide transition-colors duration-150 ease-out hover:bg-on-primary-container disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
              <span>SIGNING IN...</span>
            </>
          ) : (
            <>
              <span>LOGIN</span>
              <LogIn className="w-5 h-5" aria-hidden="true" />
            </>
          )}
        </button>
      </form>
    </AuthLayout>
  );
}
