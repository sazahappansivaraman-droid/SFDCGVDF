import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';
import { db, functions, isFirebaseConfigured } from '../config/firebase';
import {
  DEFAULT_BLOG_POSTS,
  DEFAULT_COMPANY_CONTENT,
  DEFAULT_FAQS,
  DEFAULT_MEMBERSHIP_CONFIG,
  DEFAULT_PORTFOLIO,
  DEFAULT_PRICING_PACKAGES,
  DEFAULT_REVIEWS,
  DEFAULT_SERVICES,
  DEFAULT_TEAM,
} from '../data/demoSeed';
import {
  AgencyService,
  AppNotification,
  BlogPost,
  CompanyContent,
  ConsultationRequest,
  ConsultationStatus,
  CustomerReview,
  FaqItem,
  GameProject,
  Invoice,
  MembershipConfig,
  MembershipPlanId,
  PaymentRecord,
  PortfolioProject,
  PricingPackage,
  ProjectMessage,
  ProjectStage,
  Quotation,
  SupportTicket,
  TeamMember,
  UserProfile,
} from '../types';

const STORAGE_KEYS = {
  company: 'nx_company_content',
  membershipConfig: 'nx_membership_config',
  pricingPackages: 'nx_pricing_packages',
  portfolio: 'nx_portfolio',
  services: 'nx_services',
  team: 'nx_team',
  reviews: 'nx_reviews',
  faqs: 'nx_faqs',
  blog: 'nx_blog',
  consultations: 'nx_consultations',
  projects: 'nx_projects',
  quotations: 'nx_quotations',
  invoices: 'nx_invoices',
  payments: 'nx_payments',
  messages: 'nx_messages',
  tickets: 'nx_tickets',
  notifications: 'nx_notifications',
  users: 'nx_users',
  adminBootstrapped: 'nx_admin_bootstrapped',
};

function readLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeLocal<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

export function generateTrackingId(prefix: string): string {
  const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
  const num = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${num}${rand}`;
}

export const dataService = {
  // ---------------- SITE CONTENT ----------------
  async getCompanyContent(): Promise<CompanyContent> {
    if (isFirebaseConfigured && db) {
      const snap = await getDoc(doc(db, 'siteContent', 'company'));
      if (snap.exists()) return snap.data() as CompanyContent;
    }
    return readLocal<CompanyContent>(STORAGE_KEYS.company, DEFAULT_COMPANY_CONTENT);
  },

  async saveCompanyContent(content: CompanyContent): Promise<void> {
    if (isFirebaseConfigured && db) {
      await setDoc(doc(db, 'siteContent', 'company'), content, { merge: true });
      return;
    }
    writeLocal(STORAGE_KEYS.company, content);
  },

  async getMembershipConfig(): Promise<MembershipConfig> {
    if (isFirebaseConfigured && db) {
      const snap = await getDoc(doc(db, 'siteContent', 'membershipConfig'));
      if (snap.exists()) return snap.data() as MembershipConfig;
    }
    return readLocal<MembershipConfig>(STORAGE_KEYS.membershipConfig, DEFAULT_MEMBERSHIP_CONFIG);
  },

  async saveMembershipConfig(config: MembershipConfig): Promise<void> {
    if (isFirebaseConfigured && db) {
      await setDoc(doc(db, 'siteContent', 'membershipConfig'), config, { merge: true });
      return;
    }
    writeLocal(STORAGE_KEYS.membershipConfig, config);
  },

  async getPricingPackages(): Promise<PricingPackage[]> {
    if (isFirebaseConfigured && db) {
      const snap = await getDoc(doc(db, 'siteContent', 'pricingPackages'));
      if (snap.exists()) {
        const data = snap.data() as { items?: PricingPackage[] };
        if (Array.isArray(data.items) && data.items.length > 0) return data.items;
      }
    }
    return readLocal<PricingPackage[]>(STORAGE_KEYS.pricingPackages, DEFAULT_PRICING_PACKAGES);
  },

  async savePricingPackages(items: PricingPackage[]): Promise<void> {
    if (isFirebaseConfigured && db) {
      await setDoc(doc(db, 'siteContent', 'pricingPackages'), { items }, { merge: true });
      return;
    }
    writeLocal(STORAGE_KEYS.pricingPackages, items);
  },

  // ---------------- PORTFOLIO ----------------
  async getPortfolio(includeUnpublished = false): Promise<PortfolioProject[]> {
    if (isFirebaseConfigured && db) {
      const colRef = collection(db, 'portfolio');
      const q = includeUnpublished
        ? query(colRef, orderBy('createdAt', 'desc'))
        : query(colRef, where('published', '==', true), orderBy('createdAt', 'desc'));
      const snap = await getDocs(q);
      if (!snap.empty) {
        return snap.docs.map((d) => ({ ...(d.data() as PortfolioProject), id: d.id }));
      }
      if (includeUnpublished) return [];
    }
    const items = readLocal<PortfolioProject[]>(STORAGE_KEYS.portfolio, DEFAULT_PORTFOLIO);
    return includeUnpublished ? items : items.filter((p) => p.published);
  },

  async savePortfolioProject(project: PortfolioProject): Promise<void> {
    if (isFirebaseConfigured && db) {
      await setDoc(doc(db, 'portfolio', project.id), project, { merge: true });
      return;
    }
    const list = readLocal<PortfolioProject[]>(STORAGE_KEYS.portfolio, DEFAULT_PORTFOLIO);
    const idx = list.findIndex((item) => item.id === project.id);
    if (idx >= 0) list[idx] = project;
    else list.unshift(project);
    writeLocal(STORAGE_KEYS.portfolio, list);
  },

  async deletePortfolioProject(id: string): Promise<void> {
    if (isFirebaseConfigured && db) {
      await deleteDoc(doc(db, 'portfolio', id));
      return;
    }
    const list = readLocal<PortfolioProject[]>(STORAGE_KEYS.portfolio, DEFAULT_PORTFOLIO);
    writeLocal(
      STORAGE_KEYS.portfolio,
      list.filter((item) => item.id !== id)
    );
  },

  // ---------------- SERVICES ----------------
  async getServices(): Promise<AgencyService[]> {
    if (isFirebaseConfigured && db) {
      const snap = await getDocs(query(collection(db, 'services'), orderBy('order', 'asc')));
      if (!snap.empty) {
        return snap.docs.map((d) => ({ ...(d.data() as AgencyService), id: d.id }));
      }
    }
    return readLocal<AgencyService[]>(STORAGE_KEYS.services, DEFAULT_SERVICES).sort(
      (a, b) => a.order - b.order
    );
  },

  async saveService(service: AgencyService): Promise<void> {
    if (isFirebaseConfigured && db) {
      await setDoc(doc(db, 'services', service.id), service, { merge: true });
      return;
    }
    const list = readLocal<AgencyService[]>(STORAGE_KEYS.services, DEFAULT_SERVICES);
    const idx = list.findIndex((s) => s.id === service.id);
    if (idx >= 0) list[idx] = service;
    else list.push(service);
    writeLocal(STORAGE_KEYS.services, list);
  },

  async deleteService(id: string): Promise<void> {
    if (isFirebaseConfigured && db) {
      await deleteDoc(doc(db, 'services', id));
      return;
    }
    const list = readLocal<AgencyService[]>(STORAGE_KEYS.services, DEFAULT_SERVICES);
    writeLocal(
      STORAGE_KEYS.services,
      list.filter((s) => s.id !== id)
    );
  },

  // ---------------- TEAM ----------------
  async getTeam(): Promise<TeamMember[]> {
    if (isFirebaseConfigured && db) {
      const snap = await getDocs(collection(db, 'team'));
      if (!snap.empty) {
        return snap.docs.map((d) => ({ ...(d.data() as TeamMember), id: d.id }));
      }
    }
    return readLocal<TeamMember[]>(STORAGE_KEYS.team, DEFAULT_TEAM);
  },

  async saveTeamMember(member: TeamMember): Promise<void> {
    if (isFirebaseConfigured && db) {
      await setDoc(doc(db, 'team', member.id), member, { merge: true });
      return;
    }
    const list = readLocal<TeamMember[]>(STORAGE_KEYS.team, DEFAULT_TEAM);
    const idx = list.findIndex((m) => m.id === member.id);
    if (idx >= 0) list[idx] = member;
    else list.push(member);
    writeLocal(STORAGE_KEYS.team, list);
  },

  async deleteTeamMember(id: string): Promise<void> {
    if (isFirebaseConfigured && db) {
      await deleteDoc(doc(db, 'team', id));
      return;
    }
    const list = readLocal<TeamMember[]>(STORAGE_KEYS.team, DEFAULT_TEAM);
    writeLocal(
      STORAGE_KEYS.team,
      list.filter((m) => m.id !== id)
    );
  },

  // ---------------- FAQS & BLOG ----------------
  async getFaqs(): Promise<FaqItem[]> {
    if (isFirebaseConfigured && db) {
      const snap = await getDocs(collection(db, 'faqs'));
      if (!snap.empty) return snap.docs.map((d) => ({ ...(d.data() as FaqItem), id: d.id }));
    }
    return readLocal<FaqItem[]>(STORAGE_KEYS.faqs, DEFAULT_FAQS);
  },

  async saveFaq(faq: FaqItem): Promise<void> {
    if (isFirebaseConfigured && db) {
      await setDoc(doc(db, 'faqs', faq.id), faq, { merge: true });
      return;
    }
    const list = readLocal<FaqItem[]>(STORAGE_KEYS.faqs, DEFAULT_FAQS);
    const idx = list.findIndex((f) => f.id === faq.id);
    if (idx >= 0) list[idx] = faq;
    else list.push(faq);
    writeLocal(STORAGE_KEYS.faqs, list);
  },

  async deleteFaq(id: string): Promise<void> {
    if (isFirebaseConfigured && db) {
      await deleteDoc(doc(db, 'faqs', id));
      return;
    }
    const list = readLocal<FaqItem[]>(STORAGE_KEYS.faqs, DEFAULT_FAQS);
    writeLocal(
      STORAGE_KEYS.faqs,
      list.filter((f) => f.id !== id)
    );
  },

  async getBlogPosts(): Promise<BlogPost[]> {
    if (isFirebaseConfigured && db) {
      const snap = await getDocs(query(collection(db, 'blog'), orderBy('publishedAt', 'desc')));
      if (!snap.empty) return snap.docs.map((d) => ({ ...(d.data() as BlogPost), id: d.id }));
    }
    return readLocal<BlogPost[]>(STORAGE_KEYS.blog, DEFAULT_BLOG_POSTS);
  },

  async saveBlogPost(post: BlogPost): Promise<void> {
    if (isFirebaseConfigured && db) {
      await setDoc(doc(db, 'blog', post.id), post, { merge: true });
      return;
    }
    const list = readLocal<BlogPost[]>(STORAGE_KEYS.blog, DEFAULT_BLOG_POSTS);
    const idx = list.findIndex((p) => p.id === post.id);
    if (idx >= 0) list[idx] = post;
    else list.unshift(post);
    writeLocal(STORAGE_KEYS.blog, list);
  },

  async deleteBlogPost(id: string): Promise<void> {
    if (isFirebaseConfigured && db) {
      await deleteDoc(doc(db, 'blog', id));
      return;
    }
    const list = readLocal<BlogPost[]>(STORAGE_KEYS.blog, DEFAULT_BLOG_POSTS);
    writeLocal(
      STORAGE_KEYS.blog,
      list.filter((p) => p.id !== id)
    );
  },

  // ---------------- CONSULTATIONS ----------------
  async submitConsultation(
    payload: Omit<ConsultationRequest, 'id' | 'trackingId' | 'status' | 'createdAt' | 'updatedAt'>
  ): Promise<ConsultationRequest> {
    const now = new Date().toISOString();
    const record: ConsultationRequest = {
      ...payload,
      id: `con-${Date.now()}`,
      trackingId: generateTrackingId('NX-CON'),
      status: 'pending',
      createdAt: now,
      updatedAt: now,
      emailDispatchStatus: 'queued_fallback',
    };

    if (isFirebaseConfigured && functions) {
      try {
        const submitFn = httpsCallable<
          typeof record,
          { trackingId: string; id: string; whatsappUrl?: string }
        >(functions, 'submitConsultation');
        const res = await submitFn(record);
        record.id = res.data.id || record.id;
        record.trackingId = res.data.trackingId || record.trackingId;
        record.emailDispatchStatus = 'sent';
        return record;
      } catch (err) {
        if (db) {
          await setDoc(doc(db, 'consultations', record.id), record);
          return record;
        }
        throw err;
      }
    }

    const list = readLocal<ConsultationRequest[]>(STORAGE_KEYS.consultations, []);
    list.unshift(record);
    writeLocal(STORAGE_KEYS.consultations, list);

    if (record.userId) {
      await this.addNotification({
        userId: record.userId,
        title: `Consultation Received (${record.trackingId})`,
        body: `Your consultation brief for "${record.projectTitle}" is pending review.`,
        type: 'consultation',
        link: '/dashboard/consultations',
      });
    }
    return record;
  },

  async getConsultations(userId?: string): Promise<ConsultationRequest[]> {
    if (isFirebaseConfigured && db) {
      const colRef = collection(db, 'consultations');
      const q = userId
        ? query(colRef, where('userId', '==', userId), orderBy('createdAt', 'desc'))
        : query(colRef, orderBy('createdAt', 'desc'));
      const snap = await getDocs(q);
      return snap.docs.map((d) => ({ ...(d.data() as ConsultationRequest), id: d.id }));
    }
    const list = readLocal<ConsultationRequest[]>(STORAGE_KEYS.consultations, []);
    return userId ? list.filter((c) => c.userId === userId) : list;
  },

  async trackConsultation(trackingId: string, contact: string): Promise<ConsultationRequest | null> {
    const cleanId = trackingId.trim().toUpperCase();
    const cleanContact = contact.trim().toLowerCase();
    const cleanDigits = contact.replace(/\D/g, '');
    if (isFirebaseConfigured && functions) {
      const fn = httpsCallable<{ trackingId: string; email: string }, ConsultationRequest | null>(
        functions,
        'trackConsultation'
      );
      const res = await fn({ trackingId: cleanId, email: cleanContact });
      return res.data;
    }
    const list = readLocal<ConsultationRequest[]>(STORAGE_KEYS.consultations, []);
    return (
      list.find((c) => {
        if (c.trackingId.toUpperCase() !== cleanId) return false;
        if (!cleanContact) return true;
        return (
          c.email.trim().toLowerCase() === cleanContact ||
          (cleanDigits.length >= 6 && (c.phone || '').replace(/\D/g, '').includes(cleanDigits))
        );
      }) || null
    );
  },

  async updateConsultationStatus(
    id: string,
    status: ConsultationStatus,
    adminNotes?: string,
    scheduledSlot?: string
  ): Promise<void> {
    const updatedAt = new Date().toISOString();
    if (isFirebaseConfigured && functions) {
      const fn = httpsCallable(functions, 'updateConsultationStatus');
      await fn({ id, status, adminNotes, scheduledSlot });
      return;
    }
    if (isFirebaseConfigured && db) {
      await updateDoc(doc(db, 'consultations', id), {
        status,
        adminNotes: adminNotes ?? '',
        scheduledSlot: scheduledSlot ?? '',
        updatedAt,
      });
      return;
    }
    const list = readLocal<ConsultationRequest[]>(STORAGE_KEYS.consultations, []);
    const target = list.find((c) => c.id === id);
    if (target) {
      target.status = status;
      if (adminNotes !== undefined) target.adminNotes = adminNotes;
      if (scheduledSlot !== undefined) target.scheduledSlot = scheduledSlot;
      target.updatedAt = updatedAt;
      writeLocal(STORAGE_KEYS.consultations, list);
      if (target.userId) {
        await this.addNotification({
          userId: target.userId,
          title: `Consultation ${status.toUpperCase()}`,
          body: `Consultation ${target.trackingId} status updated to "${status}".`,
          type: 'consultation',
          link: '/dashboard/consultations',
        });
      }
    }
  },

  // ---------------- REVIEWS ----------------
  async getReviews(onlyApproved = true): Promise<CustomerReview[]> {
    if (isFirebaseConfigured && db) {
      const colRef = collection(db, 'reviews');
      const q = onlyApproved
        ? query(colRef, where('status', '==', 'approved'), orderBy('createdAt', 'desc'))
        : query(colRef, orderBy('createdAt', 'desc'));
      const snap = await getDocs(q);
      if (!snap.empty) return snap.docs.map((d) => ({ ...(d.data() as CustomerReview), id: d.id }));
      if (!onlyApproved) return [];
    }
    const list = readLocal<CustomerReview[]>(STORAGE_KEYS.reviews, DEFAULT_REVIEWS);
    return onlyApproved ? list.filter((r) => r.status === 'approved') : list;
  },

  async submitReview(
    review: Omit<CustomerReview, 'id' | 'status' | 'isDemo' | 'createdAt'>
  ): Promise<CustomerReview> {
    const record: CustomerReview = {
      ...review,
      id: `rev-${Date.now()}`,
      status: 'pending',
      isDemo: false,
      createdAt: new Date().toISOString(),
    };
    if (isFirebaseConfigured && db) {
      await setDoc(doc(db, 'reviews', record.id), record);
      return record;
    }
    const list = readLocal<CustomerReview[]>(STORAGE_KEYS.reviews, DEFAULT_REVIEWS);
    list.unshift(record);
    writeLocal(STORAGE_KEYS.reviews, list);
    return record;
  },

  async moderateReview(id: string, status: 'approved' | 'rejected'): Promise<void> {
    if (isFirebaseConfigured && db) {
      await updateDoc(doc(db, 'reviews', id), { status });
      return;
    }
    const list = readLocal<CustomerReview[]>(STORAGE_KEYS.reviews, DEFAULT_REVIEWS);
    const target = list.find((r) => r.id === id);
    if (target) {
      target.status = status;
      writeLocal(STORAGE_KEYS.reviews, list);
    }
  },

  async deleteReview(id: string): Promise<void> {
    if (isFirebaseConfigured && db) {
      await deleteDoc(doc(db, 'reviews', id));
      return;
    }
    const list = readLocal<CustomerReview[]>(STORAGE_KEYS.reviews, DEFAULT_REVIEWS);
    writeLocal(
      STORAGE_KEYS.reviews,
      list.filter((r) => r.id !== id)
    );
  },

  // ---------------- PROJECTS (CLIENT PIPELINE) ----------------
  async getProjects(clientId?: string): Promise<GameProject[]> {
    if (isFirebaseConfigured && db) {
      const colRef = collection(db, 'projects');
      const q = clientId
        ? query(colRef, where('clientId', '==', clientId), orderBy('updatedAt', 'desc'))
        : query(colRef, orderBy('updatedAt', 'desc'));
      const snap = await getDocs(q);
      return snap.docs.map((d) => ({ ...(d.data() as GameProject), id: d.id }));
    }
    const list = readLocal<GameProject[]>(STORAGE_KEYS.projects, []);
    return clientId ? list.filter((p) => p.clientId === clientId) : list;
  },

  async saveProject(project: GameProject): Promise<void> {
    if (isFirebaseConfigured && db) {
      await setDoc(doc(db, 'projects', project.id), project, { merge: true });
      return;
    }
    const list = readLocal<GameProject[]>(STORAGE_KEYS.projects, []);
    const idx = list.findIndex((p) => p.id === project.id);
    if (idx >= 0) list[idx] = project;
    else list.unshift(project);
    writeLocal(STORAGE_KEYS.projects, list);
  },

  async updateProjectStage(projectId: string, stage: ProjectStage, progressPercent: number): Promise<void> {
    if (isFirebaseConfigured && functions) {
      const fn = httpsCallable(functions, 'updateProjectStatusAndNotify');
      await fn({ projectId, stage, progressPercent });
      return;
    }
    const list = readLocal<GameProject[]>(STORAGE_KEYS.projects, []);
    const target = list.find((p) => p.id === projectId);
    if (target) {
      target.stage = stage;
      target.progressPercent = progressPercent;
      target.updatedAt = new Date().toISOString();
      writeLocal(STORAGE_KEYS.projects, list);
      await this.addNotification({
        userId: target.clientId,
        title: `Project Stage Updated: ${stage}`,
        body: `${target.title} (${target.projectCode}) is now at ${progressPercent}% (${stage}).`,
        type: 'project',
        link: '/dashboard/projects',
      });
    }
  },

  // ---------------- QUOTATIONS, INVOICES & PAYMENTS ----------------
  async getQuotations(clientId?: string): Promise<Quotation[]> {
    if (isFirebaseConfigured && db) {
      const colRef = collection(db, 'quotations');
      const q = clientId ? query(colRef, where('clientId', '==', clientId)) : query(colRef);
      const snap = await getDocs(q);
      return snap.docs.map((d) => ({ ...(d.data() as Quotation), id: d.id }));
    }
    const list = readLocal<Quotation[]>(STORAGE_KEYS.quotations, []);
    return clientId ? list.filter((q) => q.clientId === clientId) : list;
  },

  async saveQuotation(quote: Quotation): Promise<void> {
    if (isFirebaseConfigured && db) {
      await setDoc(doc(db, 'quotations', quote.id), quote, { merge: true });
      return;
    }
    const list = readLocal<Quotation[]>(STORAGE_KEYS.quotations, []);
    const idx = list.findIndex((q) => q.id === quote.id);
    if (idx >= 0) list[idx] = quote;
    else list.unshift(quote);
    writeLocal(STORAGE_KEYS.quotations, list);
  },

  async getInvoices(clientId?: string): Promise<Invoice[]> {
    if (isFirebaseConfigured && db) {
      const colRef = collection(db, 'invoices');
      const q = clientId ? query(colRef, where('clientId', '==', clientId)) : query(colRef);
      const snap = await getDocs(q);
      return snap.docs.map((d) => ({ ...(d.data() as Invoice), id: d.id }));
    }
    const list = readLocal<Invoice[]>(STORAGE_KEYS.invoices, []);
    return clientId ? list.filter((i) => i.clientId === clientId) : list;
  },

  async saveInvoice(invoice: Invoice): Promise<void> {
    if (isFirebaseConfigured && db) {
      await setDoc(doc(db, 'invoices', invoice.id), invoice, { merge: true });
      return;
    }
    const list = readLocal<Invoice[]>(STORAGE_KEYS.invoices, []);
    const idx = list.findIndex((i) => i.id === invoice.id);
    if (idx >= 0) list[idx] = invoice;
    else list.unshift(invoice);
    writeLocal(STORAGE_KEYS.invoices, list);
  },

  async getPayments(clientId?: string): Promise<PaymentRecord[]> {
    if (isFirebaseConfigured && db) {
      const colRef = collection(db, 'payments');
      const q = clientId ? query(colRef, where('clientId', '==', clientId)) : query(colRef);
      const snap = await getDocs(q);
      return snap.docs.map((d) => ({ ...(d.data() as PaymentRecord), id: d.id }));
    }
    const list = readLocal<PaymentRecord[]>(STORAGE_KEYS.payments, []);
    return clientId ? list.filter((p) => p.clientId === clientId) : list;
  },

  async processMembershipPayment(
    user: UserProfile,
    planId: MembershipPlanId,
    interval: 'monthly' | 'yearly',
    amount: number,
    currency: string
  ): Promise<{ checkoutUrl?: string; completedLocally?: boolean }> {
    if (isFirebaseConfigured && functions) {
      const fn = httpsCallable<
        { planId: MembershipPlanId; interval: string; successUrl: string; cancelUrl: string },
        { checkoutUrl: string }
      >(functions, 'createMembershipCheckout');
      const res = await fn({
        planId,
        interval,
        successUrl: `${window.location.origin}/dashboard/membership?checkout=success`,
        cancelUrl: `${window.location.origin}/pricing?checkout=cancelled`,
      });
      return { checkoutUrl: res.data.checkoutUrl };
    }

    // Local preview mode simulation
    const payment: PaymentRecord = {
      id: `pay-${Date.now()}`,
      transactionRef: generateTrackingId('NX-MEM'),
      billingType: 'membership',
      clientId: user.uid,
      clientEmail: user.email,
      planId,
      currency,
      amount,
      provider: 'manual_verified',
      status: 'succeeded',
      createdAt: new Date().toISOString(),
    };
    const payments = readLocal<PaymentRecord[]>(STORAGE_KEYS.payments, []);
    payments.unshift(payment);
    writeLocal(STORAGE_KEYS.payments, payments);

    const renewal = new Date();
    renewal.setMonth(renewal.getMonth() + (interval === 'yearly' ? 12 : 1));
    await this.updateUserProfile(user.uid, {
      membershipPlan: planId,
      membershipStatus: 'active',
      renewalDate: renewal.toISOString(),
    });
    return { completedLocally: true };
  },

  async payProjectInvoice(invoice: Invoice): Promise<{ checkoutUrl?: string; completedLocally?: boolean }> {
    if (isFirebaseConfigured && functions) {
      const fn = httpsCallable<
        { invoiceId: string; successUrl: string; cancelUrl: string },
        { checkoutUrl: string }
      >(functions, 'createProjectPaymentCheckout');
      const res = await fn({
        invoiceId: invoice.id,
        successUrl: `${window.location.origin}/dashboard/billing?paid=${invoice.id}`,
        cancelUrl: `${window.location.origin}/dashboard/billing`,
      });
      return { checkoutUrl: res.data.checkoutUrl };
    }

    const invoices = readLocal<Invoice[]>(STORAGE_KEYS.invoices, []);
    const target = invoices.find((i) => i.id === invoice.id);
    if (target) {
      target.status = 'paid';
      target.paidAt = new Date().toISOString();
      writeLocal(STORAGE_KEYS.invoices, invoices);
    }
    const payments = readLocal<PaymentRecord[]>(STORAGE_KEYS.payments, []);
    payments.unshift({
      id: `pay-${Date.now()}`,
      transactionRef: generateTrackingId('NX-INV'),
      billingType: 'project',
      clientId: invoice.clientId,
      clientEmail: invoice.clientEmail,
      invoiceId: invoice.id,
      currency: invoice.currency,
      amount: invoice.amount,
      provider: 'manual_verified',
      status: 'succeeded',
      createdAt: new Date().toISOString(),
    });
    writeLocal(STORAGE_KEYS.payments, payments);
    return { completedLocally: true };
  },

  // ---------------- MESSAGES & TICKETS & NOTIFICATIONS ----------------
  async getMessages(threadId: string): Promise<ProjectMessage[]> {
    if (isFirebaseConfigured && db) {
      const snap = await getDocs(
        query(collection(db, 'conversations', threadId, 'messages'), orderBy('createdAt', 'asc'))
      );
      return snap.docs.map((d) => ({ ...(d.data() as ProjectMessage), id: d.id }));
    }
    const all = readLocal<ProjectMessage[]>(STORAGE_KEYS.messages, []);
    return all.filter((m) => m.threadId === threadId);
  },

  async sendMessage(msg: Omit<ProjectMessage, 'id' | 'createdAt'>): Promise<ProjectMessage> {
    const record: ProjectMessage = {
      ...msg,
      id: `msg-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    if (isFirebaseConfigured && db) {
      await setDoc(doc(db, 'conversations', msg.threadId, 'messages', record.id), record);
      return record;
    }
    const all = readLocal<ProjectMessage[]>(STORAGE_KEYS.messages, []);
    all.push(record);
    writeLocal(STORAGE_KEYS.messages, all);
    return record;
  },

  async getTickets(userId?: string): Promise<SupportTicket[]> {
    if (isFirebaseConfigured && db) {
      const colRef = collection(db, 'tickets');
      const q = userId
        ? query(colRef, where('userId', '==', userId), orderBy('createdAt', 'desc'))
        : query(colRef, orderBy('createdAt', 'desc'));
      const snap = await getDocs(q);
      return snap.docs.map((d) => ({ ...(d.data() as SupportTicket), id: d.id }));
    }
    const all = readLocal<SupportTicket[]>(STORAGE_KEYS.tickets, []);
    return userId ? all.filter((t) => t.userId === userId) : all;
  },

  async createTicket(
    ticket: Omit<SupportTicket, 'id' | 'ticketCode' | 'status' | 'createdAt'>
  ): Promise<SupportTicket> {
    const record: SupportTicket = {
      ...ticket,
      id: `tkt-${Date.now()}`,
      ticketCode: generateTrackingId('NX-TKT'),
      status: 'open',
      createdAt: new Date().toISOString(),
    };
    if (isFirebaseConfigured && db) {
      await setDoc(doc(db, 'tickets', record.id), record);
      return record;
    }
    const all = readLocal<SupportTicket[]>(STORAGE_KEYS.tickets, []);
    all.unshift(record);
    writeLocal(STORAGE_KEYS.tickets, all);
    return record;
  },

  async updateTicket(id: string, status: SupportTicket['status'], adminReply?: string): Promise<void> {
    if (isFirebaseConfigured && db) {
      await updateDoc(doc(db, 'tickets', id), { status, adminReply });
      return;
    }
    const all = readLocal<SupportTicket[]>(STORAGE_KEYS.tickets, []);
    const target = all.find((t) => t.id === id);
    if (target) {
      target.status = status;
      if (adminReply !== undefined) target.adminReply = adminReply;
      writeLocal(STORAGE_KEYS.tickets, all);
    }
  },

  async getNotifications(userId: string): Promise<AppNotification[]> {
    if (isFirebaseConfigured && db) {
      const snap = await getDocs(
        query(collection(db, 'notifications'), where('userId', '==', userId), orderBy('createdAt', 'desc'))
      );
      return snap.docs.map((d) => ({ ...(d.data() as AppNotification), id: d.id }));
    }
    const all = readLocal<AppNotification[]>(STORAGE_KEYS.notifications, []);
    return all.filter((n) => n.userId === userId);
  },

  async addNotification(
    notif: Omit<AppNotification, 'id' | 'read' | 'createdAt'>
  ): Promise<void> {
    const record: AppNotification = {
      ...notif,
      id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      read: false,
      createdAt: new Date().toISOString(),
    };
    if (isFirebaseConfigured && db) {
      await setDoc(doc(db, 'notifications', record.id), record);
      return;
    }
    const all = readLocal<AppNotification[]>(STORAGE_KEYS.notifications, []);
    all.unshift(record);
    writeLocal(STORAGE_KEYS.notifications, all);
  },

  async markNotificationRead(id: string): Promise<void> {
    if (isFirebaseConfigured && db) {
      await updateDoc(doc(db, 'notifications', id), { read: true });
      return;
    }
    const all = readLocal<AppNotification[]>(STORAGE_KEYS.notifications, []);
    const target = all.find((n) => n.id === id);
    if (target) {
      target.read = true;
      writeLocal(STORAGE_KEYS.notifications, all);
    }
  },

  // ---------------- USERS & ADMIN BOOTSTRAP ----------------
  async getAllUsers(): Promise<UserProfile[]> {
    if (isFirebaseConfigured && db) {
      const snap = await getDocs(collection(db, 'users'));
      return snap.docs.map((d) => d.data() as UserProfile);
    }
    return readLocal<UserProfile[]>(STORAGE_KEYS.users, []);
  },

  async updateUserProfile(uid: string, updates: Partial<UserProfile>): Promise<void> {
    if (isFirebaseConfigured && db) {
      await setDoc(doc(db, 'users', uid), updates, { merge: true });
      return;
    }
    const users = readLocal<UserProfile[]>(STORAGE_KEYS.users, []);
    const idx = users.findIndex((u) => u.uid === uid);
    if (idx >= 0) {
      users[idx] = { ...users[idx], ...updates };
      writeLocal(STORAGE_KEYS.users, users);
    }
  },

  async hasAnyAdmin(): Promise<boolean> {
    if (isFirebaseConfigured && functions) {
      const fn = httpsCallable<Record<string, never>, { hasAdmin: boolean }>(
        functions,
        'checkAdminExists'
      );
      const res = await fn({});
      return res.data.hasAdmin;
    }
    const users = readLocal<UserProfile[]>(STORAGE_KEYS.users, []);
    return users.some((u) => u.role === 'admin');
  },

  async bootstrapFirstAdmin(uid: string, setupSecret: string): Promise<void> {
    if (isFirebaseConfigured && functions) {
      const fn = httpsCallable<{ setupSecret: string }, { success: boolean }>(
        functions,
        'setupFirstAdmin'
      );
      await fn({ setupSecret });
      return;
    }
    const users = readLocal<UserProfile[]>(STORAGE_KEYS.users, []);
    if (users.some((u) => u.role === 'admin')) {
      throw new Error('An administrator account already exists.');
    }
    if (!setupSecret || setupSecret.trim().length < 8) {
      throw new Error('Setup passphrase must be at least 8 characters.');
    }
    await this.updateUserProfile(uid, { role: 'admin' });
    writeLocal(STORAGE_KEYS.adminBootstrapped, true);
  },
};
