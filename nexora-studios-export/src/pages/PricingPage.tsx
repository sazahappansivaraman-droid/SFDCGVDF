import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Clock, Crown, MessageCircle, ShieldCheck, Sparkles } from 'lucide-react';
import { dataService } from '../services/dataService';
import { AGENCY_NAME, WHATSAPP_DISPLAY, buildWhatsAppUrl } from '../config/constants';
import { DEFAULT_PRICING_PACKAGES } from '../data/demoSeed';
import { PricingPackage } from '../types';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { ScrollReveal } from '../components/common/MotionEffects';
import { SeoHead } from '../components/common/SeoHead';

export const PricingPage: React.FC = () => {
  const [packages, setPackages] = useState<PricingPackage[]>(DEFAULT_PRICING_PACKAGES);

  useEffect(() => {
    dataService.getPricingPackages().then(setPackages);
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-12">
      <SeoHead
        title="Game Development Pricing Packages"
        description="Explore NEXORA STUDIOS 5 transparent custom game development pricing packages from 2D Prototypes to AAA-Grade Enterprise worlds."
      />

      <ScrollReveal className="text-center max-w-3xl mx-auto space-y-4">
        <Badge variant="gold">Transparent Studio Pricing</Badge>
        <h1 className="text-4xl sm:text-5xl font-display font-bold text-neutral-900 dark:text-amber-50">
          5 Custom Game Development <span className="nx-gradient-text">Pricing Packages</span>
        </h1>
        <p className="text-sm sm:text-base text-neutral-600 dark:text-amber-100/75 leading-relaxed">
          Clear, milestone-based packages tailored to your vision—from playable 2D vertical slices
          to full multiplayer &amp; enterprise 3D productions. Select any package to book directly
          on WhatsApp ({WHATSAPP_DISPLAY}).
        </p>
      </ScrollReveal>

      {/* 5 Pricing Boxes Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
        {packages.map((pkg, idx) => {
          const waUrl = buildWhatsAppUrl(
            `Hi ${AGENCY_NAME}! I'm interested in the "${pkg.name}" package (${pkg.priceLabel} ${pkg.billingCycle}, Est. ${pkg.timeline}). Let's discuss my game idea!`
          );
          return (
            <ScrollReveal
              key={pkg.id}
              delay={idx * 0.06}
              className={`h-full ${pkg.popular ? 'lg:scale-[1.03] z-10' : ''}`}
            >
              <article
                className={`nx-card nx-card-hover p-7 h-full flex flex-col justify-between gap-6 relative overflow-hidden ${
                  pkg.popular
                    ? 'border-[#FFD970] bg-gradient-to-b from-[#231B0B] via-[#0F0C07] to-[#070604] shadow-glow-gold'
                    : ''
                }`}
              >
                {pkg.popular && (
                  <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-[#B8860B] via-[#FFD970] to-[#D4AF37]" />
                )}

                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-2">
                    <Badge variant={pkg.popular ? 'gold' : 'slate'}>
                      {pkg.popular && <Crown className="w-3 h-3" />}
                      {pkg.tierTag}
                    </Badge>
                    <span className="inline-flex items-center gap-1 text-[11px] font-mono text-[#8C6D1F] dark:text-[#FFD970]/85">
                      <Clock className="w-3 h-3" /> {pkg.timeline}
                    </span>
                  </div>

                  <div>
                    <h2 className="font-display font-bold text-xl text-neutral-900 dark:text-amber-50">
                      {pkg.name}
                    </h2>
                    <div className="mt-2 flex items-baseline gap-2">
                      <span className="text-4xl font-display font-bold nx-gradient-text">
                        {pkg.priceLabel}
                      </span>
                      <span className="text-xs font-mono uppercase text-neutral-500 dark:text-amber-100/55">
                        {pkg.billingCycle}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-neutral-600 dark:text-amber-100/70 leading-relaxed">
                    {pkg.description}
                  </p>

                  <ul className="space-y-2.5 pt-4 border-t border-[#D4AF37]/20">
                    {pkg.features.map((feat) => (
                      <li
                        key={feat}
                        className="flex items-start gap-2.5 text-xs text-neutral-800 dark:text-amber-50/90"
                      >
                        <CheckCircle2 className="w-4 h-4 text-[#F5C542] shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2.5 pt-2">
                  <a href={waUrl} target="_blank" rel="noreferrer" className="block">
                    <Button
                      variant={pkg.popular ? 'primary' : 'whatsapp'}
                      className="w-full"
                      icon={<MessageCircle className="w-4 h-4" />}
                    >
                      Book via WhatsApp
                    </Button>
                  </a>
                  <Link
                    to={`/consultation?service=${encodeURIComponent(pkg.name)}`}
                    className="block"
                  >
                    <Button variant="outline" size="sm" className="w-full">
                      Customize This Package
                    </Button>
                  </Link>
                </div>
              </article>
            </ScrollReveal>
          );
        })}

        {/* 6th Complementary Custom Quote Card to balance the 3x2 grid gracefully */}
        <ScrollReveal delay={0.32} className="h-full">
          <article className="nx-card p-7 h-full flex flex-col justify-between gap-6 border-dashed border-[#D4AF37]/45 bg-gradient-to-br from-[#19140B] via-[#0C0A06] to-[#050505]">
            <div className="space-y-4">
              <Badge variant="gold">
                <Sparkles className="w-3 h-3" /> Need Something Unique?
              </Badge>
              <h2 className="font-display font-bold text-2xl text-amber-50">
                Custom Scope &amp; Add-On Quote
              </h2>
              <p className="text-xs text-amber-100/70 leading-relaxed">
                Only need 3D character modelling, animation rigs, bug fixing, UI/UX redesign, or
                porting? Message us your exact needs on WhatsApp for a tailored milestone estimate.
              </p>
              <ul className="space-y-2 text-xs text-amber-100/80 pt-3 border-t border-[#D4AF37]/20">
                <li className="flex items-start gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#FFD970] shrink-0 mt-0.5" />
                  <span>Full IP &amp; source code ownership options</span>
                </li>
                <li className="flex items-start gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#FFD970] shrink-0 mt-0.5" />
                  <span>Flexible milestone-based payment schedules</span>
                </li>
              </ul>
            </div>
            <div className="space-y-2.5">
              <a
                href={buildWhatsAppUrl(
                  `Hi ${AGENCY_NAME}! I need a custom game development or add-on quote.`
                )}
                target="_blank"
                rel="noreferrer"
                className="block"
              >
                <Button className="w-full" icon={<MessageCircle className="w-4 h-4" />}>
                  Request Custom Quote on WhatsApp
                </Button>
              </a>
              <Link to="/consultation" className="block">
                <Button variant="outline" size="sm" className="w-full">
                  Open Consultation Centre
                </Button>
              </Link>
            </div>
          </article>
        </ScrollReveal>
      </div>
    </div>
  );
};
