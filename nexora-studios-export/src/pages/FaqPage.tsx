import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, HelpCircle } from 'lucide-react';
import { dataService } from '../services/dataService';
import { FaqItem } from '../types';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { SeoHead } from '../components/common/SeoHead';

export const FaqPage: React.FC = () => {
  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [openId, setOpenId] = useState<string | null>(null);

  useEffect(() => {
    dataService.getFaqs().then((list) => {
      setFaqs(list);
      if (list[0]) setOpenId(list[0].id);
    });
  }, []);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-10">
      <SeoHead title="FAQs & Help Centre" description="Frequently asked questions about NEXORA STUDIOS game development process, pricing, and memberships." />

      <div className="text-center space-y-3">
        <Badge variant="blue">Help Centre</Badge>
        <h1 className="text-4xl font-display font-bold text-slate-900 dark:text-white">
          Frequently Asked Questions
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Everything you need to know about commissioning a custom 2D or 3D game with NEXORA STUDIOS.
        </p>
      </div>

      <div className="space-y-3">
        {faqs.map((faq) => {
          const open = openId === faq.id;
          return (
            <div key={faq.id} className="nx-card overflow-hidden">
              <button
                type="button"
                onClick={() => setOpenId(open ? null : faq.id)}
                className="w-full px-6 py-4 text-left flex items-center justify-between gap-4"
              >
                <div>
                  <span className="text-[10px] font-mono uppercase text-purple-500 dark:text-cyan-400">
                    {faq.category}
                  </span>
                  <h2 className="font-display font-semibold text-sm sm:text-base text-slate-900 dark:text-white">
                    {faq.question}
                  </h2>
                </div>
                <ChevronDown
                  className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${
                    open ? 'rotate-180 text-cyan-400' : ''
                  }`}
                />
              </button>
              {open && (
                <div className="px-6 pb-5 pt-3 border-t border-slate-200 dark:border-white/10 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {faq.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="nx-card p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <HelpCircle className="w-5 h-5 text-cyan-400" />
          <div>
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              Still have questions?
            </p>
            <p className="text-xs text-slate-500">Reach out directly or start a consultation.</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Link to="/contact">
            <Button variant="outline" size="sm">Contact Us</Button>
          </Link>
          <Link to="/consultation">
            <Button size="sm">Consultation Centre</Button>
          </Link>
        </div>
      </div>
    </div>
  );
};
