import React from 'react';
import { Loader2 } from 'lucide-react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'whatsapp';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  icon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  icon,
  className = '',
  disabled,
  ...props
}) => {
  const variants: Record<NonNullable<ButtonProps['variant']>, string> = {
    primary:
      'bg-gradient-to-r from-[#B8860B] via-[#D4AF37] to-[#F5C542] text-black font-bold shadow-glow hover:brightness-110 border border-[#FFD970]/60',
    secondary:
      'bg-[#17130D] dark:bg-white/10 text-[#FFD970] hover:bg-[#241E14] dark:hover:bg-white/15 border border-[#D4AF37]/35',
    outline:
      'bg-transparent border border-[#D4AF37]/50 text-[#8C6D1F] dark:text-[#FFD970] hover:bg-[#D4AF37]/12 hover:border-[#FFD970]',
    ghost:
      'bg-transparent text-slate-700 dark:text-amber-100/80 hover:bg-[#D4AF37]/10',
    danger:
      'bg-rose-600 text-white hover:bg-rose-500 border border-rose-400/30',
    whatsapp:
      'bg-[#1F8A4C] hover:bg-[#25A25A] text-white font-bold border border-emerald-400/40 shadow-[0_0_24px_-6px_rgba(34,197,94,0.45)]',
  };

  const sizes: Record<NonNullable<ButtonProps['size']>, string> = {
    sm: 'px-3.5 py-1.5 text-xs rounded-lg gap-1.5',
    md: 'px-5 py-2.5 text-sm rounded-xl gap-2',
    lg: 'px-6 py-3.5 text-base rounded-xl gap-2.5',
  };

  return (
    <button
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center font-semibold transition-all duration-200 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : icon}
      {children}
    </button>
  );
};
