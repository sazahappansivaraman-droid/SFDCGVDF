import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, Compass, Eye, HeartHandshake, ShieldCheck, Sparkles } from 'lucide-react';
import { dataService } from '../services/dataService';
import { CompanyContent } from '../types';
import { DEFAULT_COMPANY_CONTENT } from '../data/demoSeed';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { SeoHead } from '../components/common/SeoHead';

export const AboutPage: React.FC = () => {
  const [company, setCompany] = useState<CompanyContent>(DEFAULT_COMPANY_CONTENT);

  useEffect(() => {
    dataService.getCompanyContent().then(setCompany);
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-16">
      <SeoHead
        title="About Us"
        description="Learn about NEXORA STUDIOS—our mission, vision, values, custom 2D & 3D engineering philosophy, and why clients partner with us."
      />

      <section className="max-w-3xl space-y-4">
        <Badge variant="purple">About {company.agencyName}</Badge>
        <h1 className="text-4xl sm:text-5xl font-display font-bold text-slate-900 dark:text-white">
          Craft-Driven Custom Game Development.{' '}
          <span className="nx-gradient-text">{company.tagline}</span>
        </h1>
        <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          {company.introText}
        </p>
      </section>

      <section className="grid md:grid-cols-3 gap-6">
        <div className="nx-card p-7 space-y-3">
          <div className="w-11 h-11 rounded-xl bg-purple-500/15 flex items-center justify-center text-purple-400">
            <Compass className="w-5 h-5" />
          </div>
          <h2 className="font-display font-bold text-xl text-slate-900 dark:text-white">
            Our Mission
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {company.mission}
          </p>
        </div>

        <div className="nx-card p-7 space-y-3">
          <div className="w-11 h-11 rounded-xl bg-cyan-500/15 flex items-center justify-center text-cyan-400">
            <Eye className="w-5 h-5" />
          </div>
          <h2 className="font-display font-bold text-xl text-slate-900 dark:text-white">
            Our Vision
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {company.vision}
          </p>
        </div>

        <div className="nx-card p-7 space-y-3">
          <div className="w-11 h-11 rounded-xl bg-fuchsia-500/15 flex items-center justify-center text-fuchsia-400">
            <Sparkles className="w-5 h-5" />
          </div>
          <h2 className="font-display font-bold text-xl text-slate-900 dark:text-white">
            Development Philosophy
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {company.philosophy}
          </p>
        </div>
      </section>

      <section className="space-y-6">
        <div>
          <Badge variant="blue">Core Values</Badge>
          <h2 className="text-3xl font-display font-bold text-slate-900 dark:text-white mt-2">
            What Guides Every Milestone
          </h2>
        </div>
        <div className="grid sm:grid-cols-2 gap-6">
          {company.values.map((val, idx) => (
            <div key={idx} className="nx-card p-6 flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/25 flex items-center justify-center shrink-0 text-cyan-400">
                <HeartHandshake className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
                  {val.title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                  {val.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="grid lg:grid-cols-2 gap-8">
        <div className="nx-card p-7 space-y-4">
          <h2 className="font-display font-bold text-2xl text-slate-900 dark:text-white flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-400" />
            Studio Capabilities &amp; Achievements
          </h2>
          <ul className="space-y-3">
            {company.achievements.map((item, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2.5 text-sm text-slate-600 dark:text-slate-300"
              >
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-1" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="nx-card p-7 space-y-4 bg-gradient-to-br from-purple-950/30 to-cyan-950/20">
          <h2 className="font-display font-bold text-2xl text-slate-900 dark:text-white">
            Why Clients Choose {company.agencyName}
          </h2>
          <div className="space-y-3">
            {company.whyChooseUs.map((item, idx) => (
              <div key={idx} className="p-3.5 rounded-xl bg-white/60 dark:bg-white/5 border border-slate-200 dark:border-white/10">
                <p className="font-semibold text-sm text-slate-900 dark:text-white">
                  {item.title}
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
          <div className="pt-2 flex flex-wrap gap-3">
            <Link to="/consultation">
              <Button>Book a Consultation</Button>
            </Link>
            <Link to="/projects">
              <Button variant="outline">Browse Portfolio</Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
