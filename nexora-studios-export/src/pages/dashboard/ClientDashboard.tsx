import React, { useCallback, useEffect, useState } from 'react';
import { Link, Navigate, Route, Routes } from 'react-router-dom';
import {
  Bell,
  Bookmark,
  CheckCircle2,
  CreditCard,
  Crown,
  Download,
  FileText,
  FolderKanban,
  Gift,
  LayoutDashboard,
  LifeBuoy,
  MessageSquare,
  Send,
  Settings,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { PROJECT_STAGES } from '../../config/constants';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { dataService } from '../../services/dataService';
import { formatBytes, uploadProjectFile } from '../../services/storageService';
import {
  AppNotification,
  ConsultationRequest,
  GameProject,
  Invoice,
  MembershipConfig,
  PaymentRecord,
  PortfolioProject,
  ProjectMessage,
  Quotation,
  SupportTicket,
} from '../../types';
import { DEFAULT_MEMBERSHIP_CONFIG } from '../../data/demoSeed';
import { DashboardLayout, SidebarNavItem } from '../../components/layout/DashboardLayout';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/LoadingScreen';
import { SeoHead } from '../../components/common/SeoHead';

export const ClientDashboard: React.FC = () => {
  const { user, updateAccountProfile, changePassword, sendVerificationEmail, verifyPreviewEmail, isPreviewMode } =
    useAuth();
  const { showToast } = useToast();

  const [projects, setProjects] = useState<GameProject[]>([]);
  const [consultations, setConsultations] = useState<ConsultationRequest[]>([]);
  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [portfolio, setPortfolio] = useState<PortfolioProject[]>([]);
  const [membershipConfig, setMembershipConfig] =
    useState<MembershipConfig>(DEFAULT_MEMBERSHIP_CONFIG);

  const loadClientData = useCallback(async () => {
    if (!user) return;
    const [projs, cons, quotes, invs, pays, tkts, notifs, port, memCfg] = await Promise.all([
      dataService.getProjects(user.uid),
      dataService.getConsultations(user.uid),
      dataService.getQuotations(user.uid),
      dataService.getInvoices(user.uid),
      dataService.getPayments(user.uid),
      dataService.getTickets(user.uid),
      dataService.getNotifications(user.uid),
      dataService.getPortfolio(false),
      dataService.getMembershipConfig(),
    ]);
    setProjects(projs);
    setConsultations(cons);
    setQuotations(quotes);
    setInvoices(invs);
    setPayments(pays);
    setTickets(tkts);
    setNotifications(notifs);
    setPortfolio(port);
    setMembershipConfig(memCfg);
  }, [user]);

  useEffect(() => {
    loadClientData();
  }, [loadClientData]);

  if (!user) return <Navigate to="/auth" replace />;

  const unreadNotifs = notifications.filter((n) => !n.read).length;

  const navItems: SidebarNavItem[] = [
    { to: '/dashboard', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" />, end: true },
    { to: '/dashboard/projects', label: 'My Projects', icon: <FolderKanban className="w-4 h-4" />, badge: projects.length },
    { to: '/dashboard/consultations', label: 'Consultations', icon: <Sparkles className="w-4 h-4" />, badge: consultations.length },
    { to: '/dashboard/billing', label: 'Quotes & Billing', icon: <CreditCard className="w-4 h-4" /> },
    { to: '/dashboard/membership', label: 'Membership', icon: <Crown className="w-4 h-4" /> },
    { to: '/dashboard/messages', label: 'Messages', icon: <MessageSquare className="w-4 h-4" /> },
    { to: '/dashboard/support', label: 'Support Tickets', icon: <LifeBuoy className="w-4 h-4" /> },
    { to: '/dashboard/saved', label: 'Saved & Recent', icon: <Bookmark className="w-4 h-4" /> },
    { to: '/dashboard/notifications', label: 'Notifications', icon: <Bell className="w-4 h-4" />, badge: unreadNotifs },
    { to: '/dashboard/referrals', label: 'Referral Program', icon: <Gift className="w-4 h-4" /> },
    { to: '/dashboard/settings', label: 'Account Settings', icon: <Settings className="w-4 h-4" /> },
  ];

  return (
    <DashboardLayout
      title="Client Portal"
      subtitle={`${user.name} · ${user.membershipPlan.toUpperCase()} Tier`}
      items={navItems}
    >
      <SeoHead title="Client Dashboard" />
      <Routes>
        <Route
          index
          element={
            <OverviewPanel
              user={user}
              projects={projects}
              consultations={consultations}
              quotations={quotations}
              invoices={invoices}
              notifications={notifications}
            />
          }
        />
        <Route path="projects" element={<ClientProjectsPanel projects={projects} />} />
        <Route path="consultations" element={<ClientConsultationsPanel consultations={consultations} />} />
        <Route
          path="billing"
          element={
            <ClientBillingPanel
              quotations={quotations}
              invoices={invoices}
              payments={payments}
              onRefresh={loadClientData}
            />
          }
        />
        <Route
          path="membership"
          element={
            <ClientMembershipPanel
              user={user}
              config={membershipConfig}
              onCancel={async () => {
                await updateAccountProfile({ membershipPlan: 'free', membershipStatus: 'cancelled' });
                showToast('Subscription Cancelled', 'Your plan has returned to Free status.', 'info');
              }}
            />
          }
        />
        <Route path="messages" element={<ClientMessagesPanel user={user} projects={projects} />} />
        <Route
          path="support"
          element={<ClientSupportPanel user={user} tickets={tickets} onRefresh={loadClientData} />}
        />
        <Route path="saved" element={<ClientSavedPanel user={user} portfolio={portfolio} />} />
        <Route
          path="notifications"
          element={
            <ClientNotificationsPanel
              notifications={notifications}
              onRead={async (id) => {
                await dataService.markNotificationRead(id);
                loadClientData();
              }}
            />
          }
        />
        <Route path="referrals" element={<ClientReferralPanel user={user} />} />
        <Route
          path="settings"
          element={
            <ClientSettingsPanel
              user={user}
              isPreviewMode={isPreviewMode}
              onUpdate={updateAccountProfile}
              onChangePassword={changePassword}
              onSendVerify={sendVerificationEmail}
              onVerifyPreview={verifyPreviewEmail}
            />
          }
        />
      </Routes>
    </DashboardLayout>
  );
};

// ---------------- SUB-PANELS ----------------
const OverviewPanel: React.FC<{
  user: NonNullable<ReturnType<typeof useAuth>['user']>;
  projects: GameProject[];
  consultations: ConsultationRequest[];
  quotations: Quotation[];
  invoices: Invoice[];
  notifications: AppNotification[];
}> = ({ user, projects, consultations, quotations, invoices, notifications }) => (
  <div className="space-y-6">
    <div className="nx-card p-6 flex flex-wrap items-center justify-between gap-4 bg-gradient-to-r from-purple-950/30 to-cyan-950/20">
      <div>
        <div className="flex items-center gap-2">
          <Badge variant={user.membershipPlan === 'premium' ? 'purple' : 'emerald'}>
            {user.membershipPlan.toUpperCase()} MEMBERSHIP
          </Badge>
          {user.emailVerified ? (
            <Badge variant="blue">Verified Email</Badge>
          ) : (
            <Badge variant="amber">Email Unverified</Badge>
          )}
        </div>
        <h2 className="font-display font-bold text-2xl text-slate-900 dark:text-white mt-2">
          Welcome, {user.name}
        </h2>
        <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
          Track active custom game builds, consultation requests, quotations, and studio messages.
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Link to="/consultation">
          <Button size="sm">New Consultation</Button>
        </Link>
        {user.role === 'admin' && (
          <Link to="/admin">
            <Button size="sm" variant="outline">
              Open Admin Console
            </Button>
          </Link>
        )}
      </div>
    </div>

    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
      {[
        { label: 'Active Projects', val: projects.length },
        { label: 'Consultations', val: consultations.length },
        { label: 'Quotations', val: quotations.length },
        { label: 'Open Invoices', val: invoices.filter((i) => i.status !== 'paid').length },
      ].map((kpi) => (
        <div key={kpi.label} className="nx-card p-4">
          <p className="text-xs text-slate-500">{kpi.label}</p>
          <p className="text-2xl font-display font-bold text-slate-900 dark:text-white mt-1">
            {kpi.val}
          </p>
        </div>
      ))}
    </div>

    <div className="nx-card p-6 space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
          Recent Notifications
        </h3>
        <Link to="/dashboard/notifications" className="text-xs text-cyan-400 hover:underline">
          View All
        </Link>
      </div>
      {notifications.length === 0 ? (
        <p className="text-xs text-slate-500">No notifications yet.</p>
      ) : (
        <div className="space-y-2">
          {notifications.slice(0, 4).map((n) => (
            <div
              key={n.id}
              className="p-3 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 text-xs flex justify-between gap-2"
            >
              <div>
                <p className="font-semibold text-slate-900 dark:text-white">{n.title}</p>
                <p className="text-slate-600 dark:text-slate-400">{n.body}</p>
              </div>
              {!n.read && <Badge variant="blue">New</Badge>}
            </div>
          ))}
        </div>
      )}
    </div>
  </div>
);

const ClientProjectsPanel: React.FC<{ projects: GameProject[] }> = ({ projects }) => (
  <div className="space-y-5">
    <h2 className="font-display font-bold text-2xl text-slate-900 dark:text-white">
      My Custom Game Projects
    </h2>
    {projects.length === 0 ? (
      <EmptyState
        icon={<FolderKanban className="w-6 h-6" />}
        title="No Active Development Projects Yet"
        description="Once you submit a consultation and approve a studio quotation, your 10-stage project tracker, milestones, reports, and build downloads appear here."
        action={
          <Link to="/consultation">
            <Button>Request a Consultation</Button>
          </Link>
        }
      />
    ) : (
      projects.map((proj) => {
        const currentIdx = PROJECT_STAGES.indexOf(proj.stage);
        return (
          <div key={proj.id} className="nx-card p-6 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <span className="text-[11px] font-mono text-cyan-400">{proj.projectCode}</span>
                <h3 className="font-display font-bold text-xl text-slate-900 dark:text-white">
                  {proj.title}
                </h3>
                <p className="text-xs text-slate-500">
                  {proj.gameType} · {proj.platforms.join(', ')}
                </p>
              </div>
              <div className="text-right">
                <Badge variant="purple">{proj.stage}</Badge>
                <p className="text-xs font-mono text-emerald-400 mt-1">
                  {proj.progressPercent}% Complete
                </p>
              </div>
            </div>

            {/* 10-Stage Tracker */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {PROJECT_STAGES.map((st, idx) => {
                const done = idx <= currentIdx;
                return (
                  <div
                    key={st}
                    className={`p-2.5 rounded-xl border text-[11px] ${
                      done
                        ? 'border-cyan-400/50 bg-cyan-500/10 text-cyan-700 dark:text-cyan-200 font-semibold'
                        : 'border-slate-200 dark:border-white/10 text-slate-400'
                    }`}
                  >
                    {idx + 1}. {st}
                  </div>
                );
              })}
            </div>

            {/* Milestones & Files & Builds */}
            <div className="grid md:grid-cols-2 gap-4 pt-2">
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 space-y-2">
                <h4 className="font-semibold text-xs text-slate-900 dark:text-white">
                  Milestones &amp; Reports ({proj.milestones.length})
                </h4>
                {proj.milestones.length === 0 && (
                  <p className="text-xs text-slate-500">Milestones will be posted by your producer.</p>
                )}
                {proj.milestones.map((m) => (
                  <div key={m.id} className="flex items-center justify-between text-xs">
                    <span className={m.completed ? 'line-through text-slate-400' : ''}>{m.title}</span>
                    <span className="font-mono text-[11px] text-slate-500">{m.dueDate}</span>
                  </div>
                ))}
                {proj.reports.map((r) => (
                  <div key={r.id} className="pt-2 border-t border-slate-200 dark:border-white/10 text-xs">
                    <p className="font-semibold text-purple-400">{r.title}</p>
                    <p className="text-slate-600 dark:text-slate-300">{r.summary}</p>
                  </div>
                ))}
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 space-y-2">
                <h4 className="font-semibold text-xs text-slate-900 dark:text-white">
                  Shared Files &amp; Final Game Builds
                </h4>
                {[...proj.sharedFiles, ...proj.finalBuilds].length === 0 ? (
                  <p className="text-xs text-slate-500">No deliverables uploaded yet.</p>
                ) : (
                  [...proj.sharedFiles, ...proj.finalBuilds].map((f) => (
                    <a
                      key={f.id}
                      href={f.url}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-between text-xs text-cyan-400 hover:underline"
                    >
                      <span className="truncate">{f.name}</span>
                      <Download className="w-3.5 h-3.5 shrink-0" />
                    </a>
                  ))
                )}
              </div>
            </div>
          </div>
        );
      })
    )}
  </div>
);

const ClientConsultationsPanel: React.FC<{ consultations: ConsultationRequest[] }> = ({
  consultations,
}) => (
  <div className="space-y-4">
    <div className="flex items-center justify-between">
      <h2 className="font-display font-bold text-2xl text-slate-900 dark:text-white">
        My Consultation Requests
      </h2>
      <Link to="/consultation">
        <Button size="sm">New Request</Button>
      </Link>
    </div>
    {consultations.length === 0 ? (
      <EmptyState
        icon={<Sparkles className="w-6 h-6" />}
        title="No Consultations Submitted"
        description="Use our Consultation Centre to discuss your game concept with our producers."
      />
    ) : (
      consultations.map((c) => (
        <div key={c.id} className="nx-card p-5 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-xs text-cyan-400">{c.trackingId}</span>
            <Badge variant="purple">{c.status.toUpperCase()}</Badge>
          </div>
          <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
            {c.projectTitle}
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            {c.gameType} · {c.estimatedBudget}
          </p>
          {c.scheduledSlot && (
            <p className="text-xs text-emerald-400">Scheduled Slot: {c.scheduledSlot}</p>
          )}
          {c.adminNotes && (
            <p className="text-xs text-slate-500">Agency Note: {c.adminNotes}</p>
          )}
        </div>
      ))
    )}
  </div>
);

const ClientBillingPanel: React.FC<{
  quotations: Quotation[];
  invoices: Invoice[];
  payments: PaymentRecord[];
  onRefresh: () => Promise<void>;
}> = ({ quotations, invoices, payments, onRefresh }) => {
  const { showToast } = useToast();
  const [payingId, setPayingId] = useState<string | null>(null);

  const handleQuoteDecision = async (q: Quotation, status: 'accepted' | 'declined') => {
    await dataService.saveQuotation({ ...q, status });
    showToast(`Quotation ${status}`, q.quoteNumber, 'success');
    await onRefresh();
  };

  const handlePayInvoice = async (inv: Invoice) => {
    setPayingId(inv.id);
    try {
      const res = await dataService.payProjectInvoice(inv);
      if (res.checkoutUrl) {
        window.location.href = res.checkoutUrl;
        return;
      }
      showToast('Invoice Paid', `Payment recorded for ${inv.invoiceNumber}.`, 'success');
      await onRefresh();
    } catch (err) {
      showToast('Payment Error', (err as Error).message, 'error');
    } finally {
      setPayingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="font-display font-bold text-2xl text-slate-900 dark:text-white">
        Quotations, Project Invoices &amp; Payment History
      </h2>

      {/* Quotations */}
      <div className="nx-card p-6 space-y-4">
        <h3 className="font-display font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
          <FileText className="w-4 h-4 text-purple-400" /> Project Quotations
        </h3>
        {quotations.length === 0 ? (
          <p className="text-xs text-slate-500">No project quotations issued yet.</p>
        ) : (
          quotations.map((q) => (
            <div
              key={q.id}
              className="p-4 rounded-xl border border-slate-200 dark:border-white/10 space-y-3"
            >
              <div className="flex flex-wrap justify-between gap-2">
                <div>
                  <span className="font-mono text-xs text-cyan-400">{q.quoteNumber}</span>
                  <h4 className="font-semibold text-sm text-slate-900 dark:text-white">
                    {q.projectTitle}
                  </h4>
                </div>
                <div className="text-right">
                  <Badge variant="blue">{q.status.toUpperCase()}</Badge>
                  <p className="font-mono font-bold text-sm mt-1">
                    {q.currency} {q.totalAmount.toLocaleString()}
                  </p>
                </div>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300">{q.scopeSummary}</p>
              <p className="text-[11px] text-slate-500">Schedule: {q.paymentSchedule}</p>
              {q.status === 'sent' && (
                <div className="flex gap-2">
                  <Button size="sm" onClick={() => handleQuoteDecision(q, 'accepted')}>
                    Accept Quotation
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleQuoteDecision(q, 'declined')}
                  >
                    Decline
                  </Button>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Invoices */}
      <div className="nx-card p-6 space-y-4">
        <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
          Invoices
        </h3>
        {invoices.length === 0 ? (
          <p className="text-xs text-slate-500">No invoices available.</p>
        ) : (
          invoices.map((inv) => (
            <div
              key={inv.id}
              className="p-4 rounded-xl border border-slate-200 dark:border-white/10 flex flex-wrap items-center justify-between gap-3"
            >
              <div>
                <span className="font-mono text-xs text-purple-400">{inv.invoiceNumber}</span>
                <p className="font-semibold text-sm text-slate-900 dark:text-white">
                  {inv.description}
                </p>
                <p className="text-[11px] text-slate-500">
                  Type: {inv.billingType.toUpperCase()} · Due: {inv.dueDate}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-mono font-bold text-sm">
                  {inv.currency} {inv.amount.toLocaleString()}
                </span>
                {inv.status === 'paid' ? (
                  <Badge variant="emerald">PAID</Badge>
                ) : (
                  <Button
                    size="sm"
                    loading={payingId === inv.id}
                    onClick={() => handlePayInvoice(inv)}
                  >
                    Pay Invoice
                  </Button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Payment Records */}
      <div className="nx-card p-6 space-y-3">
        <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
          Transaction History
        </h3>
        {payments.length === 0 ? (
          <p className="text-xs text-slate-500">No transactions recorded yet.</p>
        ) : (
          payments.map((p) => (
            <div
              key={p.id}
              className="flex flex-wrap items-center justify-between text-xs py-2 border-b border-slate-200 dark:border-white/10"
            >
              <div>
                <span className="font-mono text-cyan-400">{p.transactionRef}</span>
                <span className="ml-2 text-slate-500">({p.billingType})</span>
              </div>
              <span className="font-mono font-semibold">
                {p.currency} {p.amount.toLocaleString()} · {p.status.toUpperCase()}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

const ClientMembershipPanel: React.FC<{
  user: NonNullable<ReturnType<typeof useAuth>['user']>;
  config: MembershipConfig;
  onCancel: () => Promise<void>;
}> = ({ user, config, onCancel }) => (
  <div className="nx-card p-6 space-y-5">
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div>
        <Badge variant={user.membershipPlan === 'premium' ? 'purple' : 'emerald'}>
          {user.membershipPlan.toUpperCase()} PLAN
        </Badge>
        <h2 className="font-display font-bold text-2xl text-slate-900 dark:text-white mt-2">
          Membership Subscription Status
        </h2>
        <p className="text-xs text-slate-500 mt-1">
          Status: <strong className="uppercase">{user.membershipStatus}</strong>
          {user.renewalDate &&
            ` · Renewal Date: ${new Date(user.renewalDate).toLocaleDateString()}`}
        </p>
      </div>
      <div className="flex gap-2">
        <Link to="/pricing">
          <Button size="sm">Compare / Upgrade Plan</Button>
        </Link>
        {user.membershipPlan === 'premium' && user.membershipStatus === 'active' && (
          <Button size="sm" variant="danger" onClick={onCancel}>
            Cancel Membership
          </Button>
        )}
      </div>
    </div>

    <div className="p-4 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 space-y-2">
      <p className="text-xs font-semibold text-slate-900 dark:text-white">Included Benefits</p>
      <ul className="grid sm:grid-cols-2 gap-2 text-xs text-slate-600 dark:text-slate-300">
        {(user.membershipPlan === 'premium' ? config.premiumBenefits : config.freeBenefits).map(
          (b) => (
            <li key={b} className="flex items-start gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
              <span>{b}</span>
            </li>
          )
        )}
      </ul>
    </div>
  </div>
);

const ClientMessagesPanel: React.FC<{
  user: NonNullable<ReturnType<typeof useAuth>['user']>;
  projects: GameProject[];
}> = ({ user, projects }) => {
  const [selectedThread, setSelectedThread] = useState(
    projects[0]?.id || `general-${user.uid}`
  );
  const [messages, setMessages] = useState<ProjectMessage[]>([]);
  const [text, setText] = useState('');

  const loadMsgs = useCallback(() => {
    dataService.getMessages(selectedThread).then(setMessages);
  }, [selectedThread]);

  useEffect(() => {
    loadMsgs();
  }, [loadMsgs]);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    await dataService.sendMessage({
      threadId: selectedThread,
      senderId: user.uid,
      senderName: user.name,
      senderRole: user.role,
      content: text.trim(),
    });
    setText('');
    loadMsgs();
  };

  return (
    <div className="nx-card p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display font-bold text-xl text-slate-900 dark:text-white">
          Agency &amp; Project Conversations
        </h2>
        <select
          value={selectedThread}
          onChange={(e) => setSelectedThread(e.target.value)}
          className="px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-[#141826] border border-slate-300 dark:border-white/10 text-xs"
        >
          <option value={`general-${user.uid}`}>Direct Agency Thread</option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>
              Project: {p.title}
            </option>
          ))}
        </select>
      </div>

      <div className="h-72 overflow-y-auto p-4 rounded-xl bg-slate-50 dark:bg-black/30 border border-slate-200 dark:border-white/10 space-y-3">
        {messages.length === 0 && (
          <p className="text-xs text-slate-500 text-center py-12">
            Start a direct conversation with our production team below.
          </p>
        )}
        {messages.map((m) => (
          <div
            key={m.id}
            className={`p-3 rounded-xl max-w-[80%] text-xs ${
              m.senderId === user.uid
                ? 'ml-auto bg-purple-600 text-white'
                : 'bg-white dark:bg-white/10 text-slate-800 dark:text-slate-100'
            }`}
          >
            <p className="font-semibold text-[11px] opacity-80">
              {m.senderName} ({m.senderRole})
            </p>
            <p className="mt-1">{m.content}</p>
          </div>
        ))}
      </div>

      <form onSubmit={send} className="flex gap-2">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Write a message to NEXORA STUDIOS..."
          className="flex-1 px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-sm text-slate-900 dark:text-white"
        />
        <Button type="submit" icon={<Send className="w-4 h-4" />}>
          Send
        </Button>
      </form>
    </div>
  );
};

const ClientSupportPanel: React.FC<{
  user: NonNullable<ReturnType<typeof useAuth>['user']>;
  tickets: SupportTicket[];
  onRefresh: () => Promise<void>;
}> = ({ user, tickets, onRefresh }) => {
  const { showToast } = useToast();
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState<SupportTicket['category']>('General');
  const [message, setMessage] = useState('');

  const submitTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) return;
    await dataService.createTicket({
      userId: user.uid,
      userEmail: user.email,
      subject: subject.trim(),
      category,
      priority: user.membershipPlan === 'premium' ? 'priority' : 'normal',
      message: message.trim(),
    });
    setSubject('');
    setMessage('');
    showToast('Support Ticket Created', 'Our support desk has received your ticket.', 'success');
    await onRefresh();
  };

  return (
    <div className="space-y-6">
      <form onSubmit={submitTicket} className="nx-card p-6 space-y-4">
        <h2 className="font-display font-bold text-xl text-slate-900 dark:text-white">
          Create Support Ticket
        </h2>
        <div className="grid sm:grid-cols-2 gap-3">
          <input
            type="text"
            required
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Ticket subject"
            className="px-4 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-sm"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as SupportTicket['category'])}
            className="px-4 py-2 rounded-xl bg-slate-50 dark:bg-[#141826] border border-slate-300 dark:border-white/10 text-sm"
          >
            {['General', 'Project', 'Billing', 'Technical', 'Membership'].map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <textarea
          rows={3}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Describe your issue or request..."
          className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-sm"
        />
        <Button type="submit" size="sm">
          Submit Ticket ({user.membershipPlan === 'premium' ? 'Priority SLA' : 'Standard'})
        </Button>
      </form>

      <div className="space-y-3">
        {tickets.map((t) => (
          <div key={t.id} className="nx-card p-5 space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="font-mono text-cyan-400">{t.ticketCode}</span>
              <Badge variant={t.status === 'resolved' ? 'emerald' : 'amber'}>
                {t.status.toUpperCase()}
              </Badge>
            </div>
            <h3 className="font-semibold text-sm text-slate-900 dark:text-white">{t.subject}</h3>
            <p className="text-xs text-slate-600 dark:text-slate-300">{t.message}</p>
            {t.adminReply && (
              <div className="p-3 rounded-xl bg-purple-500/10 border border-purple-500/25 text-xs">
                <strong>Studio Reply:</strong> {t.adminReply}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

const ClientSavedPanel: React.FC<{
  user: NonNullable<ReturnType<typeof useAuth>['user']>;
  portfolio: PortfolioProject[];
}> = ({ user, portfolio }) => {
  const saved = portfolio.filter((p) => user.savedProjects.includes(p.id));
  const recent = user.recentlyViewed
    .map((id) => portfolio.find((p) => p.id === id))
    .filter((p): p is PortfolioProject => Boolean(p));

  return (
    <div className="space-y-6">
      <div className="nx-card p-6 space-y-3">
        <h2 className="font-display font-bold text-xl text-slate-900 dark:text-white">
          Saved Favourite Projects ({saved.length})
        </h2>
        {saved.length === 0 ? (
          <p className="text-xs text-slate-500">Bookmark projects from the Portfolio page to save them here.</p>
        ) : (
          <div className="grid sm:grid-cols-2 gap-3">
            {saved.map((p) => (
              <Link
                key={p.id}
                to={`/projects/${p.slug}`}
                className="p-3.5 rounded-xl border border-slate-200 dark:border-white/10 hover:border-cyan-400"
              >
                <p className="font-semibold text-sm text-slate-900 dark:text-white">{p.title}</p>
                <p className="text-xs text-slate-500">{p.category}</p>
              </Link>
            ))}
          </div>
        )}
      </div>

      <div className="nx-card p-6 space-y-3">
        <h2 className="font-display font-bold text-xl text-slate-900 dark:text-white">
          Recently Viewed Projects
        </h2>
        {recent.length === 0 ? (
          <p className="text-xs text-slate-500">No recently viewed projects yet.</p>
        ) : (
          <div className="grid sm:grid-cols-2 gap-3">
            {recent.map((p) => (
              <Link
                key={p.id}
                to={`/projects/${p.slug}`}
                className="p-3.5 rounded-xl border border-slate-200 dark:border-white/10 hover:border-purple-400"
              >
                <p className="font-semibold text-sm text-slate-900 dark:text-white">{p.title}</p>
                <p className="text-xs text-slate-500">{p.tagline}</p>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const ClientNotificationsPanel: React.FC<{
  notifications: AppNotification[];
  onRead: (id: string) => Promise<void>;
}> = ({ notifications, onRead }) => (
  <div className="nx-card p-6 space-y-4">
    <h2 className="font-display font-bold text-xl text-slate-900 dark:text-white">
      Notification Centre
    </h2>
    {notifications.length === 0 ? (
      <p className="text-xs text-slate-500">You are all caught up.</p>
    ) : (
      <div className="space-y-2.5">
        {notifications.map((n) => (
          <div
            key={n.id}
            className="p-4 rounded-xl border border-slate-200 dark:border-white/10 flex items-center justify-between gap-4"
          >
            <div className="text-xs">
              <p className="font-semibold text-slate-900 dark:text-white">{n.title}</p>
              <p className="text-slate-600 dark:text-slate-400 mt-0.5">{n.body}</p>
            </div>
            {!n.read && (
              <Button size="sm" variant="outline" onClick={() => onRead(n.id)}>
                Mark Read
              </Button>
            )}
          </div>
        ))}
      </div>
    )}
  </div>
);

const ClientReferralPanel: React.FC<{
  user: NonNullable<ReturnType<typeof useAuth>['user']>;
}> = ({ user }) => {
  const { showToast } = useToast();
  const shareUrl = `${window.location.origin}/auth?mode=signup&ref=${user.referralCode}`;

  return (
    <div className="nx-card p-6 space-y-4">
      <Badge variant="purple">Studio Referral Program</Badge>
      <h2 className="font-display font-bold text-2xl text-slate-900 dark:text-white">
        Share NEXORA STUDIOS With Fellow Creators
      </h2>
      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
        Share your unique client referral code when recommending studios, founders, or publishers
        to NEXORA STUDIOS.
      </p>
      <div className="p-4 rounded-xl bg-slate-100 dark:bg-white/5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-mono text-slate-500">Your Referral Code</p>
          <p className="font-mono font-bold text-lg text-cyan-400">{user.referralCode}</p>
        </div>
        <Button
          size="sm"
          onClick={() => {
            navigator.clipboard?.writeText(shareUrl);
            showToast('Referral Link Copied', shareUrl, 'success');
          }}
        >
          Copy Invite Link
        </Button>
      </div>
    </div>
  );
};

const ClientSettingsPanel: React.FC<{
  user: NonNullable<ReturnType<typeof useAuth>['user']>;
  isPreviewMode: boolean;
  onUpdate: (updates: Record<string, unknown>) => Promise<void>;
  onChangePassword: (curr: string, next: string) => Promise<void>;
  onSendVerify: () => Promise<void>;
  onVerifyPreview: () => Promise<void>;
}> = ({ user, isPreviewMode, onUpdate, onChangePassword, onSendVerify, onVerifyPreview }) => {
  const { showToast } = useToast();
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone || '');
  const [company, setCompany] = useState(user.company || '');
  const [currPass, setCurrPass] = useState('');
  const [newPass, setNewPass] = useState('');

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const uploaded = await uploadProjectFile(file, `avatars/${user.uid}`);
      await onUpdate({ photoURL: uploaded.url });
      showToast('Profile Photo Updated', `${uploaded.name} (${formatBytes(uploaded.size)})`, 'success');
    } catch (err) {
      showToast('Upload Failed', (err as Error).message, 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="nx-card p-6 space-y-5">
        <h2 className="font-display font-bold text-xl text-slate-900 dark:text-white">
          Profile &amp; Account Settings
        </h2>

        <div className="flex flex-wrap items-center gap-4">
          {user.photoURL ? (
            <img
              src={user.photoURL}
              alt={user.name}
              className="w-16 h-16 rounded-2xl object-cover border border-purple-500/30"
            />
          ) : (
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-600 to-cyan-400 text-white font-display font-bold text-xl flex items-center justify-center">
              {user.name.slice(0, 1).toUpperCase()}
            </div>
          )}
          <label className="px-3.5 py-2 rounded-xl border border-purple-500/40 text-xs font-semibold cursor-pointer hover:bg-purple-500/10">
            Upload Profile Picture
            <input type="file" accept=".png,.jpg,.jpeg,.webp" onChange={handleAvatarUpload} className="hidden" />
          </label>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-slate-500 mb-1">Full Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1">Phone</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1">Company / Studio</label>
            <input
              type="text"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1">Email Status</label>
            <div className="flex items-center gap-2 pt-2">
              {user.emailVerified ? (
                <Badge variant="emerald">
                  <ShieldCheck className="w-3.5 h-3.5" /> Verified
                </Badge>
              ) : (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={async () => {
                    if (isPreviewMode) {
                      await onVerifyPreview();
                      showToast('Email Verified', 'Preview account verified.', 'success');
                    } else {
                      await onSendVerify();
                      showToast('Verification Email Sent', user.email, 'success');
                    }
                  }}
                >
                  Verify Email
                </Button>
              )}
            </div>
          </div>
        </div>

        <Button
          size="sm"
          onClick={async () => {
            await onUpdate({ name, phone, company });
            showToast('Profile Saved', 'Your account profile was updated.', 'success');
          }}
        >
          Save Profile Changes
        </Button>
      </div>

      {/* Security */}
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          try {
            await onChangePassword(currPass, newPass);
            setCurrPass('');
            setNewPass('');
            showToast('Password Updated', 'Your password has been changed.', 'success');
          } catch (err) {
            showToast('Password Change Failed', (err as Error).message, 'error');
          }
        }}
        className="nx-card p-6 space-y-4"
      >
        <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
          Account Security &amp; Password
        </h3>
        <div className="grid sm:grid-cols-2 gap-4">
          <input
            type="password"
            required
            value={currPass}
            onChange={(e) => setCurrPass(e.target.value)}
            placeholder="Current password"
            className="px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-sm"
          />
          <input
            type="password"
            required
            minLength={8}
            value={newPass}
            onChange={(e) => setNewPass(e.target.value)}
            placeholder="New password (min 8 chars)"
            className="px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-sm"
          />
        </div>
        <Button type="submit" size="sm" variant="secondary">
          Update Password
        </Button>
      </form>
    </div>
  );
};
