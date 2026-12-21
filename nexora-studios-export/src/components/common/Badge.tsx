import React from 'react';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'purple' | 'blue' | 'emerald' | 'amber' | 'rose' | 'slate' | 'demo' | 'gold';
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'gold',
  className = '',
}) => {
  const styles: Record<NonNullable<BadgeProps['variant']>, string> = {
    gold: 'bg-[#D4AF37]/15 text-[#8C6D1F] dark:text-[#FFD970] border-[#D4AF37]/40',
    purple: 'bg-[#D4AF37]/15 text-[#8C6D1F] dark:text-[#FFD970] border-[#D4AF37]/40',
    blue: 'bg-[#F5C542]/15 text-[#7A5D14] dark:text-[#FFE28A] border-[#F5C542]/35',
    emerald:
      'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/35',
    amber:
      'bg-amber-500/15 text-amber-800 dark:text-amber-200 border-amber-400/40',
    rose: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/35',
    slate:
      'bg-neutral-500/15 text-neutral-700 dark:text-amber-100/80 border-[#D4AF37]/20',
    demo: 'bg-[#B8860B]/20 text-[#7A5D14] dark:text-[#FFD970] border-[#D4AF37]/45 font-mono uppercase tracking-wider',
  };

  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 text-[11px] font-medium rounded-full border ${styles[variant]} ${className}`}
    >
      {children}
    </span>
  );
};
