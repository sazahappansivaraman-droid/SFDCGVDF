import React, { useState } from 'react';
import { Check, Plus, Trash2, X } from 'lucide-react';
import { dataService } from '../../services/dataService';
import { useToast } from '../../contexts/ToastContext';
import {
  AgencyService,
  BlogPost,
  CompanyContent,
  CustomerReview,
  FaqItem,
  GameProject,
  MembershipConfig,
  PortfolioProject,
  ProjectMessage,
  SupportTicket,
  TeamMember,
  UserProfile,
} from '../../types';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';

// ---------------- PORTFOLIO CRUD ----------------
export const AdminPortfolioPanel: React.FC<{
  portfolio: PortfolioProject[];
  onRefresh: () => Promise<void>;
}> = ({ portfolio, onRefresh }) => {
  const { showToast } = useToast();
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<PortfolioProject['category']>('3D Game');
  const [description, setDescription] = useState('');
  const [techs, setTechs] = useState('Unity, C#, Blender');
  const [platforms, setPlatforms] = useState('PC, WebGL');
  const [isDemo, setIsDemo] = useState(false);

  const addProject = async (e: React.FormEvent) => {
    e.preventDefault();
    const slug = `${title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString().slice(-4)}`;
    const item: PortfolioProject = {
      id: `proj-${Date.now()}`,
      slug,
      title: title.trim(),
      tagline: `${category} Custom Production`,
      category,
      description: description.trim(),
      isDemo,
      featured: true,
      published: true,
      coverGradient: 'from-purple-600 via-indigo-700 to-cyan-500',
      screenshots: [
        {
          title: 'Primary Gameplay Scene',
          caption: 'Production showcase build.',
          gradient: 'from-slate-900 via-purple-950 to-cyan-950',
        },
      ],
      technologies: techs.split(',').map((s) => s.trim()).filter(Boolean),
      platforms: platforms.split(',').map((s) => s.trim()).filter(Boolean),
      process: ['Design & Prototyping', 'Engineering & Art', 'QA & Optimization'],
      challenges: 'Custom engineering and performance tuning.',
      completionDate: new Date().toISOString().slice(0, 10),
      results: 'Delivered according to client milestone specifications.',
      createdAt: new Date().toISOString(),
    };
    await dataService.savePortfolioProject(item);
    setTitle('');
    setDescription('');
    showToast('Portfolio Project Added', item.title, 'success');
    await onRefresh();
  };

  return (
    <div className="space-y-6">
      <form onSubmit={addProject} className="nx-card p-6 space-y-4">
        <h2 className="font-display font-bold text-xl text-slate-900 dark:text-white">
          Add Portfolio Game Project
        </h2>
        <div className="grid sm:grid-cols-2 gap-3">
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Game Title"
            className="px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-xs"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as PortfolioProject['category'])}
            className="px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-[#141826] border border-slate-300 dark:border-white/10 text-xs"
          >
            {['2D Game', '3D Game', 'Mobile', 'PC', 'Browser', 'Multiplayer'].map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <textarea
          rows={3}
          required
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Project overview & mechanics..."
          className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-xs"
        />
        <div className="grid sm:grid-cols-2 gap-3">
          <input
            type="text"
            value={techs}
            onChange={(e) => setTechs(e.target.value)}
            placeholder="Technologies (comma separated)"
            className="px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-xs"
          />
          <input
            type="text"
            value={platforms}
            onChange={(e) => setPlatforms(e.target.value)}
            placeholder="Platforms (comma separated)"
            className="px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-xs"
          />
        </div>
        <label className="inline-flex items-center gap-2 text-xs">
          <input
            type="checkbox"
            checked={isDemo}
            onChange={(e) => setIsDemo(e.target.checked)}
          />
          Label as Demonstration Project
        </label>
        <div>
          <Button type="submit" size="sm" icon={<Plus className="w-4 h-4" />}>
            Publish Project
          </Button>
        </div>
      </form>

      <div className="space-y-3">
        {portfolio.map((p) => (
          <div
            key={p.id}
            className="nx-card p-4 flex flex-wrap items-center justify-between gap-3 text-xs"
          >
            <div>
              <div className="flex items-center gap-2">
                <strong className="text-sm text-slate-900 dark:text-white">{p.title}</strong>
                <Badge variant="blue">{p.category}</Badge>
                {p.isDemo && <Badge variant="demo">Demo</Badge>}
                {!p.published && <Badge variant="amber">Unpublished</Badge>}
              </div>
              <p className="text-slate-500 mt-0.5">{p.tagline}</p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={async () => {
                  await dataService.savePortfolioProject({ ...p, published: !p.published });
                  await onRefresh();
                }}
              >
                {p.published ? 'Unpublish' : 'Publish'}
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={async () => {
                  await dataService.savePortfolioProject({ ...p, featured: !p.featured });
                  await onRefresh();
                }}
              >
                {p.featured ? 'Unfeature' : 'Feature'}
              </Button>
              <button
                type="button"
                onClick={async () => {
                  await dataService.deletePortfolioProject(p.id);
                  showToast('Project Removed', p.title, 'info');
                  await onRefresh();
                }}
                aria-label="Delete project"
                className="p-2 text-rose-400 hover:bg-rose-500/10 rounded-lg"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ---------------- SERVICES & TEAM CRUD ----------------
export const AdminServicesTeamPanel: React.FC<{
  services: AgencyService[];
  team: TeamMember[];
  onRefresh: () => Promise<void>;
}> = ({ services, team, onRefresh }) => {
  const { showToast } = useToast();
  const [mName, setMName] = useState('');
  const [mRole, setMRole] = useState('');
  const [mBio, setMBio] = useState('');
  const [mSkills, setMSkills] = useState('Unity, C#, 3D Art');

  const addTeamMember = async (e: React.FormEvent) => {
    e.preventDefault();
    const initials = mName
      .trim()
      .split(/\s+/)
      .map((s) => s[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
    await dataService.saveTeamMember({
      id: `team-${Date.now()}`,
      name: mName.trim(),
      role: mRole.trim(),
      specialty: mRole.trim(),
      bio: mBio.trim(),
      skills: mSkills.split(',').map((s) => s.trim()).filter(Boolean),
      initials: initials || 'NX',
      accentGradient: 'from-purple-500 to-cyan-500',
      isDemoProfile: false,
    });
    setMName('');
    setMRole('');
    setMBio('');
    showToast('Team Member Added', mName, 'success');
    await onRefresh();
  };

  return (
    <div className="space-y-8">
      <div className="nx-card p-6 space-y-4">
        <h2 className="font-display font-bold text-xl text-slate-900 dark:text-white">
          Team Profiles ({team.length})
        </h2>
        <form onSubmit={addTeamMember} className="grid sm:grid-cols-2 gap-3 pb-4 border-b border-slate-200 dark:border-white/10">
          <input
            type="text"
            required
            value={mName}
            onChange={(e) => setMName(e.target.value)}
            placeholder="Member Name"
            className="px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-xs"
          />
          <input
            type="text"
            required
            value={mRole}
            onChange={(e) => setMRole(e.target.value)}
            placeholder="Role (e.g. Senior Gameplay Programmer)"
            className="px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-xs"
          />
          <input
            type="text"
            value={mSkills}
            onChange={(e) => setMSkills(e.target.value)}
            placeholder="Skills (comma separated)"
            className="px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-xs"
          />
          <input
            type="text"
            required
            value={mBio}
            onChange={(e) => setMBio(e.target.value)}
            placeholder="Short biography"
            className="px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-xs"
          />
          <div>
            <Button type="submit" size="sm">Add Team Profile</Button>
          </div>
        </form>

        <div className="grid sm:grid-cols-2 gap-3">
          {team.map((m) => (
            <div key={m.id} className="p-3.5 rounded-xl border border-slate-200 dark:border-white/10 flex justify-between items-start gap-2 text-xs">
              <div>
                <p className="font-semibold text-slate-900 dark:text-white">{m.name}</p>
                <p className="text-purple-400">{m.role}</p>
              </div>
              <button
                type="button"
                onClick={async () => {
                  await dataService.deleteTeamMember(m.id);
                  await onRefresh();
                }}
                className="text-rose-400 p-1"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="nx-card p-6 space-y-3">
        <h2 className="font-display font-bold text-xl text-slate-900 dark:text-white">
          Studio Services ({services.length})
        </h2>
        <div className="grid sm:grid-cols-2 gap-3">
          {services.map((s) => (
            <div key={s.id} className="p-3.5 rounded-xl border border-slate-200 dark:border-white/10 flex justify-between items-center text-xs">
              <div>
                <p className="font-semibold text-slate-900 dark:text-white">{s.title}</p>
                <p className="text-slate-500">{s.shortTag}</p>
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={async () => {
                  const nextTitle = prompt('Edit Service Title:', s.title);
                  if (!nextTitle) return;
                  await dataService.saveService({ ...s, title: nextTitle });
                  await onRefresh();
                }}
              >
                Rename
              </Button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ---------------- REVIEWS MODERATION ----------------
export const AdminReviewsPanel: React.FC<{
  reviews: CustomerReview[];
  onRefresh: () => Promise<void>;
}> = ({ reviews, onRefresh }) => {
  const { showToast } = useToast();
  return (
    <div className="space-y-4">
      <h2 className="font-display font-bold text-2xl text-slate-900 dark:text-white">
        Customer Review Moderation
      </h2>
      {reviews.map((r) => (
        <div key={r.id} className="nx-card p-5 space-y-3 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <strong className="text-sm text-slate-900 dark:text-white">{r.authorName}</strong>{' '}
              <span className="text-slate-500">· {r.projectTitle} · {r.rating}★</span>
            </div>
            <Badge
              variant={
                r.status === 'approved' ? 'emerald' : r.status === 'rejected' ? 'rose' : 'amber'
              }
            >
              {r.status.toUpperCase()}
            </Badge>
          </div>
          <p className="text-slate-600 dark:text-slate-300">{r.reviewText}</p>
          <div className="flex gap-2">
            <Button
              size="sm"
              onClick={async () => {
                await dataService.moderateReview(r.id, 'approved');
                showToast('Review Approved', r.authorName, 'success');
                await onRefresh();
              }}
              icon={<Check className="w-3.5 h-3.5" />}
            >
              Approve
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={async () => {
                await dataService.moderateReview(r.id, 'rejected');
                await onRefresh();
              }}
              icon={<X className="w-3.5 h-3.5" />}
            >
              Reject
            </Button>
            <Button
              size="sm"
              variant="danger"
              onClick={async () => {
                await dataService.deleteReview(r.id);
                await onRefresh();
              }}
            >
              Delete
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
};

// ---------------- USERS & MEMBERSHIP PRICING CONFIG ----------------
export const AdminUsersMembershipPanel: React.FC<{
  users: UserProfile[];
  membershipConfig: MembershipConfig;
  onRefresh: () => Promise<void>;
}> = ({ users, membershipConfig, onRefresh }) => {
  const { showToast } = useToast();
  const [currency, setCurrency] = useState(membershipConfig.currency);
  const [monthly, setMonthly] = useState(
    membershipConfig.premiumMonthlyPrice !== null ? String(membershipConfig.premiumMonthlyPrice) : ''
  );
  const [yearly, setYearly] = useState(
    membershipConfig.premiumYearlyPrice !== null ? String(membershipConfig.premiumYearlyPrice) : ''
  );
  const [note, setNote] = useState(membershipConfig.pricingNote);

  const savePricing = async (e: React.FormEvent) => {
    e.preventDefault();
    const mPrice = monthly ? Number(monthly) : null;
    const yPrice = yearly ? Number(yearly) : null;
    await dataService.saveMembershipConfig({
      ...membershipConfig,
      currency: currency.trim().toUpperCase() || 'USD',
      premiumMonthlyPrice: mPrice,
      premiumYearlyPrice: yPrice,
      pricingConfiguredByAdmin: Boolean(mPrice && mPrice > 0),
      pricingNote: note,
    });
    showToast('Membership Pricing Saved', 'Public Pricing page updated.', 'success');
    await onRefresh();
  };

  return (
    <div className="space-y-6">
      <form onSubmit={savePricing} className="nx-card p-6 space-y-4">
        <h2 className="font-display font-bold text-xl text-slate-900 dark:text-white">
          Configure Premium Membership Subscription Pricing
        </h2>
        <p className="text-xs text-slate-500">
          Subscription prices are never hardcoded—configure live rates here. Leave blank if pricing
          should remain hidden until finalized.
        </p>
        <div className="grid sm:grid-cols-3 gap-3">
          <input
            type="text"
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            placeholder="Currency (e.g. USD)"
            className="px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-xs"
          />
          <input
            type="number"
            min={0}
            step="0.01"
            value={monthly}
            onChange={(e) => setMonthly(e.target.value)}
            placeholder="Premium Monthly Price"
            className="px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-xs"
          />
          <input
            type="number"
            min={0}
            step="0.01"
            value={yearly}
            onChange={(e) => setYearly(e.target.value)}
            placeholder="Premium Yearly Price"
            className="px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-xs"
          />
        </div>
        <textarea
          rows={2}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-xs"
        />
        <Button type="submit" size="sm">
          Save Membership Configuration
        </Button>
      </form>

      <div className="nx-card p-6 space-y-3">
        <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
          Registered Accounts ({users.length})
        </h3>
        {users.map((u) => (
          <div
            key={u.uid}
            className="p-3.5 rounded-xl border border-slate-200 dark:border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs"
          >
            <div>
              <p className="font-semibold text-slate-900 dark:text-white">
                {u.name} <span className="text-slate-500">({u.email})</span>
              </p>
              <p className="text-[11px] text-slate-500">
                Role: {u.role.toUpperCase()} · Plan: {u.membershipPlan.toUpperCase()} (
                {u.membershipStatus})
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={async () => {
                  await dataService.updateUserProfile(u.uid, {
                    membershipPlan: u.membershipPlan === 'premium' ? 'free' : 'premium',
                    membershipStatus: 'active',
                  });
                  await onRefresh();
                }}
              >
                Toggle Premium
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={async () => {
                  await dataService.updateUserProfile(u.uid, {
                    role: u.role === 'admin' ? 'client' : 'admin',
                  });
                  await onRefresh();
                }}
              >
                {u.role === 'admin' ? 'Demote Client' : 'Promote Admin'}
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ---------------- SUPPORT TICKETS & CLIENT MESSAGES ----------------
export const AdminTicketsMessagesPanel: React.FC<{
  tickets: SupportTicket[];
  users: UserProfile[];
  projects: GameProject[];
  adminUser: UserProfile | null;
  onRefresh: () => Promise<void>;
}> = ({ tickets, users, projects, adminUser, onRefresh }) => {
  const { showToast } = useToast();
  const [replyMap, setReplyMap] = useState<Record<string, string>>({});
  const [threadId, setThreadId] = useState(
    projects[0]?.id || (users[0] ? `general-${users[0].uid}` : '')
  );
  const [messages, setMessages] = useState<ProjectMessage[]>([]);
  const [msgText, setMsgText] = useState('');

  const loadMsgs = (id: string) => {
    if (!id) return;
    dataService.getMessages(id).then(setMessages);
  };

  return (
    <div className="space-y-6">
      <div className="nx-card p-6 space-y-4">
        <h2 className="font-display font-bold text-xl text-slate-900 dark:text-white">
          Support Tickets ({tickets.length})
        </h2>
        {tickets.map((t) => (
          <div key={t.id} className="p-4 rounded-xl border border-slate-200 dark:border-white/10 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="font-mono text-cyan-400">
                {t.ticketCode} · {t.userEmail}
              </span>
              <Badge variant={t.priority === 'priority' ? 'purple' : 'slate'}>
                {t.priority.toUpperCase()} · {t.status.toUpperCase()}
              </Badge>
            </div>
            <p className="font-semibold text-slate-900 dark:text-white">{t.subject}</p>
            <p className="text-slate-600 dark:text-slate-300">{t.message}</p>
            <div className="flex gap-2">
              <input
                type="text"
                value={replyMap[t.id] ?? t.adminReply ?? ''}
                onChange={(e) => setReplyMap((p) => ({ ...p, [t.id]: e.target.value }))}
                placeholder="Write reply to client..."
                className="flex-1 px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-white/5 border border-slate-300 dark:border-white/10"
              />
              <Button
                size="sm"
                onClick={async () => {
                  await dataService.updateTicket(t.id, 'resolved', replyMap[t.id] || '');
                  showToast('Ticket Resolved', t.ticketCode, 'success');
                  await onRefresh();
                }}
              >
                Reply &amp; Resolve
              </Button>
            </div>
          </div>
        ))}
      </div>

      <div className="nx-card p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-display font-bold text-lg text-slate-900 dark:text-white">
            Respond to Client Conversations
          </h3>
          <div className="flex gap-2">
            <select
              value={threadId}
              onChange={(e) => {
                setThreadId(e.target.value);
                loadMsgs(e.target.value);
              }}
              className="px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-[#141826] border border-slate-300 dark:border-white/10 text-xs"
            >
              <option value="">Select conversation thread...</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  Project: {p.title}
                </option>
              ))}
              {users.map((u) => (
                <option key={u.uid} value={`general-${u.uid}`}>
                  Client: {u.name} ({u.email})
                </option>
              ))}
            </select>
            <Button size="sm" variant="outline" onClick={() => loadMsgs(threadId)}>
              Load
            </Button>
          </div>
        </div>

        <div className="h-48 overflow-y-auto p-3 rounded-xl bg-slate-50 dark:bg-black/30 border border-slate-200 dark:border-white/10 space-y-2 text-xs">
          {messages.map((m) => (
            <div key={m.id} className="p-2 rounded-lg bg-white dark:bg-white/10">
              <strong>{m.senderName}:</strong> {m.content}
            </div>
          ))}
        </div>

        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!threadId || !msgText.trim() || !adminUser) return;
            await dataService.sendMessage({
              threadId,
              senderId: adminUser.uid,
              senderName: adminUser.name,
              senderRole: 'admin',
              content: msgText.trim(),
            });
            setMsgText('');
            loadMsgs(threadId);
          }}
          className="flex gap-2"
        >
          <input
            type="text"
            value={msgText}
            onChange={(e) => setMsgText(e.target.value)}
            placeholder="Reply as NEXORA Admin..."
            className="flex-1 px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-xs"
          />
          <Button type="submit" size="sm">Send Reply</Button>
        </form>
      </div>
    </div>
  );
};

// ---------------- CMS CONTENT MANAGEMENT ----------------
export const AdminCmsPanel: React.FC<{
  company: CompanyContent;
  faqs: FaqItem[];
  blogPosts: BlogPost[];
  onRefresh: () => Promise<void>;
}> = ({ company, faqs, blogPosts, onRefresh }) => {
  const { showToast } = useToast();
  const [form, setForm] = useState<CompanyContent>(company);
  const [faqQ, setFaqQ] = useState('');
  const [faqA, setFaqA] = useState('');
  const [blogTitle, setBlogTitle] = useState('');
  const [blogBody, setBlogBody] = useState('');

  const saveCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    await dataService.saveCompanyContent(form);
    showToast('Company & Website Content Saved', 'Homepage, About Us, and Policies updated.', 'success');
    await onRefresh();
  };

  return (
    <div className="space-y-6">
      <form onSubmit={saveCompany} className="nx-card p-6 space-y-4">
        <h2 className="font-display font-bold text-xl text-slate-900 dark:text-white">
          Website &amp; Company Information Editor
        </h2>
        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] text-slate-500 mb-1">Hero Title</label>
            <input
              type="text"
              value={form.heroTitle}
              onChange={(e) => setForm({ ...form, heroTitle: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] text-slate-500 mb-1">Agency Tagline</label>
            <input
              type="text"
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-xs"
            />
          </div>
        </div>
        <div>
          <label className="block text-[11px] text-slate-500 mb-1">Company Introduction (About Us)</label>
          <textarea
            rows={3}
            value={form.introText}
            onChange={(e) => setForm({ ...form, introText: e.target.value })}
            className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-xs"
          />
        </div>
        <div className="grid sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-[11px] text-slate-500 mb-1">Mission</label>
            <textarea
              rows={3}
              value={form.mission}
              onChange={(e) => setForm({ ...form, mission: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] text-slate-500 mb-1">Vision</label>
            <textarea
              rows={3}
              value={form.vision}
              onChange={(e) => setForm({ ...form, vision: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] text-slate-500 mb-1">Development Philosophy</label>
            <textarea
              rows={3}
              value={form.philosophy}
              onChange={(e) => setForm({ ...form, philosophy: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-xs"
            />
          </div>
        </div>
        <Button type="submit" size="sm">
          Save Company Content
        </Button>
      </form>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="nx-card p-6 space-y-3">
          <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
            Manage FAQs ({faqs.length})
          </h3>
          <input
            type="text"
            value={faqQ}
            onChange={(e) => setFaqQ(e.target.value)}
            placeholder="FAQ Question"
            className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-xs"
          />
          <textarea
            rows={2}
            value={faqA}
            onChange={(e) => setFaqA(e.target.value)}
            placeholder="FAQ Answer"
            className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-xs"
          />
          <Button
            size="sm"
            onClick={async () => {
              if (!faqQ.trim() || !faqA.trim()) return;
              await dataService.saveFaq({
                id: `faq-${Date.now()}`,
                question: faqQ.trim(),
                answer: faqA.trim(),
                category: 'Studio',
              });
              setFaqQ('');
              setFaqA('');
              await onRefresh();
            }}
          >
            Add FAQ
          </Button>
        </div>

        <div className="nx-card p-6 space-y-3">
          <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
            Publish Dev Update / Blog ({blogPosts.length})
          </h3>
          <input
            type="text"
            value={blogTitle}
            onChange={(e) => setBlogTitle(e.target.value)}
            placeholder="Post Title"
            className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-xs"
          />
          <textarea
            rows={2}
            value={blogBody}
            onChange={(e) => setBlogBody(e.target.value)}
            placeholder="Post content..."
            className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-xs"
          />
          <Button
            size="sm"
            onClick={async () => {
              if (!blogTitle.trim() || !blogBody.trim()) return;
              await dataService.saveBlogPost({
                id: `blog-${Date.now()}`,
                slug: `${blogTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
                title: blogTitle.trim(),
                excerpt: blogBody.trim().slice(0, 120),
                content: blogBody.trim(),
                category: 'Studio Update',
                author: 'NEXORA STUDIOS',
                publishedAt: new Date().toISOString().slice(0, 10),
                readTime: '3 min read',
                isDemo: false,
              });
              setBlogTitle('');
              setBlogBody('');
              await onRefresh();
            }}
          >
            Publish Blog Post
          </Button>
        </div>
      </div>
    </div>
  );
};
