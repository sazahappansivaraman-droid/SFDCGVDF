import React from 'react';

interface BarItem {
  label: string;
  value: number;
  color: string;
}

export const AdminAnalyticsCharts: React.FC<{
  pipelineCounts: BarItem[];
  membershipSplit: { free: number; premium: number };
  revenueSplit: { membership: number; project: number; currency: string };
}> = ({ pipelineCounts, membershipSplit, revenueSplit }) => {
  const maxVal = Math.max(1, ...pipelineCounts.map((b) => b.value));
  const totalMembers = Math.max(1, membershipSplit.free + membershipSplit.premium);
  const premiumPct = Math.round((membershipSplit.premium / totalMembers) * 100);

  return (
    <div className="grid md:grid-cols-2 gap-6">
      {/* Bar Chart: Pipeline Distribution */}
      <div className="nx-card p-6 space-y-4">
        <div>
          <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
            Studio Workload &amp; Pipeline Overview
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Live counts across consultations, active projects, and completed deliveries
          </p>
        </div>

        <div className="space-y-3 pt-2">
          {pipelineCounts.map((item) => {
            const widthPct = Math.round((item.value / maxVal) * 100);
            return (
              <div key={item.label} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-600 dark:text-slate-300">{item.label}</span>
                  <span className="font-mono font-semibold text-slate-900 dark:text-white">
                    {item.value}
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-slate-200 dark:bg-white/5 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${Math.max(4, widthPct)}%`, background: item.color }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Membership & Revenue Breakdown */}
      <div className="nx-card p-6 space-y-5">
        <div>
          <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
            Memberships &amp; Revenue Breakdown
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Separate tracking for portal memberships vs. game development project invoices
          </p>
        </div>

        <div className="flex items-center gap-6">
          <svg viewBox="0 0 120 120" className="w-28 h-28 shrink-0">
            <circle
              cx="60"
              cy="60"
              r="46"
              fill="none"
              stroke="rgba(148,163,184,0.2)"
              strokeWidth="14"
            />
            <circle
              cx="60"
              cy="60"
              r="46"
              fill="none"
              stroke="url(#nxChartGrad)"
              strokeWidth="14"
              strokeDasharray={`${(premiumPct / 100) * 289} 289`}
              strokeLinecap="round"
              transform="rotate(-90 60 60)"
            />
            <defs>
              <linearGradient id="nxChartGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#8B5CF6" />
                <stop offset="100%" stopColor="#00D4FF" />
              </linearGradient>
            </defs>
            <text
              x="60"
              y="58"
              textAnchor="middle"
              className="fill-slate-900 dark:fill-white font-display font-bold text-lg"
            >
              {premiumPct}%
            </text>
            <text
              x="60"
              y="74"
              textAnchor="middle"
              className="fill-slate-500 text-[9px] font-mono uppercase"
            >
              Premium
            </text>
          </svg>

          <div className="space-y-2.5 text-xs flex-1">
            <div className="flex justify-between">
              <span className="text-slate-500">Free Accounts</span>
              <strong className="font-mono text-slate-900 dark:text-white">
                {membershipSplit.free}
              </strong>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Premium Accounts</span>
              <strong className="font-mono text-cyan-400">{membershipSplit.premium}</strong>
            </div>
            <div className="pt-2 border-t border-slate-200 dark:border-white/10 flex justify-between">
              <span className="text-slate-500">Membership Revenue</span>
              <strong className="font-mono text-purple-400">
                {revenueSplit.currency} {revenueSplit.membership.toLocaleString()}
              </strong>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Project Revenue</span>
              <strong className="font-mono text-emerald-400">
                {revenueSplit.currency} {revenueSplit.project.toLocaleString()}
              </strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
