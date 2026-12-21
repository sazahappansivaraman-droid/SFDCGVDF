import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Calendar,
  CheckCircle2,
  FileUp,
  MessageCircle,
  Search,
  Send,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  AGENCY_NAME,
  ALLOWED_UPLOAD_EXTENSIONS,
  BUDGET_RANGES,
  GAME_TYPES,
  MAX_UPLOAD_SIZE_MB,
  PLATFORM_OPTIONS,
  WHATSAPP_DISPLAY,
  buildWhatsAppUrl,
} from '../config/constants';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { dataService } from '../services/dataService';
import { formatBytes, uploadProjectFile } from '../services/storageService';
import { ConsultationRequest, UploadedAttachment } from '../types';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { SeoHead } from '../components/common/SeoHead';

export const ConsultationPage: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [searchParams] = useSearchParams();

  const preselectedService = searchParams.get('service') || '';
  const referenceProject = searchParams.get('reference') || '';

  const [fullName, setFullName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [projectTitle, setProjectTitle] = useState(
    referenceProject ? `Custom Build Inspired by ${referenceProject}` : ''
  );
  const [gameType, setGameType] = useState(
    GAME_TYPES.includes(preselectedService)
      ? preselectedService
      : preselectedService || GAME_TYPES[0]
  );
  const [preferredPlatforms, setPreferredPlatforms] = useState<string[]>([
    'PC (Windows / Mac / Linux)',
  ]);
  const [description, setDescription] = useState('');
  const [estimatedBudget, setEstimatedBudget] = useState(BUDGET_RANGES[2]);
  const [preferredDate, setPreferredDate] = useState('');
  const [additionalRequirements, setAdditionalRequirements] = useState('');
  const [attachments, setAttachments] = useState<UploadedAttachment[]>([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submittedRecord, setSubmittedRecord] = useState<ConsultationRequest | null>(null);

  // Consultation Tracking Lookup
  const [trackId, setTrackId] = useState('');
  const [trackPhone, setTrackPhone] = useState('');
  const [trackedResult, setTrackedResult] = useState<ConsultationRequest | null | undefined>(
    undefined
  );
  const [trackingLoading, setTrackingLoading] = useState(false);

  useEffect(() => {
    if (user) {
      if (!fullName) setFullName(user.name);
      if (!phone && user.phone) setPhone(user.phone);
    }
  }, [user]); // eslint-disable-line react-hooks/exhaustive-deps

  const togglePlatform = (plat: string) => {
    setPreferredPlatforms((prev) =>
      prev.includes(plat) ? prev.filter((p) => p !== plat) : [...prev, plat]
    );
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setUploading(true);
    try {
      const uploaded: UploadedAttachment[] = [];
      for (const file of files) {
        const result = await uploadProjectFile(file, `consultations/${user?.uid || 'guest'}`);
        uploaded.push(result);
      }
      setAttachments((prev) => [...prev, ...uploaded]);
      showToast('Files Attached', `${uploaded.length} file(s) validated and attached.`, 'success');
    } catch (err) {
      showToast('Upload Rejected', (err as Error).message, 'error');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const buildWhatsAppBriefUrl = (rec?: ConsultationRequest | null) => {
    const body = rec
      ? `Hi ${AGENCY_NAME}!\nConsultation Tracking ID: ${rec.trackingId}\nName: ${rec.fullName}\nPhone: ${rec.phone || 'Not provided'}\nProject: ${rec.projectTitle}\nPackage/Service: ${rec.gameType}\nPlatforms: ${rec.preferredPlatforms.join(', ')}\nBudget: ${rec.estimatedBudget}\nPreferred Date: ${rec.preferredDate || 'Flexible'}\n\nDescription:\n${rec.description}\n\nAdditional Requirements:\n${rec.additionalRequirements || 'None'}`
      : `Hi ${AGENCY_NAME}!\nName: ${fullName}\nPhone: ${phone || 'Not provided'}\nProject: ${projectTitle}\nPackage/Service: ${gameType}\nBudget: ${estimatedBudget}\nDescription:\n${description}`;
    return buildWhatsAppUrl(body);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim()) {
      showToast('Validation Error', 'Please provide your full name and WhatsApp / phone number.', 'error');
      return;
    }
    if (!projectTitle.trim() || description.trim().length < 15) {
      showToast(
        'More Project Detail Needed',
        'Please include a project title and brief description of your game idea.',
        'error'
      );
      return;
    }
    if (preferredPlatforms.length === 0) {
      showToast('Platform Required', 'Select at least one target platform.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const record = await dataService.submitConsultation({
        userId: user?.uid,
        fullName: fullName.trim(),
        email: user?.email || `${phone.replace(/\D/g, '')}@whatsapp-client`,
        emailVerified: true,
        phone: phone.trim(),
        projectTitle: projectTitle.trim(),
        gameType,
        preferredPlatforms,
        description: description.trim(),
        estimatedBudget,
        preferredDate,
        additionalRequirements: additionalRequirements.trim() || undefined,
        attachments,
      });

      setSubmittedRecord(record);
      setTrackId(record.trackingId);
      setTrackPhone(record.phone || '');
      showToast(
        'Consultation Logged',
        `Tracking ID: ${record.trackingId}. Opening WhatsApp handoff...`,
        'success'
      );
    } catch (err) {
      showToast('Submission Failed', (err as Error).message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleTrackLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!trackId.trim()) return;
    setTrackingLoading(true);
    try {
      const found = await dataService.trackConsultation(trackId, trackPhone);
      setTrackedResult(found);
    } catch (err) {
      showToast('Lookup Failed', (err as Error).message, 'error');
    } finally {
      setTrackingLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-14">
      <SeoHead
        title="WhatsApp Consultation Centre"
        description={`Submit your custom 2D or 3D game development brief and connect instantly on WhatsApp (${WHATSAPP_DISPLAY}).`}
      />

      {/* Header */}
      <div className="grid lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-4">
          <Badge variant="gold">WhatsApp Consultation Centre</Badge>
          <h1 className="text-4xl sm:text-5xl font-display font-bold text-neutral-900 dark:text-amber-50">
            Discuss Your Game Idea on <span className="nx-gradient-text">WhatsApp</span>
          </h1>
          <p className="text-sm sm:text-base text-neutral-600 dark:text-amber-100/75 leading-relaxed">
            Share your gameplay concept, target platforms, budget package, and reference files.
            Every consultation generates a tracking ID and sends directly to our studio WhatsApp at{' '}
            <a
              href={buildWhatsAppUrl(`Hi ${AGENCY_NAME}!`)}
              target="_blank"
              rel="noreferrer"
              className="text-emerald-600 dark:text-emerald-400 font-bold hover:underline"
            >
              {WHATSAPP_DISPLAY}
            </a>
            .
          </p>
        </div>

        {/* Tracking Widget */}
        <div className="lg:col-span-5 nx-card p-6 space-y-4 border-[#D4AF37]/35">
          <h2 className="font-display font-bold text-base text-neutral-900 dark:text-amber-50 flex items-center gap-2">
            <Search className="w-4 h-4 text-[#FFD970]" />
            Track Existing Consultation
          </h2>
          <form onSubmit={handleTrackLookup} className="space-y-3">
            <div className="grid sm:grid-cols-2 gap-2.5">
              <input
                type="text"
                required
                value={trackId}
                onChange={(e) => setTrackId(e.target.value)}
                placeholder="NX-CON-1234ABCD"
                className="px-3 py-2 rounded-xl bg-black/5 dark:bg-white/5 border border-[#D4AF37]/30 text-xs font-mono text-neutral-900 dark:text-amber-50 focus:outline-none focus:border-[#FFD970]"
              />
              <input
                type="text"
                value={trackPhone}
                onChange={(e) => setTrackPhone(e.target.value)}
                placeholder="Your phone / WhatsApp"
                className="px-3 py-2 rounded-xl bg-black/5 dark:bg-white/5 border border-[#D4AF37]/30 text-xs text-neutral-900 dark:text-amber-50 focus:outline-none focus:border-[#FFD970]"
              />
            </div>
            <Button type="submit" size="sm" variant="outline" className="w-full" loading={trackingLoading}>
              Check Consultation Status
            </Button>
          </form>

          {trackedResult === null && (
            <p className="text-xs text-rose-400">
              No consultation matched that Tracking ID and contact number.
            </p>
          )}
          {trackedResult && (
            <div className="p-3.5 rounded-xl bg-[#D4AF37]/10 border border-[#D4AF37]/35 space-y-1.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-mono font-semibold text-[#FFD970]">
                  {trackedResult.trackingId}
                </span>
                <Badge variant="gold">{trackedResult.status.toUpperCase()}</Badge>
              </div>
              <p className="font-semibold text-neutral-900 dark:text-amber-50">
                {trackedResult.projectTitle}
              </p>
              {trackedResult.scheduledSlot && (
                <p className="text-emerald-400">Scheduled Slot: {trackedResult.scheduledSlot}</p>
              )}
              {trackedResult.adminNotes && (
                <p className="text-neutral-600 dark:text-amber-100/70">
                  Note: {trackedResult.adminNotes}
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Confirmation OR Form */}
      {submittedRecord ? (
        <div className="nx-card p-8 sm:p-10 max-w-3xl mx-auto space-y-6 border-[#FFD970]/60">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-500/35 flex items-center justify-center text-emerald-400">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <div>
              <p className="text-xs font-mono uppercase text-emerald-400">
                Consultation Ready for WhatsApp
              </p>
              <h2 className="font-display font-bold text-2xl text-neutral-900 dark:text-amber-50">
                Tracking ID: {submittedRecord.trackingId}
              </h2>
            </div>
          </div>

          <p className="text-sm text-neutral-600 dark:text-amber-100/75 leading-relaxed">
            Your project brief has been saved with tracking ID{' '}
            <strong className="text-[#FFD970]">{submittedRecord.trackingId}</strong>. Click below to
            send it straight to our studio WhatsApp (<strong>{WHATSAPP_DISPLAY}</strong>) with all
            details pre-filled.
          </p>

          <div className="grid sm:grid-cols-2 gap-3 text-xs p-4 rounded-xl bg-black/5 dark:bg-white/5 border border-[#D4AF37]/20">
            <div>
              <span className="text-neutral-500">Project Title:</span>{' '}
              <strong className="text-neutral-900 dark:text-amber-50">
                {submittedRecord.projectTitle}
              </strong>
            </div>
            <div>
              <span className="text-neutral-500">Status:</span>{' '}
              <strong className="text-[#FFD970] uppercase">{submittedRecord.status}</strong>
            </div>
            <div>
              <span className="text-neutral-500">Service / Package:</span>{' '}
              <strong className="text-neutral-900 dark:text-amber-50">
                {submittedRecord.gameType}
              </strong>
            </div>
            <div>
              <span className="text-neutral-500">Budget:</span>{' '}
              <strong className="text-neutral-900 dark:text-amber-50">
                {submittedRecord.estimatedBudget}
              </strong>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <a href={buildWhatsAppBriefUrl(submittedRecord)} target="_blank" rel="noreferrer">
              <Button variant="whatsapp" size="lg" icon={<MessageCircle className="w-5 h-5" />}>
                Send Brief on WhatsApp ({WHATSAPP_DISPLAY})
              </Button>
            </a>
            {user && (
              <Link to="/dashboard/consultations">
                <Button>View in Client Dashboard</Button>
              </Link>
            )}
            <Button variant="outline" onClick={() => setSubmittedRecord(null)}>
              Submit Another Brief
            </Button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="nx-card p-7 sm:p-10 space-y-7">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#D4AF37]/20 pb-5">
            <div>
              <h2 className="font-display font-bold text-2xl text-neutral-900 dark:text-amber-50">
                Project Consultation Brief
              </h2>
              <p className="text-xs text-neutral-500 dark:text-amber-100/60 mt-0.5">
                Fields marked * are required. Sent straight to WhatsApp {WHATSAPP_DISPLAY}.
              </p>
            </div>
            <Link to="/pricing" className="text-xs text-[#FFD970] hover:underline font-semibold">
              View 5 Pricing Packages →
            </Link>
          </div>

          <div className="grid sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-medium text-neutral-700 dark:text-amber-100/80 mb-1.5">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Your full name"
                className="w-full px-4 py-2.5 rounded-xl bg-black/5 dark:bg-white/5 border border-[#D4AF37]/30 text-sm text-neutral-900 dark:text-amber-50 focus:outline-none focus:border-[#FFD970]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-neutral-700 dark:text-amber-100/80 mb-1.5">
                Your WhatsApp / Phone Number *
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
                className="w-full px-4 py-2.5 rounded-xl bg-black/5 dark:bg-white/5 border border-[#D4AF37]/30 text-sm text-neutral-900 dark:text-amber-50 focus:outline-none focus:border-[#FFD970]"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-medium text-neutral-700 dark:text-amber-100/80 mb-1.5">
                Project Title *
              </label>
              <input
                type="text"
                required
                value={projectTitle}
                onChange={(e) => setProjectTitle(e.target.value)}
                placeholder="e.g. Eclipse Tactics 3D"
                className="w-full px-4 py-2.5 rounded-xl bg-black/5 dark:bg-white/5 border border-[#D4AF37]/30 text-sm text-neutral-900 dark:text-amber-50 focus:outline-none focus:border-[#FFD970]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-neutral-700 dark:text-amber-100/80 mb-1.5">
                Game Type / Selected Package *
              </label>
              <input
                list="nx-game-types"
                value={gameType}
                onChange={(e) => setGameType(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-black/5 dark:bg-[#14110C] border border-[#D4AF37]/30 text-sm text-neutral-900 dark:text-amber-50 focus:outline-none focus:border-[#FFD970]"
              />
              <datalist id="nx-game-types">
                {GAME_TYPES.map((gt) => (
                  <option key={gt} value={gt} />
                ))}
              </datalist>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-neutral-700 dark:text-amber-100/80 mb-2">
              Preferred Platform(s) *
            </label>
            <div className="flex flex-wrap gap-2">
              {PLATFORM_OPTIONS.map((plat) => {
                const active = preferredPlatforms.includes(plat);
                return (
                  <button
                    key={plat}
                    type="button"
                    onClick={() => togglePlatform(plat)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all ${
                      active
                        ? 'bg-gradient-to-r from-[#B8860B] to-[#F5C542] text-black border-[#FFD970] shadow'
                        : 'bg-black/5 dark:bg-white/5 border-[#D4AF37]/25 text-neutral-700 dark:text-amber-100/80'
                    }`}
                  >
                    {plat}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-medium text-neutral-700 dark:text-amber-100/80 mb-1.5">
                Estimated Package / Budget *
              </label>
              <select
                value={estimatedBudget}
                onChange={(e) => setEstimatedBudget(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-black/5 dark:bg-[#14110C] border border-[#D4AF37]/30 text-sm text-neutral-900 dark:text-amber-50 focus:outline-none focus:border-[#FFD970]"
              >
                {BUDGET_RANGES.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-neutral-700 dark:text-amber-100/80 mb-1.5">
                Preferred Consultation Date
              </label>
              <div className="relative">
                <Calendar className="w-4 h-4 text-[#D4AF37] absolute left-3.5 top-3" />
                <input
                  type="date"
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-black/5 dark:bg-white/5 border border-[#D4AF37]/30 text-sm text-neutral-900 dark:text-amber-50 focus:outline-none focus:border-[#FFD970]"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-neutral-700 dark:text-amber-100/80 mb-1.5">
              Detailed Project Description *
            </label>
            <textarea
              rows={5}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe core gameplay loop, art style (2D/3D, stylized/realistic), multiplayer needs, target launch timeline..."
              className="w-full px-4 py-3 rounded-xl bg-black/5 dark:bg-white/5 border border-[#D4AF37]/30 text-sm text-neutral-900 dark:text-amber-50 focus:outline-none focus:border-[#FFD970]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-neutral-700 dark:text-amber-100/80 mb-1.5">
              Additional Requirements (Optional)
            </label>
            <textarea
              rows={2}
              value={additionalRequirements}
              onChange={(e) => setAdditionalRequirements(e.target.value)}
              placeholder="NDA needs, specific engine preference (Unity, Unreal, Godot, Three.js)..."
              className="w-full px-4 py-2.5 rounded-xl bg-black/5 dark:bg-white/5 border border-[#D4AF37]/30 text-sm text-neutral-900 dark:text-amber-50 focus:outline-none focus:border-[#FFD970]"
            />
          </div>

          {/* Reference File Upload */}
          <div className="space-y-3">
            <label className="block text-xs font-medium text-neutral-700 dark:text-amber-100/80">
              Reference Files / GDD / Concept Art (Max {MAX_UPLOAD_SIZE_MB} MB per file)
            </label>
            <label className="flex flex-col items-center justify-center p-6 rounded-2xl border-2 border-dashed border-[#D4AF37]/40 hover:border-[#FFD970] cursor-pointer bg-[#D4AF37]/[0.04] transition-colors text-center">
              <FileUp className="w-6 h-6 text-[#FFD970] mb-2" />
              <span className="text-xs font-medium text-neutral-700 dark:text-amber-100">
                {uploading
                  ? 'Validating & uploading...'
                  : 'Click to attach reference documents, moodboards, or ZIP packages'}
              </span>
              <span className="text-[11px] text-neutral-500 mt-1">
                Supported: {ALLOWED_UPLOAD_EXTENSIONS.join(', ')}
              </span>
              <input
                type="file"
                multiple
                disabled={uploading}
                onChange={handleFileChange}
                className="hidden"
              />
            </label>

            {attachments.length > 0 && (
              <div className="space-y-2">
                {attachments.map((att) => (
                  <div
                    key={att.id}
                    className="flex items-center justify-between px-3.5 py-2 rounded-xl bg-black/5 dark:bg-white/5 text-xs"
                  >
                    <span className="truncate text-neutral-800 dark:text-amber-100">
                      {att.name} <span className="text-neutral-500">({formatBytes(att.size)})</span>
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setAttachments((prev) => prev.filter((item) => item.id !== att.id))
                      }
                      aria-label="Remove attachment"
                      className="text-rose-400 hover:text-rose-300 p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#D4AF37]/20">
            <a
              href={buildWhatsAppBriefUrl(null)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
            >
              <MessageCircle className="w-4 h-4" />
              Message Directly on WhatsApp ({WHATSAPP_DISPLAY})
            </a>

            <Button type="submit" size="lg" loading={submitting} icon={<Send className="w-4 h-4" />}>
              Submit Brief &amp; Get WhatsApp Link
            </Button>
          </div>
        </form>
      )}

      <div className="nx-card p-5 flex items-center gap-3 text-xs text-neutral-600 dark:text-amber-100/70">
        <Sparkles className="w-4 h-4 text-[#FFD970] shrink-0" />
        <span>
          Want instant clarity on scope?{' '}
          <Link to="/pricing" className="text-[#FFD970] hover:underline font-semibold">
            Compare all 5 game development pricing packages
          </Link>
          .
        </span>
      </div>
    </div>
  );
};
