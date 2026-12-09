import { Eye, EyeOff } from 'lucide-react';

export default function AuthField({
  id,
  name,
  label,
  type = 'text',
  value,
  onChange,
  onBlur,
  placeholder,
  autoComplete,
  inputMode,
  disabled = false,
  required = true,
  icon: Icon,
  error = '',
  helperText = '',
  isPassword = false,
  showPassword = false,
  onTogglePassword,
  labelHint = null,
}) {
  const describedById = error ? `${id}-error` : helperText ? `${id}-helper` : undefined;
  const inputType = isPassword ? (showPassword ? 'text' : 'password') : type;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-label-md text-on-surface">
          {label}
        </label>
        {labelHint}
      </div>

      <div className="relative flex items-center">
        {Icon && (
          <Icon
            className={`w-5 h-5 absolute left-4 pointer-events-none transition-colors duration-150 ${
              error ? 'text-error' : 'text-on-surface-variant'
            }`}
            aria-hidden="true"
          />
        )}

        <input
          id={id}
          name={name}
          type={inputType}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          placeholder={placeholder}
          autoComplete={autoComplete}
          inputMode={inputMode}
          required={required}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={describedById}
          className={`w-full rounded-md bg-surface-container border text-on-surface placeholder-on-surface-variant py-3.5 text-body-md transition-colors duration-150 ease-out focus:outline-none focus:ring-1 disabled:opacity-60 disabled:cursor-not-allowed ${
            Icon ? 'pl-11' : 'pl-4'
          } ${isPassword ? 'pr-12' : 'pr-4'} ${
            error
              ? 'border-error focus:border-error focus:ring-error'
              : 'border-outline-variant focus:border-primary focus:ring-primary'
          }`}
        />

        {isPassword && onTogglePassword && (
          <button
            type="button"
            onClick={onTogglePassword}
            disabled={disabled}
            aria-label={showPassword ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
            aria-pressed={showPassword}
            className="absolute right-1 inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-md text-on-surface-variant hover:text-primary focus-visible:outline-2 focus-visible:outline-primary transition-colors duration-150 cursor-pointer disabled:opacity-50"
          >
            {showPassword ? (
              <EyeOff className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Eye className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        )}
      </div>

      {error ? (
        <p id={`${id}-error`} role="alert" className="text-body-sm text-error">
          {error}
        </p>
      ) : helperText ? (
        <p id={`${id}-helper`} className="text-body-sm text-on-surface-variant">
          {helperText}
        </p>
      ) : null}
    </div>
  );
}
