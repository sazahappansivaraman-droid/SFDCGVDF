export type ThemeMode = 'dark' | 'light';

export type UserRole = 'client' | 'admin';

export type MembershipPlanId = 'free' | 'premium';
export type MembershipStatus = 'active' | 'cancelled' | 'past_due' | 'none';

export type ConsultationStatus =
  | 'pending'
  | 'reviewed'
  | 'approved'
  | 'scheduled'
  | 'completed';

export type ProjectStage =
  | 'Enquiry Received'
  | 'Requirements Discussion'
  | 'Quotation Sent'
  | 'Awaiting Approval'
  | 'Development Started'
  | 'Design'
  | 'Programming'
  | 'Testing'
  | 'Final Review'
  | 'Completed';

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  emailVerified: boolean;
  photoURL?: string;
  phone?: string;
  company?: string;
  role: UserRole;
  membershipPlan: MembershipPlanId;
  membershipStatus: MembershipStatus;
  renewalDate?: string;
  referralCode: string;
  referredBy?: string;
  savedProjects: string[];
  recentlyViewed: string[];
  notificationsEnabled: boolean;
  createdAt: string;
}

export interface PortfolioProject {
  id: string;
  slug: string;
  title: string;
  tagline: string;
  category: '2D Game' | '3D Game' | 'Mobile' | 'PC' | 'Browser' | 'Multiplayer';
  description: string;
  isDemo: boolean;
  featured: boolean;
  published: boolean;
  coverGradient: string;
  coverImage?: string;
  screenshots: { title: string; caption: string; imageUrl?: string; gradient: string }[];
  videoUrl?: string;
  playableDemoId?: 'neon-pulse' | 'orbital-nexus' | null;
  playableBuildUrl?: string;
  technologies: string[];
  platforms: string[];
  process: string[];
  challenges: string;
  completionDate: string;
  results: string;
  createdAt: string;
}

export interface AgencyService {
  id: string;
  slug: string;
  title: string;
  shortTag: string;
  description: string;
  benefits: string[];
  deliverables: string[];
  iconName: string;
  featured?: boolean;
  order: number;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  specialty: string;
  bio: string;
  skills: string[];
  avatarUrl?: string;
  initials: string;
  accentGradient: string;
  isDemoProfile: boolean;
}

export interface UploadedAttachment {
  id: string;
  name: string;
  size: number;
  type: string;
  url: string;
  uploadedAt: string;
}

export interface ConsultationRequest {
  id: string;
  trackingId: string;
  userId?: string;
  fullName: string;
  email: string;
  emailVerified: boolean;
  phone?: string;
  projectTitle: string;
  gameType: string;
  preferredPlatforms: string[];
  description: string;
  estimatedBudget: string;
  preferredDate: string;
  additionalRequirements?: string;
  attachments: UploadedAttachment[];
  status: ConsultationStatus;
  adminNotes?: string;
  scheduledSlot?: string;
  emailDispatchStatus?: 'sent' | 'queued_fallback' | 'failed';
  emailDispatchReason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectMilestone {
  id: string;
  title: string;
  stage: ProjectStage;
  dueDate: string;
  completed: boolean;
  notes?: string;
}

export interface ProgressReport {
  id: string;
  title: string;
  summary: string;
  author: string;
  createdAt: string;
  attachmentUrl?: string;
}

export interface GameProject {
  id: string;
  projectCode: string;
  title: string;
  clientId: string;
  clientName: string;
  clientEmail: string;
  consultationId?: string;
  gameType: string;
  platforms: string[];
  stage: ProjectStage;
  progressPercent: number;
  assignedTeam: string[];
  milestones: ProjectMilestone[];
  reports: ProgressReport[];
  sharedFiles: UploadedAttachment[];
  finalBuilds: UploadedAttachment[];
  agreementSigned: boolean;
  updatedAt: string;
  createdAt: string;
}

export interface Quotation {
  id: string;
  quoteNumber: string;
  clientId: string;
  clientEmail: string;
  projectId?: string;
  projectTitle: string;
  scopeSummary: string;
  lineItems: { label: string; amount: number }[];
  currency: string;
  totalAmount: number;
  paymentSchedule: string;
  validUntil: string;
  status: 'draft' | 'sent' | 'accepted' | 'declined';
  createdAt: string;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  billingType: 'project' | 'membership';
  clientId: string;
  clientEmail: string;
  projectId?: string;
  description: string;
  currency: string;
  amount: number;
  dueDate: string;
  status: 'unpaid' | 'paid' | 'overdue' | 'refunded';
  paidAt?: string;
  createdAt: string;
}

export interface PaymentRecord {
  id: string;
  transactionRef: string;
  billingType: 'project' | 'membership';
  clientId: string;
  clientEmail: string;
  invoiceId?: string;
  planId?: MembershipPlanId;
  currency: string;
  amount: number;
  provider: 'stripe' | 'manual_verified';
  status: 'succeeded' | 'pending' | 'failed' | 'refunded';
  createdAt: string;
}

export interface CustomerReview {
  id: string;
  userId?: string;
  authorName: string;
  authorRoleOrCompany: string;
  projectTitle: string;
  rating: number;
  reviewText: string;
  suggestions?: string;
  demoLink?: string;
  gameplayLink?: string;
  attachments: UploadedAttachment[];
  status: 'pending' | 'approved' | 'rejected';
  isDemo: boolean;
  createdAt: string;
}

export interface ProjectMessage {
  id: string;
  threadId: string;
  senderId: string;
  senderName: string;
  senderRole: UserRole;
  content: string;
  createdAt: string;
}

export interface SupportTicket {
  id: string;
  ticketCode: string;
  userId: string;
  userEmail: string;
  subject: string;
  category: 'General' | 'Project' | 'Billing' | 'Technical' | 'Membership';
  priority: 'normal' | 'priority';
  message: string;
  status: 'open' | 'in_progress' | 'resolved';
  adminReply?: string;
  createdAt: string;
}

export interface AppNotification {
  id: string;
  userId: string;
  title: string;
  body: string;
  type: 'project' | 'consultation' | 'billing' | 'system' | 'message';
  read: boolean;
  link?: string;
  createdAt: string;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  author: string;
  publishedAt: string;
  readTime: string;
  isDemo: boolean;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  category: string;
}

export interface PricingPackage {
  id: string;
  name: string;
  tierTag: string;
  priceLabel: string;
  numericPrice: number;
  currency: string;
  billingCycle: string;
  timeline: string;
  popular?: boolean;
  description: string;
  features: string[];
}

export interface MembershipConfig {
  currency: string;
  premiumMonthlyPrice: number | null; // null = admin has not set a live price yet
  premiumYearlyPrice: number | null;
  pricingConfiguredByAdmin: boolean;
  pricingNote: string;
  freeBenefits: string[];
  premiumBenefits: string[];
}

export interface CompanyContent {
  agencyName: string;
  tagline: string;
  contactWhatsapp: string;
  heroTitle: string;
  heroSubtitle: string;
  introText: string;
  mission: string;
  vision: string;
  philosophy: string;
  values: { title: string; description: string }[];
  achievements: string[];
  whyChooseUs: { title: string; description: string }[];
  stats: { label: string; value: string; isDemoMetric: boolean }[];
  statsDisclaimer: string;
  policies: {
    privacy: string;
    terms: string;
    cancellation: string;
  };
}
