import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Box,
  CheckCircle2,
  Gamepad2,
  Globe,
  Layers,
  Layout,
  Monitor,
  Mountain,
  ShieldCheck,
  Sliders,
  Smartphone,
  Sparkles,
  UserCheck,
  Users,
  Wrench,
} from 'lucide-react';
import { dataService } from '../services/dataService';
import { AgencyService } from '../types';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { SeoHead } from '../components/common/SeoHead';

const ICON_MAP: Record<string, React.ReactNode> = {
  Gamepad2: <Gamepad2 className="w-5 h-5" />,
  Box: <Box className="w-5 h-5" />,
  Smartphone: <Smartphone className="w-5 h-5" />,
  Monitor: <Monitor className="w-5 h-5" />,
  Globe: <Globe className="w-5 h-5" />,
  Users: <Users className="w-5 h-5" />,
  Layout: <Layout className="w-5 h-5" />,
  UserCheck: <UserCheck className="w-5 h-5" />,
  Sparkles: <Sparkles className="w-5 h-5" />,
  Mountain: <Mountain className="w-5 h-5" />,
  ShieldCheck: <ShieldCheck className="w-5 h-5" />,
  Wrench: <Wrench className="w-5 h-5" />,
  Sliders: <Sliders className="w-5 h-5" />,
  Layers: <Layers className="w-5 h-5" />,
};

export const ServicesPage: React.FC = () => {
  const [services, setServices] = useState<AgencyService[]>([]);

  useEffect(() => {
    dataService.getServices().then(setServices);
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-12">
      <SeoHead
        title="Our Services"
        description="Explore NEXORA STUDIOS 14 game development services: 2D, 3D, Mobile, PC, Browser, Multiplayer, UI/UX, Character Modelling, 3D Animation, Environment Design, QA, Bug Fixing, Customisation, and Cross-Platform."
      />

      <div className="max-w-3xl space-y-4">
        <Badge variant="purple">14 Dedicated Studio Capabilities</Badge>
        <h1 className="text-4xl sm:text-5xl font-display font-bold text-slate-900 dark:text-white">
          End-to-End Custom Game Development
        </h1>
        <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          Whether you need a complete commercial game built from concept to launch or specialized
          3D art, animation, multiplayer netcode, and QA stabilization—every project is executed by
          our in-house specialists.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {services.map((svc) => (
          <section
            key={svc.id}
            id={svc.slug}
            className="nx-card nx-card-hover p-7 flex flex-col justify-between gap-6"
          >
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-purple-600/20 to-cyan-500/20 border border-purple-500/30 flex items-center justify-center text-cyan-400">
                  {ICON_MAP[svc.iconName] || <Gamepad2 className="w-5 h-5" />}
                </div>
                <span className="text-[11px] font-mono uppercase tracking-wider text-purple-600 dark:text-cyan-300">
                  {svc.shortTag}
                </span>
              </div>

              <div>
                <h2 className="font-display font-bold text-xl text-slate-900 dark:text-white">
                  {svc.title}
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
                  {svc.description}
                </p>
              </div>

              <div className="space-y-2 pt-2">
                <p className="text-[11px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Key Benefits
                </p>
                <ul className="space-y-1.5">
                  {svc.benefits.map((b, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {svc.deliverables.map((d) => (
                  <span
                    key={d}
                    className="text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-white/10"
                  >
                    {d}
                  </span>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 dark:border-white/10 flex items-center justify-between gap-3">
              <Link to={`/consultation?service=${encodeURIComponent(svc.title)}`} className="w-full">
                <Button className="w-full" icon={<ArrowRight className="w-4 h-4" />}>
                  Enquire About {svc.title}
                </Button>
              </Link>
            </div>
          </section>
        ))}
      </div>
    </div>
  );
};
