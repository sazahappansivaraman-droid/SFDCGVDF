import React from 'react';
import { Link } from 'react-router-dom';
import { Gamepad2, MessageCircle, ArrowUpRight, ShieldCheck } from 'lucide-react';
import {
  AGENCY_NAME,
  AGENCY_TAGLINE,
  WHATSAPP_DISPLAY,
  buildWhatsAppUrl,
} from '../../config/constants';

export const Footer: React.FC = () => {
  const waUrl = buildWhatsAppUrl(
    `Hi ${AGENCY_NAME}! I'd like to enquire about your custom game development services.`
  );

  return (
    <footer className="border-t border-[#D4AF37]/25 bg-[#f0e8d4]/60 dark:bg-[#040403] mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#B8860B] via-[#FFD970] to-[#D4AF37] p-[1.5px]">
                <div className="w-full h-full rounded-[10.5px] bg-[#070604] flex items-center justify-center">
                  <Gamepad2 className="w-5 h-5 text-[#FFD970]" />
                </div>
              </div>
              <div>
                <span className="block font-display font-bold text-base tracking-wider text-neutral-900 dark:text-amber-50">
                  {AGENCY_NAME}
                </span>
                <span className="block text-[10px] font-mono uppercase tracking-widest text-[#8C6D1F] dark:text-[#FFD970]">
                  {AGENCY_TAGLINE}
                </span>
              </div>
            </Link>
            <p className="text-xs text-neutral-600 dark:text-amber-100/65 leading-relaxed">
              Custom 2D &amp; 3D game development agency. Every title is designed, programmed,
              animated, and tested personally by our studio specialists.
            </p>
            <a
              href={waUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 text-xs font-bold text-emerald-700 dark:text-emerald-400 hover:underline"
            >
              <MessageCircle className="w-4 h-4" />
              WhatsApp: {WHATSAPP_DISPLAY}
            </a>
          </div>

          <div>
            <h3 className="font-display font-semibold text-sm text-neutral-900 dark:text-[#FFD970] mb-4">
              Studio &amp; Capabilities
            </h3>
            <ul className="space-y-2.5 text-xs text-neutral-600 dark:text-amber-100/70">
              <li>
                <Link to="/projects" className="hover:text-[#FFD970]">
                  Portfolio &amp; Demo Builds
                </Link>
              </li>
              <li>
                <Link to="/services" className="hover:text-[#FFD970]">
                  14 Game Development Services
                </Link>
              </li>
              <li>
                <Link to="/showcase" className="hover:text-[#FFD970]">
                  Interactive 3D Showcase
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-[#FFD970]">
                  About NEXORA STUDIOS
                </Link>
              </li>
              <li>
                <Link to="/team" className="hover:text-[#FFD970]">
                  Meet Our Team
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display font-semibold text-sm text-neutral-900 dark:text-[#FFD970] mb-4">
              Packages &amp; Client Hub
            </h3>
            <ul className="space-y-2.5 text-xs text-neutral-600 dark:text-amber-100/70">
              <li>
                <Link to="/pricing" className="hover:text-[#FFD970]">
                  5 Pricing Packages
                </Link>
              </li>
              <li>
                <Link to="/consultation" className="hover:text-[#FFD970]">
                  Consultation Centre
                </Link>
              </li>
              <li>
                <Link to="/reviews" className="hover:text-[#FFD970]">
                  Feedback &amp; Star Ratings
                </Link>
              </li>
              <li>
                <Link to="/blog" className="hover:text-[#FFD970]">
                  Dev Updates &amp; Blog
                </Link>
              </li>
              <li>
                <Link to="/faq" className="hover:text-[#FFD970]">
                  FAQs &amp; Help Centre
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display font-semibold text-sm text-neutral-900 dark:text-[#FFD970] mb-4">
              Legal &amp; Security
            </h3>
            <ul className="space-y-2.5 text-xs text-neutral-600 dark:text-amber-100/70">
              <li>
                <Link to="/legal/privacy" className="hover:text-[#FFD970]">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/legal/terms" className="hover:text-[#FFD970]">
                  Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <Link to="/legal/cancellation" className="hover:text-[#FFD970]">
                  Cancellation &amp; Refund Policy
                </Link>
              </li>
              <li>
                <Link to="/admin/setup" className="inline-flex items-center gap-1 hover:text-[#FFD970]">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Admin Portal Setup
                </Link>
              </li>
            </ul>
            <a
              href={waUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#8C6D1F] dark:text-[#FFD970] hover:underline"
            >
              Chat on WhatsApp Now
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[#D4AF37]/20 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-neutral-500 dark:text-amber-100/50">
          <p>
            &copy; {new Date().getFullYear()} {AGENCY_NAME}. All rights reserved. WhatsApp:{' '}
            {WHATSAPP_DISPLAY}.
          </p>
          <p className="font-mono text-[#D4AF37]">Imagine. Create. Play.</p>
        </div>
      </div>
    </footer>
  );
};
