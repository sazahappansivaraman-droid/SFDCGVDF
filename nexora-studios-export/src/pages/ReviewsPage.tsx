import React, { useEffect, useState } from 'react';
import { ExternalLink, FileUp, MessageSquarePlus, ShieldCheck, Trash2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { dataService } from '../services/dataService';
import { formatBytes, uploadProjectFile } from '../services/storageService';
import { CustomerReview, UploadedAttachment } from '../types';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { StarRating } from '../components/common/StarRating';
import { SeoHead } from '../components/common/SeoHead';

export const ReviewsPage: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [reviews, setReviews] = useState<CustomerReview[]>([]);
  const [authorName, setAuthorName] = useState(user?.name || '');
  const [authorRoleOrCompany, setAuthorRoleOrCompany] = useState('');
  const [projectTitle, setProjectTitle] = useState('');
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [suggestions, setSuggestions] = useState('');
  const [demoLink, setDemoLink] = useState('');
  const [gameplayLink, setGameplayLink] = useState('');
  const [attachments, setAttachments] = useState<UploadedAttachment[]>([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submittedNotice, setSubmittedNotice] = useState(false);

  useEffect(() => {
    dataService.getReviews(true).then(setReviews);
  }, []);

  useEffect(() => {
    if (user && !authorName) setAuthorName(user.name);
  }, [user]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setUploading(true);
    try {
      const next: UploadedAttachment[] = [];
      for (const f of files) {
        next.push(await uploadProjectFile(f, `reviews/${user?.uid || 'guest'}`));
      }
      setAttachments((prev) => [...prev, ...next]);
    } catch (err) {
      showToast('Upload Rejected', (err as Error).message, 'error');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authorName.trim() || !projectTitle.trim() || reviewText.trim().length < 15) {
      showToast(
        'Incomplete Review',
        'Please enter your name, project title, and at least 15 characters of feedback.',
        'error'
      );
      return;
    }
    setSubmitting(true);
    try {
      await dataService.submitReview({
        userId: user?.uid,
        authorName: authorName.trim(),
        authorRoleOrCompany: authorRoleOrCompany.trim() || 'Client Partner',
        projectTitle: projectTitle.trim(),
        rating,
        reviewText: reviewText.trim(),
        suggestions: suggestions.trim() || undefined,
        demoLink: demoLink.trim() || undefined,
        gameplayLink: gameplayLink.trim() || undefined,
        attachments,
      });
      setSubmittedNotice(true);
      setProjectTitle('');
      setReviewText('');
      setSuggestions('');
      setDemoLink('');
      setGameplayLink('');
      setAttachments([]);
      showToast(
        'Feedback Submitted for Moderation',
        'Thank you! Your review will appear publicly once approved by an administrator.',
        'success'
      );
    } catch (err) {
      showToast('Submission Error', (err as Error).message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-14">
      <SeoHead
        title="Customer Feedback & Reviews"
        description="Read approved client testimonials and submit your own game project rating, feedback, demo link, or gameplay footage."
      />

      <div className="max-w-3xl space-y-3">
        <Badge variant="amber">Verified Feedback &amp; Moderation</Badge>
        <h1 className="text-4xl font-display font-bold text-slate-900 dark:text-white">
          Client Reviews &amp; Experience Feedback
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          All submitted reviews are reviewed by NEXORA STUDIOS administrators prior to public
          display. Initial sample testimonials are explicitly marked as Demo Reviews.
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-10 items-start">
        {/* Public Approved Reviews */}
        <div className="lg:col-span-7 space-y-5">
          <h2 className="font-display font-bold text-2xl text-slate-900 dark:text-white">
            Approved Testimonials ({reviews.length})
          </h2>

          <div className="space-y-4">
            {reviews.map((rev) => (
              <article key={rev.id} className="nx-card p-6 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <StarRating rating={rev.rating} />
                  <div className="flex items-center gap-2">
                    {rev.isDemo ? (
                      <Badge variant="demo">Demo Review</Badge>
                    ) : (
                      <Badge variant="emerald">
                        <ShieldCheck className="w-3 h-3" /> Approved Client
                      </Badge>
                    )}
                  </div>
                </div>

                <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  &ldquo;{rev.reviewText}&rdquo;
                </p>

                {rev.suggestions && (
                  <p className="text-xs text-slate-500 dark:text-slate-400 italic">
                    Suggestions: {rev.suggestions}
                  </p>
                )}

                {(rev.demoLink || rev.gameplayLink) && (
                  <div className="flex flex-wrap gap-3 pt-1">
                    {rev.demoLink && (
                      <a
                        href={rev.demoLink}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs text-cyan-400 hover:underline"
                      >
                        Game Demo Link <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                    {rev.gameplayLink && (
                      <a
                        href={rev.gameplayLink}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs text-purple-400 hover:underline"
                      >
                        Gameplay Link <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                )}

                <div className="pt-3 border-t border-slate-200 dark:border-white/10 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {rev.authorName}
                    </span>
                    <span className="text-slate-500"> · {rev.authorRoleOrCompany}</span>
                  </div>
                  <span className="font-mono text-[11px] text-purple-500 dark:text-cyan-300">
                    {rev.projectTitle}
                  </span>
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* Submit Feedback Form */}
        <div className="lg:col-span-5">
          <form onSubmit={handleSubmit} className="nx-card p-7 space-y-4">
            <h2 className="font-display font-bold text-xl text-slate-900 dark:text-white flex items-center gap-2">
              <MessageSquarePlus className="w-5 h-5 text-cyan-400" />
              Submit Feedback or Review
            </h2>

            {submittedNotice && (
              <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-600 dark:text-emerald-300">
                Your submission is queued in the moderation panel and will be published once
                approved by an administrator.
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                Star Rating *
              </label>
              <StarRating rating={rating} interactive onChange={setRating} size="lg" />
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Your Name *
                </label>
                <input
                  type="text"
                  required
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-sm text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Role / Studio
                </label>
                <input
                  type="text"
                  value={authorRoleOrCompany}
                  onChange={(e) => setAuthorRoleOrCompany(e.target.value)}
                  placeholder="Founder / Game Producer"
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-sm text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Completed Game / Project Title *
              </label>
              <input
                type="text"
                required
                value={projectTitle}
                onChange={(e) => setProjectTitle(e.target.value)}
                placeholder="e.g. Solaris Command Prototype"
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-sm text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Written Review *
              </label>
              <textarea
                rows={4}
                required
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                placeholder="Share your experience with our design, development, and communication..."
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-sm text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Suggestions / Comments (Optional)
              </label>
              <input
                type="text"
                value={suggestions}
                onChange={(e) => setSuggestions(e.target.value)}
                placeholder="Any ideas for future improvements?"
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-sm text-slate-900 dark:text-white"
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Game Demo Link (Optional)
                </label>
                <input
                  type="url"
                  value={demoLink}
                  onChange={(e) => setDemoLink(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-xs text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Gameplay Video Link (Optional)
                </label>
                <input
                  type="url"
                  value={gameplayLink}
                  onChange={(e) => setGameplayLink(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-xs text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-dashed border-purple-500/40 text-xs cursor-pointer hover:border-cyan-400">
                <FileUp className="w-4 h-4 text-cyan-400" />
                {uploading ? 'Attaching...' : 'Attach Reference File (Optional)'}
                <input type="file" multiple onChange={handleUpload} className="hidden" />
              </label>
              {attachments.map((a) => (
                <div key={a.id} className="flex items-center justify-between text-[11px] mt-1.5">
                  <span className="truncate">
                    {a.name} ({formatBytes(a.size)})
                  </span>
                  <button
                    type="button"
                    onClick={() => setAttachments((p) => p.filter((x) => x.id !== a.id))}
                    className="text-rose-400"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <Button type="submit" className="w-full" loading={submitting}>
              Submit for Approval
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
};
