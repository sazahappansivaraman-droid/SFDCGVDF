import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, ExternalLink, HelpCircle, MessageCircle, Send } from 'lucide-react';
import {
  AGENCY_NAME,
  WHATSAPP_DISPLAY,
  WHATSAPP_NUMBER_RAW,
  buildWhatsAppUrl,
} from '../config/constants';
import { dataService } from '../services/dataService';
import { useToast } from '../contexts/ToastContext';
import { FaqItem } from '../types';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { ScrollReveal } from '../components/common/MotionEffects';
import { SeoHead } from '../components/common/SeoHead';

export const ContactPage: React.FC = () => {
  const { showToast } = useToast();
  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    dataService.getFaqs().then((list) => setFaqs(list.slice(0, 4)));
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !message.trim()) {
      showToast('Missing fields', 'Please fill out your name and message.', 'error');
      return;
    }
    const formatted = `Hi ${AGENCY_NAME}!\nName: ${name.trim()}\nPhone: ${
      phone.trim() || 'Not provided'
    }\nTopic: ${subject.trim() || 'General Enquiry'}\n\nMessage:\n${message.trim()}`;
    const url = buildWhatsAppUrl(formatted);
    window.open(url, '_blank', 'noopener,noreferrer');
    showToast('Opening WhatsApp', `Message prepared for ${WHATSAPP_DISPLAY}.`, 'success');
    setName('');
    setPhone('');
    setSubject('');
    setMessage('');
  };

  const directWaUrl = buildWhatsAppUrl(
    `Hi ${AGENCY_NAME}! I'd like to discuss a game development project.`
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-14">
      <SeoHead
        title="Contact Us on WhatsApp"
        description={`Contact NEXORA STUDIOS directly on WhatsApp (${WHATSAPP_DISPLAY}) to discuss custom 2D & 3D game development.`}
      />

      <div className="grid lg:grid-cols-12 gap-10">
        <ScrollReveal className="lg:col-span-5 space-y-6">
          <Badge variant="gold">Direct WhatsApp Contact</Badge>
          <h1 className="text-4xl font-display font-bold text-neutral-900 dark:text-amber-50">
            Let&apos;s Talk About Your Next Game
          </h1>
          <p className="text-sm text-neutral-600 dark:text-amber-100/75 leading-relaxed">
            Skip slow inbox queues. Message our studio directly on WhatsApp to discuss ideas,
            packages, timelines, or launch a full brief in our Consultation Centre.
          </p>

          <div className="nx-card p-6 space-y-5 border-[#D4AF37]/35">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/35 flex items-center justify-center text-emerald-400 shrink-0">
                <MessageCircle className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-mono uppercase text-[#D4AF37]">Studio WhatsApp</p>
                <a
                  href={directWaUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-lg font-display font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
                >
                  {WHATSAPP_DISPLAY} ({WHATSAPP_NUMBER_RAW})
                </a>
                <p className="text-[11px] text-neutral-500 dark:text-amber-100/55 mt-0.5">
                  Click to start an instant chat with our producers
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Clock className="w-5 h-5 text-[#FFD970] mt-0.5" />
              <div>
                <p className="text-xs font-mono uppercase text-neutral-500 dark:text-amber-100/55">
                  Studio Availability
                </p>
                <p className="text-xs text-neutral-600 dark:text-amber-100/75 mt-0.5">
                  Monday – Saturday · Fast response directly on WhatsApp
                </p>
              </div>
            </div>

            <div className="pt-2 space-y-2.5">
              <a href={directWaUrl} target="_blank" rel="noreferrer" className="block">
                <Button
                  variant="whatsapp"
                  className="w-full"
                  icon={<MessageCircle className="w-4 h-4" />}
                >
                  Chat on WhatsApp Now
                </Button>
              </a>
              <Link to="/consultation" className="block">
                <Button variant="outline" className="w-full">
                  Open Project Consultation Centre
                </Button>
              </Link>
            </div>
          </div>

          <div className="nx-card p-6 space-y-3">
            <h2 className="font-display font-bold text-sm text-neutral-900 dark:text-[#FFD970]">
              Explore More
            </h2>
            <div className="flex flex-wrap gap-2 text-xs">
              {[
                { label: '5 Pricing Packages', to: '/pricing' },
                { label: '3D Showcase', to: '/showcase' },
                { label: 'Feedback & Ratings', to: '/reviews' },
                { label: 'Dev Blog', to: '/blog' },
              ].map((link) => (
                <Link
                  key={link.label}
                  to={link.to}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-black/5 dark:bg-white/5 border border-[#D4AF37]/25 text-neutral-700 dark:text-amber-100 hover:border-[#FFD970]"
                >
                  {link.label}
                  <ExternalLink className="w-3 h-3" />
                </Link>
              ))}
            </div>
          </div>
        </ScrollReveal>

        <ScrollReveal delay={0.12} className="lg:col-span-7">
          <form onSubmit={handleSubmit} className="nx-card p-7 sm:p-8 space-y-5">
            <h2 className="font-display font-bold text-2xl text-neutral-900 dark:text-amber-50">
              Send a Quick WhatsApp Message
            </h2>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-neutral-700 dark:text-amber-100/80 mb-1.5">
                  Your Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
                  className="w-full px-4 py-2.5 rounded-xl bg-black/5 dark:bg-white/5 border border-[#D4AF37]/30 text-sm text-neutral-900 dark:text-amber-50 focus:outline-none focus:border-[#FFD970]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-neutral-700 dark:text-amber-100/80 mb-1.5">
                  Your Phone / WhatsApp (Optional)
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full px-4 py-2.5 rounded-xl bg-black/5 dark:bg-white/5 border border-[#D4AF37]/30 text-sm text-neutral-900 dark:text-amber-50 focus:outline-none focus:border-[#FFD970]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-neutral-700 dark:text-amber-100/80 mb-1.5">
                Subject / Selected Package
              </label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g. 3D Action & Mobile Studio Package"
                className="w-full px-4 py-2.5 rounded-xl bg-black/5 dark:bg-white/5 border border-[#D4AF37]/30 text-sm text-neutral-900 dark:text-amber-50 focus:outline-none focus:border-[#FFD970]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-neutral-700 dark:text-amber-100/80 mb-1.5">
                Message *
              </label>
              <textarea
                rows={5}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us about your game concept, target platform, and timeline..."
                className="w-full px-4 py-2.5 rounded-xl bg-black/5 dark:bg-white/5 border border-[#D4AF37]/30 text-sm text-neutral-900 dark:text-amber-50 focus:outline-none focus:border-[#FFD970]"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <Button type="submit" variant="whatsapp" icon={<Send className="w-4 h-4" />}>
                Send via WhatsApp ({WHATSAPP_DISPLAY})
              </Button>
              <span className="text-[11px] font-mono text-[#D4AF37]">
                Opens WhatsApp with your message pre-filled
              </span>
            </div>
          </form>
        </ScrollReveal>
      </div>

      {/* Quick FAQs */}
      <ScrollReveal className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-display font-bold text-neutral-900 dark:text-amber-50 flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-[#FFD970]" /> Quick Support Answers
          </h2>
          <Link to="/faq" className="text-xs font-semibold text-[#FFD970] hover:underline">
            View All FAQs
          </Link>
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          {faqs.map((f) => (
            <div key={f.id} className="nx-card p-5 space-y-1.5">
              <h3 className="font-display font-semibold text-sm text-neutral-900 dark:text-amber-50">
                {f.question}
              </h3>
              <p className="text-xs text-neutral-600 dark:text-amber-100/65 leading-relaxed">
                {f.answer}
              </p>
            </div>
          ))}
        </div>
      </ScrollReveal>
    </div>
  );
};
