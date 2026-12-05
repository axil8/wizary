import * as React from 'react';
import './button.css';

type Variant = 'primary' | 'secondary' | 'ghost' | 'destructive';
type Size = 'sm' | 'md' | 'lg';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  fullWidth?: boolean;
  loading?: boolean;
  iconStart?: React.ReactNode;
  iconEnd?: React.ReactNode;
  /** set when the end icon is directional (arrow/chevron) so it mirrors in RTL */
  directionalEnd?: boolean;
}

/** studio Button — visuals live in button.css and are driven entirely by theme tokens. */
export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', size = 'md', fullWidth, loading, iconStart, iconEnd, directionalEnd, children, disabled, className, ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type="button"
      className={['btn', className].filter(Boolean).join(' ')}
      data-variant={variant}
      data-size={size}
      data-full={fullWidth ? '' : undefined}
      aria-busy={loading || undefined}
      disabled={disabled}
      {...rest}
    >
      {loading ? <span className="btn__spinner" aria-hidden /> : iconStart ? <span className="btn__icon" aria-hidden>{iconStart}</span> : null}
      <span className="btn__label">{children}</span>
      {iconEnd ? <span className="btn__icon" data-directional={directionalEnd ? '' : undefined} aria-hidden>{iconEnd}</span> : null}
    </button>
  );
});
