import { CheckCircle2, Circle } from 'lucide-react';
import { evaluatePasswordStrength } from '../../utils/authValidation';

const BAR_COLORS = {
  1: 'bg-error',
  2: 'bg-warning',
  3: 'bg-primary/80',
  4: 'bg-primary',
};

const LABEL_COLORS = {
  1: 'text-error',
  2: 'text-warning',
  3: 'text-primary',
  4: 'text-primary',
};

export default function PasswordStrengthMeter({ password }) {
  const { score, label, rules } = evaluatePasswordStrength(password);
  const barColor = BAR_COLORS[score] || 'bg-outline-variant';
  const labelColor = LABEL_COLORS[score] || 'text-on-surface-variant';

  return (
    <div className="flex flex-col gap-2.5 pt-0.5" aria-live="polite">
      {password ? (
        <div className="flex flex-col gap-1.5">
          <div className="grid grid-cols-4 gap-1.5" role="progressbar" aria-valuenow={score} aria-valuemin={0} aria-valuemax={4} aria-label={`Password strength: ${label}`}>
            {[1, 2, 3, 4].map((segment) => (
              <span
                key={segment}
                className={`h-1.5 rounded-full transition-colors duration-150 ${
                  score >= segment ? barColor : 'bg-surface-container-high'
                }`}
              />
            ))}
          </div>
          <div className="flex items-center justify-between text-body-sm">
            <span className="text-on-surface-variant">Password strength</span>
            <span className={`font-mono text-label-sm uppercase tracking-wider ${labelColor}`}>
              {label}
            </span>
          </div>
        </div>
      ) : null}

      <ul className="flex flex-wrap gap-x-4 gap-y-1.5">
        {rules.map((rule) => (
          <li
            key={rule.id}
            className={`inline-flex items-center gap-1.5 text-body-sm transition-colors duration-150 ${
              rule.met ? 'text-primary' : 'text-on-surface-variant'
            }`}
          >
            {rule.met ? (
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            ) : (
              <Circle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            )}
            <span>{rule.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
