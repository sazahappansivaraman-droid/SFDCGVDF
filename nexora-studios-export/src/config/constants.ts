import { ConsultationStatus, ProjectStage } from '../types';

export const WHATSAPP_NUMBER_RAW = '9629539033';
export const WHATSAPP_NUMBER_INTL = '919629539033';
export const WHATSAPP_DISPLAY = '+91 9629539033';
export const AGENCY_NAME = 'NEXORA STUDIOS';
export const AGENCY_TAGLINE = 'Imagine. Create. Play.';

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER_INTL}?text=${encodeURIComponent(message)}`;
}

export const PROJECT_STAGES: ProjectStage[] = [
  'Enquiry Received',
  'Requirements Discussion',
  'Quotation Sent',
  'Awaiting Approval',
  'Development Started',
  'Design',
  'Programming',
  'Testing',
  'Final Review',
  'Completed',
];

export const CONSULTATION_STATUSES: {
  value: ConsultationStatus;
  label: string;
  color: string;
}[] = [
  { value: 'pending', label: 'Pending Review', color: 'amber' },
  { value: 'reviewed', label: 'Reviewed', color: 'gold' },
  { value: 'approved', label: 'Approved', color: 'emerald' },
  { value: 'scheduled', label: 'Scheduled', color: 'amber' },
  { value: 'completed', label: 'Completed', color: 'emerald' },
];

export const GAME_TYPES = [
  '2D Game Development',
  '3D Game Development',
  'Mobile Game (iOS / Android)',
  'PC / Steam Game',
  'Browser / WebGL Game',
  'Multiplayer / Co-op Game',
  'Game UI/UX Redesign',
  'Character Modelling & 3D Animation',
  'Environment Design',
  'Game Testing, QA & Bug Fixing',
  'Game Customisation / Porting',
];

export const PLATFORM_OPTIONS = [
  'PC (Windows / Mac / Linux)',
  'Mobile (iOS & Android)',
  'Web Browser (HTML5 / WebGL)',
  'Console-Ready Architecture',
  'Cross-Platform',
];

export const BUDGET_RANGES = [
  'Starter ($1,499 — 2D Prototype)',
  'Indie ($4,999 — Full 2D Game)',
  'Studio ($12,999 — 3D Action / Mobile)',
  'Pro ($24,999 — Multiplayer & WebGL)',
  'Enterprise ($49,999+ — Custom Full-Cycle)',
  'To Be Discussed on WhatsApp',
];

export const ALLOWED_UPLOAD_EXTENSIONS = [
  '.pdf',
  '.doc',
  '.docx',
  '.txt',
  '.md',
  '.png',
  '.jpg',
  '.jpeg',
  '.webp',
  '.gif',
  '.svg',
  '.zip',
  '.json',
];

export const MAX_UPLOAD_SIZE_MB = 15;
export const MAX_UPLOAD_SIZE_BYTES = MAX_UPLOAD_SIZE_MB * 1024 * 1024;
