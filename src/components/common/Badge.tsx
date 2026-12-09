import React from 'react';

export type BadgeVariant = 'green' | 'yellow' | 'red' | 'grey' | 'teal' | 'blue' | 'purple';

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
  size?: 'sm' | 'md';
  dot?: boolean;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'teal',
  className = '',
  size = 'md',
  dot = false,
}) => {
  const variantStyles: Record<BadgeVariant, string> = {
    green: 'bg-[#dde9f8] text-[#042d65] border-[#c6daf6] dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800',
    teal: 'bg-[#dde9f8] text-[#042d65] border-[#c6daf6] dark:bg-teal-950/40 dark:text-teal-300 dark:border-teal-800',
    blue: 'bg-[#b7cef2] text-[#071e40] border-[#9bbbe9] dark:bg-sky-950/40 dark:text-sky-300 dark:border-sky-800',
    yellow: 'bg-[#fff0db] text-[#8a4117] border-[#f4d7ac] dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800',
    red: 'bg-[#fde9e8] text-[#9d3439] border-[#f4c7c5] dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800',
    grey: 'bg-[#f4f7fc] text-[#435878] border-[#d5e1f0] dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
    purple: 'bg-purple-50 text-purple-800 border-purple-200 dark:bg-purple-950/40 dark:text-purple-300 dark:border-purple-800',
  };

  const sizeStyles = {
    sm: 'text-[11px] px-2 py-[3px] font-semibold',
    md: 'text-[11px] px-2.5 py-[5px] font-semibold',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-[6px] border leading-none whitespace-nowrap ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
    >
      {dot && <span className="w-1.5 h-1.5 rounded-full bg-current opacity-80" />}
      {children}
    </span>
  );
};

export const getStatusBadgeVariant = (status: string): BadgeVariant => {
  switch (status.toLowerCase()) {
    case 'active':
    case 'available':
    case 'completed':
    case 'pass':
    case 'licence_received':
    case 'scheduled':
    case 'converted':
      return 'green';
    case 'new':
    case 'up_next':
    case 'case_open':
      return 'blue';
    case 'hold':
    case 'on_leave':
    case 'service':
    case 'pending':
    case 'training_ongoing':
    case 'test_booked':
    case 'contacted':
    case 'follow_up':
    case 'overdue':
      return 'yellow';
    case 'cancelled':
    case 'not_available':
    case 'fail':
    case 'absent':
    case 'expired':
    case 'conflict':
    case 'closed':
      return 'red';
    default:
      return 'grey';
  }
};
