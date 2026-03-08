'use client';

import { cn } from '@/lib/utils';
import { Loader2 } from 'lucide-react';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

interface ButtonProps {
  variant?: ButtonVariant;
  fullWidth?: boolean;
  disabled?: boolean;
  loading?: boolean;
  size?: 'default' | 'senior';
  onClick?: () => void;
  children: React.ReactNode;
  type?: 'button' | 'submit';
  className?: string;
}

const variantStyles: Record<ButtonVariant, string> = {
  primary: 'bg-brand-forest text-white font-bold hover:bg-brand-moss',
  secondary:
    'bg-white text-brand-forest font-bold border-[1.5px] border-brand-forest hover:bg-brand-pale',
  ghost: 'bg-transparent text-brand-moss hover:underline',
  danger: 'bg-semantic-red text-white font-bold hover:opacity-90',
};

export default function Button({
  variant = 'primary',
  fullWidth = false,
  disabled = false,
  loading = false,
  size = 'default',
  onClick,
  children,
  type = 'button',
  className,
}: ButtonProps) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={cn(
        'rounded-xl transition-all duration-200 flex items-center justify-center gap-2',
        size === 'senior' ? 'h-14' : 'h-13',
        fullWidth && 'w-full',
        disabled || loading
          ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
          : variantStyles[variant],
        'px-6',
        className
      )}
    >
      {loading && <Loader2 className="w-4 h-4 animate-spin" />}
      {children}
    </button>
  );
}
