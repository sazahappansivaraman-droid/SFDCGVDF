import React from 'react';

export const LoadingScreen: React.FC<{ message?: string }> = ({
  message = 'Initializing NEXORA STUDIOS...',
}) => (
  <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 px-4">
    <div className="relative w-14 h-14">
      <div className="absolute inset-0 rounded-full border-2 border-purple-500/20" />
      <div className="absolute inset-0 rounded-full border-2 border-t-cyan-400 border-r-purple-500 animate-spin" />
      <div className="absolute inset-2.5 rounded-full bg-gradient-to-tr from-purple-600 to-cyan-400 opacity-75 animate-pulse" />
    </div>
    <p className="text-sm font-medium text-slate-600 dark:text-slate-300 tracking-wide">
      {message}
    </p>
  </div>
);

export const EmptyState: React.FC<{
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}> = ({ icon, title, description, action }) => (
  <div className="nx-card p-10 text-center flex flex-col items-center justify-center max-w-lg mx-auto">
    <div className="w-14 h-14 rounded-2xl bg-purple-500/10 border border-purple-500/25 flex items-center justify-center text-purple-500 dark:text-cyan-400 mb-4">
      {icon}
    </div>
    <h3 className="text-lg font-display font-semibold text-slate-900 dark:text-white">{title}</h3>
    <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
      {description}
    </p>
    {action && <div className="mt-5">{action}</div>}
  </div>
);
