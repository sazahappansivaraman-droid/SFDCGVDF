import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { Menu, X } from 'lucide-react';

export interface SidebarNavItem {
  to: string;
  label: string;
  icon: React.ReactNode;
  end?: boolean;
  badge?: number;
}

export const DashboardLayout: React.FC<{
  title: string;
  subtitle: string;
  items: SidebarNavItem[];
  children: React.ReactNode;
}> = ({ title, subtitle, items, children }) => {
  const [drawerOpen, setDrawerOpen] = useState(false);

  const navList = (
    <nav className="space-y-1">
      {items.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          onClick={() => setDrawerOpen(false)}
          className={({ isActive }) =>
            `flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all ${
              isActive
                ? 'bg-gradient-to-r from-purple-600/20 to-cyan-500/15 text-purple-700 dark:text-cyan-300 border border-purple-500/35'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-white/5'
            }`
          }
        >
          <span className="flex items-center gap-2.5">
            {item.icon}
            {item.label}
          </span>
          {typeof item.badge === 'number' && item.badge > 0 && (
            <span className="px-2 py-0.5 text-[10px] font-mono rounded-full bg-cyan-500/20 text-cyan-500">
              {item.badge}
            </span>
          )}
        </NavLink>
      ))}
    </nav>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between lg:hidden mb-4">
        <div>
          <h1 className="font-display font-bold text-lg text-slate-900 dark:text-white">{title}</h1>
          <p className="text-xs text-slate-500">{subtitle}</p>
        </div>
        <button
          type="button"
          onClick={() => setDrawerOpen((v) => !v)}
          className="p-2 rounded-xl nx-card text-slate-700 dark:text-slate-200"
          aria-label="Toggle dashboard sidebar"
        >
          {drawerOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      <div className="grid lg:grid-cols-12 gap-7 items-start">
        <aside
          className={`lg:col-span-3 nx-card p-4 space-y-4 lg:sticky lg:top-20 ${
            drawerOpen ? 'block' : 'hidden lg:block'
          }`}
        >
          <div className="px-2 pb-3 border-b border-slate-200 dark:border-white/10 hidden lg:block">
            <h1 className="font-display font-bold text-base text-slate-900 dark:text-white">
              {title}
            </h1>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{subtitle}</p>
          </div>
          {navList}
        </aside>

        <main className="lg:col-span-9 min-w-0 space-y-6">{children}</main>
      </div>
    </div>
  );
};
