import React, { useEffect, useState } from 'react';
import { Shield } from 'lucide-react';
import { dataService } from '../services/dataService';
import { DEFAULT_COMPANY_CONTENT } from '../data/demoSeed';
import { CompanyContent } from '../types';
import { Badge } from '../components/common/Badge';
import { SeoHead } from '../components/common/SeoHead';

export const LegalPage: React.FC<{ docType: 'privacy' | 'terms' | 'cancellation' }> = ({
  docType,
}) => {
  const [company, setCompany] = useState<CompanyContent>(DEFAULT_COMPANY_CONTENT);

  useEffect(() => {
    dataService.getCompanyContent().then(setCompany);
  }, []);

  const meta = {
    privacy: { title: 'Privacy Policy', body: company.policies.privacy },
    terms: { title: 'Terms & Conditions', body: company.policies.terms },
    cancellation: { title: 'Cancellation & Refund Policy', body: company.policies.cancellation },
  }[docType];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-8">
      <SeoHead title={meta.title} />
      <div className="space-y-3">
        <Badge variant="slate">Legal &amp; Governance</Badge>
        <h1 className="text-3xl sm:text-4xl font-display font-bold text-slate-900 dark:text-white flex items-center gap-3">
          <Shield className="w-7 h-7 text-cyan-400" />
          {meta.title}
        </h1>
      </div>
      <div className="nx-card p-8 space-y-4 text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
        {meta.body}
      </div>
    </div>
  );
};
