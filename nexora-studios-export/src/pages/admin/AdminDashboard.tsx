import React, { useCallback, useEffect, useState } from 'react';
import { Route, Routes } from 'react-router-dom';
import {
  Briefcase,
  CreditCard,
  FileEdit,
  FolderKanban,
  Gamepad2,
  LayoutDashboard,
  LifeBuoy,
  Plus,
  Sparkles,
  Star,
  Users,
  Wrench,
} from 'lucide-react';
import { CONSULTATION_STATUSES, PROJECT_STAGES } from '../../config/constants';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { dataService, generateTrackingId } from '../../services/dataService';
import { uploadProjectFile } from '../../services/storageService';
import {
  AgencyService,
  BlogPost,
  CompanyContent,
  ConsultationRequest,
  ConsultationStatus,
  CustomerReview,
  FaqItem,
  GameProject,
  Invoice,
  MembershipConfig,
  PaymentRecord,
  PortfolioProject,
  ProjectStage,
  Quotation,
  SupportTicket,
  TeamMember,
  UserProfile,
} from '../../types';
import { DEFAULT_COMPANY_CONTENT, DEFAULT_MEMBERSHIP_CONFIG } from '../../data/demoSeed';
import { DashboardLayout, SidebarNavItem } from '../../components/layout/DashboardLayout';
import { AdminAnalyticsCharts } from '../../components/charts/AdminAnalyticsCharts';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { SeoHead } from '../../components/common/SeoHead';
import {
  AdminCmsPanel,
  AdminPortfolioPanel,
  AdminReviewsPanel,
  AdminServicesTeamPanel,
  AdminTicketsMessagesPanel,
  AdminUsersMembershipPanel,
} from './AdminContentPanels';

export const AdminDashboard: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [users, setUsers] = useState<UserProfile[]>([]);
  const [consultations, setConsultations] = useState<ConsultationRequest[]>([]);
  const [projects, setProjects] = useState<GameProject[]>([]);
  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [portfolio, setPortfolio] = useState<PortfolioProject[]>([]);
  const [services, setServices] = useState<AgencyService[]>([]);
  const [team, setTeam] = useState<TeamMember[]>([]);
  const [reviews, setReviews] = useState<CustomerReview[]>([]);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [company, setCompany] = useState<CompanyContent>(DEFAULT_COMPANY_CONTENT);
  const [membershipConfig, setMembershipConfig] =
    useState<MembershipConfig>(DEFAULT_MEMBERSHIP_CONFIG);
  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>([]);

  const loadAll = useCallback(async () => {
    const [u, c, p, q, inv, pay, port, svc, tm, rev, tkt, cmp, mem, fq, blg] =
      await Promise.all([
        dataService.getAllUsers(),
        dataService.getConsultations(),
        dataService.getProjects(),
        dataService.getQuotations(),
        dataService.getInvoices(),
        dataService.getPayments(),
        dataService.getPortfolio(true),
        dataService.getServices(),
        dataService.getTeam(),
        dataService.getReviews(false),
        dataService.getTickets(),
        dataService.getCompanyContent(),
        dataService.getMembershipConfig(),
        dataService.getFaqs(),
        dataService.getBlogPosts(),
      ]);
    setUsers(u);
    setConsultations(c);
    setProjects(p);
    setQuotations(q);
    setInvoices(inv);
    setPayments(pay);
    setPortfolio(port);
    setServices(svc);
    setTeam(tm);
    setReviews(rev);
    setTickets(tkt);
    setCompany(cmp);
    setMembershipConfig(mem);
    setFaqs(fq);
    setBlogPosts(blg);
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const pendingReviews = reviews.filter((r) => r.status === 'pending').length;
  const pendingConsults = consultations.filter((c) => c.status === 'pending').length;
  const openTickets = tickets.filter((t) => t.status !== 'resolved').length;

  const navItems: SidebarNavItem[] = [
    { to: '/admin', label: 'Analytics Overview', icon: <LayoutDashboard className="w-4 h-4" />, end: true },
    { to: '/admin/consultations', label: 'Consultations', icon: <Sparkles className="w-4 h-4" />, badge: pendingConsults },
    { to: '/admin/projects', label: 'Projects Pipeline', icon: <FolderKanban className="w-4 h-4" />, badge: projects.length },
    { to: '/admin/billing', label: 'Quotes & Billing', icon: <CreditCard className="w-4 h-4" /> },
    { to: '/admin/portfolio', label: 'Portfolio CRUD', icon: <Gamepad2 className="w-4 h-4" /> },
    { to: '/admin/services-team', label: 'Services & Team', icon: <Wrench className="w-4 h-4" /> },
    { to: '/admin/reviews', label: 'Review Moderation', icon: <Star className="w-4 h-4" />, badge: pendingReviews },
    { to: '/admin/users', label: 'Users & Memberships', icon: <Users className="w-4 h-4" /> },
    { to: '/admin/tickets', label: 'Tickets & Messages', icon: <LifeBuoy className="w-4 h-4" />, badge: openTickets },
    { to: '/admin/content', label: 'CMS & Content', icon: <FileEdit className="w-4 h-4" /> },
  ];

  const activeProjectsCount = projects.filter((p) => p.stage !== 'Completed').length;
  const completedProjectsCount = projects.filter((p) => p.stage === 'Completed').length;
  const premiumUsersCount = users.filter(
    (u) => u.membershipPlan === 'premium' && u.membershipStatus === 'active'
  ).length;
  const membershipRevenue = payments
    .filter((p) => p.billingType === 'membership' && p.status === 'succeeded')
    .reduce((acc, p) => acc + p.amount, 0);
  const projectRevenue = payments
    .filter((p) => p.billingType === 'project' && p.status === 'succeeded')
    .reduce((acc, p) => acc + p.amount, 0);

  return (
    <DashboardLayout
      title="Admin Console"
      subtitle={`Studio Control · ${user?.email || ''}`}
      items={navItems}
    >
      <SeoHead title="Admin Dashboard" />
      <Routes>
        <Route
          index
          element={
            <div className="space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                {[
                  { label: 'Total Customers', val: users.length },
                  { label: 'Active Projects', val: activeProjectsCount },
                  { label: 'Completed Projects', val: completedProjectsCount },
                  { label: 'Pending Enquiries', val: pendingConsults },
                  { label: 'Premium Members', val: premiumUsersCount },
                  {
                    label: 'Total Revenue',
                    val: `${membershipConfig.currency} ${(membershipRevenue + projectRevenue).toLocaleString()}`,
                  },
                ].map((k) => (
                  <div key={k.label} className="nx-card p-4">
                    <p className="text-[11px] text-slate-500">{k.label}</p>
                    <p className="text-xl font-display font-bold text-slate-900 dark:text-white mt-1">
                      {k.val}
                    </p>
                  </div>
                ))}
              </div>

              <AdminAnalyticsCharts
                pipelineCounts={[
                  { label: 'Pending Consultations', value: pendingConsults, color: '#F59E0B' },
                  { label: 'Active Game Projects', value: activeProjectsCount, color: '#8B5CF6' },
                  { label: 'Completed Games', value: completedProjectsCount, color: '#10B981' },
                  { label: 'Open Support Tickets', value: openTickets, color: '#00D4FF' },
                ]}
                membershipSplit={{
                  free: Math.max(0, users.length - premiumUsersCount),
                  premium: premiumUsersCount,
                }}
                revenueSplit={{
                  membership: membershipRevenue,
                  project: projectRevenue,
                  currency: membershipConfig.currency,
                }}
              />
            </div>
          }
        />

        <Route
          path="consultations"
          element={
            <AdminConsultationsPanel
              consultations={consultations}
              onRefresh={loadAll}
              onConvertProject={async (c) => {
                const proj: GameProject = {
                  id: `prj-${Date.now()}`,
                  projectCode: generateTrackingId('NX-PRJ'),
                  title: c.projectTitle,
                  clientId: c.userId || c.email,
                  clientName: c.fullName,
                  clientEmail: c.email,
                  consultationId: c.id,
                  gameType: c.gameType,
                  platforms: c.preferredPlatforms,
                  stage: 'Requirements Discussion',
                  progressPercent: 15,
                  assignedTeam: [],
                  milestones: [
                    {
                      id: `ms-${Date.now()}`,
                      title: 'Technical Discovery & GDD Sign-Off',
                      stage: 'Requirements Discussion',
                      dueDate: c.preferredDate || new Date().toISOString().slice(0, 10),
                      completed: false,
                    },
                  ],
                  reports: [],
                  sharedFiles: c.attachments,
                  finalBuilds: [],
                  agreementSigned: false,
                  createdAt: new Date().toISOString(),
                  updatedAt: new Date().toISOString(),
                };
                await dataService.saveProject(proj);
                await dataService.updateConsultationStatus(c.id, 'approved', 'Converted to project.');
                showToast('Project Created', `${proj.title} (${proj.projectCode})`, 'success');
                await loadAll();
              }}
            />
          }
        />

        <Route
          path="projects"
          element={
            <AdminProjectsPanel
              projects={projects}
              team={team}
              users={users}
              onRefresh={loadAll}
            />
          }
        />

        <Route
          path="billing"
          element={
            <AdminBillingPanel
              quotations={quotations}
              invoices={invoices}
              payments={payments}
              users={users}
              projects={projects}
              currency={membershipConfig.currency}
              onRefresh={loadAll}
            />
          }
        />

        <Route
          path="portfolio"
          element={<AdminPortfolioPanel portfolio={portfolio} onRefresh={loadAll} />}
        />

        <Route
          path="services-team"
          element={<AdminServicesTeamPanel services={services} team={team} onRefresh={loadAll} />}
        />

        <Route
          path="reviews"
          element={<AdminReviewsPanel reviews={reviews} onRefresh={loadAll} />}
        />

        <Route
          path="users"
          element={
            <AdminUsersMembershipPanel
              users={users}
              membershipConfig={membershipConfig}
              onRefresh={loadAll}
            />
          }
        />

        <Route
          path="tickets"
          element={
            <AdminTicketsMessagesPanel
              tickets={tickets}
              users={users}
              projects={projects}
              adminUser={user}
              onRefresh={loadAll}
            />
          }
        />

        <Route
          path="content"
          element={
            <AdminCmsPanel
              company={company}
              faqs={faqs}
              blogPosts={blogPosts}
              onRefresh={loadAll}
            />
          }
        />
      </Routes>
    </DashboardLayout>
  );
};

// ---------------- CONSULTATIONS PANEL ----------------
const AdminConsultationsPanel: React.FC<{
  consultations: ConsultationRequest[];
  onRefresh: () => Promise<void>;
  onConvertProject: (c: ConsultationRequest) => Promise<void>;
}> = ({ consultations, onRefresh, onConvertProject }) => {
  const { showToast } = useToast();
  const [notesMap, setNotesMap] = useState<Record<string, string>>({});
  const [slotMap, setSlotMap] = useState<Record<string, string>>({});

  return (
    <div className="space-y-4">
      <h2 className="font-display font-bold text-2xl text-slate-900 dark:text-white">
        Consultation &amp; Enquiry Management
      </h2>
      {consultations.length === 0 ? (
        <div className="nx-card p-8 text-center text-xs text-slate-500">
          No consultation briefs submitted yet.
        </div>
      ) : (
        consultations.map((c) => (
          <div key={c.id} className="nx-card p-6 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <span className="font-mono text-xs text-cyan-400">{c.trackingId}</span>
                <h3 className="font-display font-bold text-lg text-slate-900 dark:text-white">
                  {c.projectTitle}
                </h3>
                <p className="text-xs text-slate-500">
                  {c.fullName} ({c.email}) · {c.gameType} · {c.estimatedBudget}
                </p>
              </div>
              <Badge variant="purple">{c.status.toUpperCase()}</Badge>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {c.description}
            </p>

            {c.attachments.length > 0 && (
              <div className="flex flex-wrap gap-2 text-xs">
                {c.attachments.map((a) => (
                  <a
                    key={a.id}
                    href={a.url}
                    target="_blank"
                    rel="noreferrer"
                    className="px-2.5 py-1 rounded-lg bg-cyan-500/10 text-cyan-400 hover:underline"
                  >
                    {a.name}
                  </a>
                ))}
              </div>
            )}

            <div className="grid sm:grid-cols-3 gap-3 pt-2 border-t border-slate-200 dark:border-white/10">
              <select
                value={c.status}
                onChange={async (e) => {
                  await dataService.updateConsultationStatus(
                    c.id,
                    e.target.value as ConsultationStatus,
                    notesMap[c.id] ?? c.adminNotes,
                    slotMap[c.id] ?? c.scheduledSlot
                  );
                  showToast('Consultation Status Updated', c.trackingId, 'success');
                  await onRefresh();
                }}
                className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#141826] border border-slate-300 dark:border-white/10 text-xs"
              >
                {CONSULTATION_STATUSES.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>

              <input
                type="text"
                value={slotMap[c.id] ?? c.scheduledSlot ?? ''}
                onChange={(e) => setSlotMap((p) => ({ ...p, [c.id]: e.target.value }))}
                placeholder="Scheduled slot (e.g. Fri 15:00 UTC)"
                className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-xs"
              />

              <input
                type="text"
                value={notesMap[c.id] ?? c.adminNotes ?? ''}
                onChange={(e) => setNotesMap((p) => ({ ...p, [c.id]: e.target.value }))}
                placeholder="Internal / client status note"
                className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-xs"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={async () => {
                  await dataService.updateConsultationStatus(
                    c.id,
                    c.status,
                    notesMap[c.id] ?? c.adminNotes,
                    slotMap[c.id] ?? c.scheduledSlot
                  );
                  showToast('Notes Saved', c.trackingId, 'success');
                  await onRefresh();
                }}
              >
                Save Notes &amp; Slot
              </Button>
              <Button size="sm" onClick={() => onConvertProject(c)}>
                Convert to Active Project
              </Button>
            </div>
          </div>
        ))
      )}
    </div>
  );
};

// ---------------- PROJECTS PIPELINE PANEL ----------------
const AdminProjectsPanel: React.FC<{
  projects: GameProject[];
  team: TeamMember[];
  users: UserProfile[];
  onRefresh: () => Promise<void>;
}> = ({ projects, team, users, onRefresh }) => {
  const { showToast } = useToast();
  const [title, setTitle] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [gameType, setGameType] = useState('3D Game Development');
  const [reportText, setReportText] = useState<Record<string, string>>({});
  const [milestoneText, setMilestoneText] = useState<Record<string, string>>({});

  const createProject = async (e: React.FormEvent) => {
    e.preventDefault();
    const matchedUser = users.find((u) => u.email.toLowerCase() === clientEmail.trim().toLowerCase());
    const proj: GameProject = {
      id: `prj-${Date.now()}`,
      projectCode: generateTrackingId('NX-PRJ'),
      title: title.trim(),
      clientId: matchedUser?.uid || clientEmail.trim().toLowerCase(),
      clientName: matchedUser?.name || clientEmail.trim(),
      clientEmail: clientEmail.trim().toLowerCase(),
      gameType,
      platforms: ['PC'],
      stage: 'Development Started',
      progressPercent: 40,
      assignedTeam: [],
      milestones: [],
      reports: [],
      sharedFiles: [],
      finalBuilds: [],
      agreementSigned: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    await dataService.saveProject(proj);
    setTitle('');
    setClientEmail('');
    showToast('Project Created', proj.projectCode, 'success');
    await onRefresh();
  };

  return (
    <div className="space-y-6">
      <form onSubmit={createProject} className="nx-card p-6 space-y-4">
        <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white flex items-center gap-2">
          <Briefcase className="w-4 h-4 text-cyan-400" /> Create Client Game Project
        </h2>
        <div className="grid sm:grid-cols-3 gap-3">
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Project Title"
            className="px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-xs"
          />
          <input
            type="email"
            required
            value={clientEmail}
            onChange={(e) => setClientEmail(e.target.value)}
            placeholder="Client Email"
            className="px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-xs"
          />
          <input
            type="text"
            value={gameType}
            onChange={(e) => setGameType(e.target.value)}
            placeholder="Game Type"
            className="px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-xs"
          />
        </div>
        <Button type="submit" size="sm" icon={<Plus className="w-4 h-4" />}>
          Create Project
        </Button>
      </form>

      {projects.map((p) => (
        <div key={p.id} className="nx-card p-6 space-y-4">
          <div className="flex flex-wrap justify-between gap-3">
            <div>
              <span className="font-mono text-xs text-cyan-400">{p.projectCode}</span>
              <h3 className="font-display font-bold text-lg text-slate-900 dark:text-white">
                {p.title}
              </h3>
              <p className="text-xs text-slate-500">
                Client: {p.clientName} ({p.clientEmail})
              </p>
            </div>
            <div className="flex items-center gap-2">
              <select
                value={p.stage}
                onChange={async (e) => {
                  const nextStage = e.target.value as ProjectStage;
                  const pct = Math.round(
                    ((PROJECT_STAGES.indexOf(nextStage) + 1) / PROJECT_STAGES.length) * 100
                  );
                  await dataService.updateProjectStage(p.id, nextStage, pct);
                  showToast('Stage Updated & Client Notified', nextStage, 'success');
                  await onRefresh();
                }}
                className="px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-[#141826] border border-slate-300 dark:border-white/10 text-xs"
              >
                {PROJECT_STAGES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Assign Team */}
          <div className="flex flex-wrap gap-1.5">
            {team.map((m) => {
              const assigned = p.assignedTeam.includes(m.name);
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={async () => {
                    const nextTeam = assigned
                      ? p.assignedTeam.filter((x) => x !== m.name)
                      : [...p.assignedTeam, m.name];
                    await dataService.saveProject({ ...p, assignedTeam: nextTeam });
                    await onRefresh();
                  }}
                  className={`px-2.5 py-1 rounded-full text-[11px] border ${
                    assigned
                      ? 'bg-purple-600 text-white border-purple-400'
                      : 'border-slate-300 dark:border-white/10 text-slate-500'
                  }`}
                >
                  {m.name}
                </button>
              );
            })}
          </div>

          {/* Add Milestone + Progress Report + Upload Final Build */}
          <div className="grid sm:grid-cols-3 gap-3 pt-2 border-t border-slate-200 dark:border-white/10">
            <div className="flex gap-1.5">
              <input
                type="text"
                value={milestoneText[p.id] || ''}
                onChange={(e) => setMilestoneText((prev) => ({ ...prev, [p.id]: e.target.value }))}
                placeholder="New milestone title"
                className="flex-1 px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-xs"
              />
              <Button
                size="sm"
                variant="outline"
                onClick={async () => {
                  const txt = (milestoneText[p.id] || '').trim();
                  if (!txt) return;
                  await dataService.saveProject({
                    ...p,
                    milestones: [
                      ...p.milestones,
                      {
                        id: `ms-${Date.now()}`,
                        title: txt,
                        stage: p.stage,
                        dueDate: new Date().toISOString().slice(0, 10),
                        completed: false,
                      },
                    ],
                  });
                  setMilestoneText((prev) => ({ ...prev, [p.id]: '' }));
                  await onRefresh();
                }}
              >
                + Milestone
              </Button>
            </div>

            <div className="flex gap-1.5">
              <input
                type="text"
                value={reportText[p.id] || ''}
                onChange={(e) => setReportText((prev) => ({ ...prev, [p.id]: e.target.value }))}
                placeholder="Post progress update"
                className="flex-1 px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-xs"
              />
              <Button
                size="sm"
                variant="outline"
                onClick={async () => {
                  const txt = (reportText[p.id] || '').trim();
                  if (!txt) return;
                  await dataService.saveProject({
                    ...p,
                    reports: [
                      {
                        id: `rep-${Date.now()}`,
                        title: `Update (${p.stage})`,
                        summary: txt,
                        author: 'Studio Admin',
                        createdAt: new Date().toISOString(),
                      },
                      ...p.reports,
                    ],
                  });
                  setReportText((prev) => ({ ...prev, [p.id]: '' }));
                  await onRefresh();
                }}
              >
                + Report
              </Button>
            </div>

            <label className="px-3 py-1.5 rounded-lg border border-dashed border-cyan-500/40 text-xs text-center cursor-pointer hover:bg-cyan-500/10">
              Upload Deliverable / Final Build
              <input
                type="file"
                className="hidden"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  try {
                    const uploaded = await uploadProjectFile(file, `deliverables/${p.id}`);
                    await dataService.saveProject({
                      ...p,
                      finalBuilds: [...p.finalBuilds, uploaded],
                    });
                    showToast('Deliverable Uploaded', uploaded.name, 'success');
                    await onRefresh();
                  } catch (err) {
                    showToast('Upload Failed', (err as Error).message, 'error');
                  }
                }}
              />
            </label>
          </div>
        </div>
      ))}
    </div>
  );
};

// ---------------- BILLING, QUOTATIONS & INVOICES ----------------
const AdminBillingPanel: React.FC<{
  quotations: Quotation[];
  invoices: Invoice[];
  payments: PaymentRecord[];
  users: UserProfile[];
  projects: GameProject[];
  currency: string;
  onRefresh: () => Promise<void>;
}> = ({ quotations, invoices, payments, users, projects, currency, onRefresh }) => {
  const { showToast } = useToast();
  const [clientEmail, setClientEmail] = useState('');
  const [projectTitle, setProjectTitle] = useState('');
  const [scopeSummary, setScopeSummary] = useState('');
  const [amount, setAmount] = useState('');
  const [schedule, setSchedule] = useState('40% Deposit / 40% Alpha / 20% Gold Delivery');

  const issueQuote = async (e: React.FormEvent) => {
    e.preventDefault();
    const numAmt = Number(amount);
    if (!numAmt || numAmt <= 0) return;
    const matched = users.find((u) => u.email.toLowerCase() === clientEmail.trim().toLowerCase());
    const quote: Quotation = {
      id: `qt-${Date.now()}`,
      quoteNumber: generateTrackingId('NX-QT'),
      clientId: matched?.uid || clientEmail.trim().toLowerCase(),
      clientEmail: clientEmail.trim().toLowerCase(),
      projectId: projects.find((p) => p.title === projectTitle)?.id,
      projectTitle: projectTitle.trim(),
      scopeSummary: scopeSummary.trim(),
      lineItems: [{ label: projectTitle.trim(), amount: numAmt }],
      currency,
      totalAmount: numAmt,
      paymentSchedule: schedule,
      validUntil: new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
      status: 'sent',
      createdAt: new Date().toISOString(),
    };
    await dataService.saveQuotation(quote);
    setProjectTitle('');
    setScopeSummary('');
    setAmount('');
    showToast('Quotation Sent', quote.quoteNumber, 'success');
    await onRefresh();
  };

  const issueInvoiceFromQuote = async (q: Quotation) => {
    const inv: Invoice = {
      id: `inv-${Date.now()}`,
      invoiceNumber: generateTrackingId('NX-INV'),
      billingType: 'project',
      clientId: q.clientId,
      clientEmail: q.clientEmail,
      projectId: q.projectId,
      description: `Project Milestone Invoice — ${q.projectTitle} (${q.quoteNumber})`,
      currency: q.currency,
      amount: q.totalAmount,
      dueDate: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
      status: 'unpaid',
      createdAt: new Date().toISOString(),
    };
    await dataService.saveInvoice(inv);
    showToast('Project Invoice Issued', inv.invoiceNumber, 'success');
    await onRefresh();
  };

  return (
    <div className="space-y-6">
      <form onSubmit={issueQuote} className="nx-card p-6 space-y-4">
        <h2 className="font-display font-bold text-xl text-slate-900 dark:text-white">
          Prepare &amp; Send Custom Project Quotation
        </h2>
        <div className="grid sm:grid-cols-3 gap-3">
          <input
            type="email"
            required
            value={clientEmail}
            onChange={(e) => setClientEmail(e.target.value)}
            placeholder="Client Email"
            className="px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-xs"
          />
          <input
            type="text"
            required
            value={projectTitle}
            onChange={(e) => setProjectTitle(e.target.value)}
            placeholder="Project Title"
            className="px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-xs"
          />
          <input
            type="number"
            required
            min={1}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder={`Amount (${currency})`}
            className="px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-xs"
          />
        </div>
        <input
          type="text"
          required
          value={scopeSummary}
          onChange={(e) => setScopeSummary(e.target.value)}
          placeholder="Scope summary & deliverables"
          className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-xs"
        />
        <input
          type="text"
          value={schedule}
          onChange={(e) => setSchedule(e.target.value)}
          placeholder="Payment schedule"
          className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-xs"
        />
        <Button type="submit" size="sm">
          Issue Quotation
        </Button>
      </form>

      <div className="nx-card p-6 space-y-3">
        <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
          Quotations ({quotations.length})
        </h3>
        {quotations.map((q) => (
          <div
            key={q.id}
            className="p-3.5 rounded-xl border border-slate-200 dark:border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs"
          >
            <div>
              <span className="font-mono text-cyan-400">{q.quoteNumber}</span> ·{' '}
              <strong>{q.projectTitle}</strong> ({q.clientEmail})
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="purple">{q.status.toUpperCase()}</Badge>
              <span className="font-mono font-bold">
                {q.currency} {q.totalAmount.toLocaleString()}
              </span>
              <Button size="sm" variant="outline" onClick={() => issueInvoiceFromQuote(q)}>
                Generate Invoice
              </Button>
            </div>
          </div>
        ))}
      </div>

      <div className="nx-card p-6 space-y-3">
        <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
          Invoices ({invoices.length}) &amp; Payment Records ({payments.length})
        </h3>
        {invoices.map((inv) => (
          <div
            key={inv.id}
            className="p-3 rounded-xl border border-slate-200 dark:border-white/10 flex justify-between text-xs"
          >
            <span>
              <strong className="font-mono">{inv.invoiceNumber}</strong> · {inv.description}
            </span>
            <Badge variant={inv.status === 'paid' ? 'emerald' : 'amber'}>
              {inv.currency} {inv.amount} · {inv.status.toUpperCase()}
            </Badge>
          </div>
        ))}
      </div>
    </div>
  );
};
