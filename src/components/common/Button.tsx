import React from 'react';

export type ButtonVariant = 'primary' | 'outline' | 'subtle' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  children: React.ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-[#11656b] text-white border border-transparent hover:bg-[#0d5257] active:scale-[0.99] focus-visible:ring-2 focus-visible:ring-[#11656b]/40',
  outline:
    'bg-white text-[#11656b] border border-[#d6e7e6] hover:bg-[#effbfa] hover:border-[#9adfda] active:scale-[0.99] dark:bg-slate-900 dark:text-teal-300 dark:border-slate-700 dark:hover:bg-slate-800',
  subtle:
    'bg-[#d4f3f1] text-[#11656b] border border-[#bde7e4] hover:bg-[#9adfda] active:scale-[0.99] dark:bg-teal-950/60 dark:text-teal-300 dark:border-teal-800',
  danger:
    'bg-[#9d3439] text-white border border-transparent hover:bg-[#82272c] active:scale-[0.99]',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'px-3.5 py-2 text-[12px] rounded-[8px] gap-1.5',
  md: 'px-5 py-[13px] text-[14px] rounded-[10px] gap-2',
  lg: 'px-6 py-[15px] text-[14px] rounded-[10px] gap-2',
};

/**
 * Shared Button primitive matching the Figma `Button / Primary` and `Button / Outline` components.
 */
export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className = '',
  type = 'button',
  children,
  ...props
}) => {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center font-semibold leading-[1.4] whitespace-nowrap transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${variantClasses[variant]} ${sizeClasses[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};
