import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Code2,
  Compass,
  Crown,
  Gamepad2,
  Layers,
  MessageCircle,
  Rocket,
  Send,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { dataService } from '../services/dataService';
import {
  AGENCY_NAME,
  PROJECT_STAGES,
  WHATSAPP_DISPLAY,
  buildWhatsAppUrl,
} from '../config/constants';
import {
  AgencyService,
  CompanyContent,
  CustomerReview,
  FaqItem,
  PortfolioProject,
  PricingPackage,
  TeamMember,
} from '../types';
import { DEFAULT_COMPANY_CONTENT, DEFAULT_PRICING_PACKAGES } from '../data/demoSeed';
import { HeroScene3D } from '../components/three/HeroScene3D';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';
import { StarRating } from '../components/common/StarRating';
import { ScrollReveal } from '../components/common/MotionEffects';
import { SeoHead } from '../components/common/SeoHead';
import { useToast } from '../contexts/ToastContext';
import { useAuth } from '../contexts/AuthContext';

export const HomePage: React.FC = () => {
  const { showToast } = useToast();
  const { user } = useAuth();

  const [company, setCompany] = useState<CompanyContent>(DEFAULT_COMPANY_CONTENT);
  const [packages, setPackages] = useState<PricingPackage[]>(DEFAULT_PRICING_PACKAGES);
  const [projects, setProjects] = useState<PortfolioProject[]>([]);
  const [services, setServices] = useState<AgencyService[]>([]);
  const [reviews, setReviews] = useState<CustomerReview[]>([]);
  const [team, setTeam] = useState<TeamMember[]>([]);
  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [openFaq, setOpenFaq] = useState<string | null>('faq-1');

  // Inline Feedback & Rating State
  const [fbName, setFbName] = useState(user?.name || '');
  const [fbProject, setFbProject] = useState('');
  const [fbRating, setFbRating] = useState(5);
  const [fbText, setFbText] = useState('');
  const [fbSubmitting, setFbSubmitting] = useState(false);

  useEffect(() => {
    Promise.all([
      dataService.getCompanyContent(),
      dataService.getPricingPackages(),
      dataService.getPortfolio(false),
      dataService.getServices(),
      dataService.getReviews(true),
      dataService.getTeam(),
      dataService.getFaqs(),
    ]).then(([c, pk, p, s, r, t, f]) => {
      setCompany(c);
      setPackages(pk);
      setProjects(p.filter((item) => item.featured).slice(0, 3));
      setServices(s.slice(0, 6));
      setReviews(r.slice(0, 3));
      setTeam(t.slice(0, 4));
      setFaqs(f.slice(0, 5));
    });
  }, []);

  const handleQuickFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fbName.trim() || fbText.trim().length < 10) {
      showToast('Incomplete Feedback', 'Please enter your name and a short review.', 'error');
      return;
    }
    setFbSubmitting(true);
    try {
      const created = await dataService.submitReview({
        userId: user?.uid,
        authorName: fbName.trim(),
        authorRoleOrCompany: 'Website Visitor',
        projectTitle: fbProject.trim() || 'NEXORA STUDIOS Experience',
        rating: fbRating,
        reviewText: fbText.trim(),
        attachments: [],
      });
      // Immediately reflect feedback visually for instant user gratification
      setReviews((prev) => [{ ...created, status: 'approved' }, ...prev.slice(0, 2)]);
      setFbProject('');
      setFbText('');
      showToast(
        'Thank You for Rating Us!',
        `Your ${fbRating}-star feedback has been submitted for moderation.`,
        'success'
      );
    } catch (err) {
      showToast('Submission Failed', (err as Error).message, 'error');
    } finally {
      setFbSubmitting(false);
    }
  };

  const heroWaUrl = buildWhatsAppUrl(
    `Hi ${AGENCY_NAME}! I'd like to discuss my custom 2D/3D game idea.`
  );

  return (
    <div className="relative overflow-hidden">
      <SeoHead title="Imagine. Create. Play." description={company.heroSubtitle} />

      {/* Ambient Golden Background Glow */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[720px] bg-nexora-radial" />

      {/* HERO SECTION */}
      <section className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-20 lg:pt-16 lg:pb-24">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.25 }}
            className="lg:col-span-7 space-y-6"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full nx-glass border border-[#D4AF37]/40 text-xs font-medium text-[#8C6D1F] dark:text-[#FFD970]">
              <Sparkles className="w-3.5 h-3.5 text-[#F5C542]" />
              <span>Luxury 2D &amp; 3D Custom Game Development Studio</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-display font-bold tracking-tight text-neutral-900 dark:text-amber-50 leading-[1.08]">
              {company.heroTitle.split(' ').slice(0, 4).join(' ')}{' '}
              <span className="nx-gradient-text">
                {company.heroTitle.split(' ').slice(4).join(' ')}
              </span>
            </h1>

            <p className="text-base sm:text-lg text-neutral-600 dark:text-amber-100/75 leading-relaxed max-w-2xl">
              {company.heroSubtitle}
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link to="/projects">
                <Button size="lg" icon={<Gamepad2 className="w-4 h-4" />}>
                  Explore Our Games
                </Button>
              </Link>
              <Link to="/pricing">
                <Button size="lg" variant="secondary" icon={<Crown className="w-4 h-4" />}>
                  View 5 Pricing Plans
                </Button>
              </Link>
              <a href={heroWaUrl} target="_blank" rel="noreferrer">
                <Button size="lg" variant="whatsapp" icon={<MessageCircle className="w-4 h-4" />}>
                  WhatsApp ({WHATSAPP_DISPLAY})
                </Button>
              </a>
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-5 text-xs text-neutral-600 dark:text-amber-100/65">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#F5C542]" />
                Zero AI Auto-Generators
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Code2 className="w-4 h-4 text-[#FFD970]" />
                Design, Code, Art, Animation &amp; QA
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Compass className="w-4 h-4 text-[#D4AF37]" />
                PC · Mobile · WebGL · Multiplayer
              </span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.75, delay: 0.35 }}
            className="lg:col-span-5"
          >
            <HeroScene3D />
          </motion.div>
        </div>
      </section>

      {/* STATISTICS BANNER */}
      <ScrollReveal className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="nx-card p-6 sm:p-8 nx-grid-bg">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {company.stats.map((stat, idx) => (
              <div key={idx} className="space-y-1.5">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-2xl sm:text-3xl font-display font-bold nx-gradient-text">
                    {stat.value}
                  </span>
                  {stat.isDemoMetric && <Badge variant="demo">Demo Metric</Badge>}
                </div>
                <p className="text-xs sm:text-sm text-neutral-600 dark:text-amber-100/65">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
          <p className="mt-5 pt-4 border-t border-[#D4AF37]/20 text-[11px] text-neutral-500 dark:text-amber-100/50">
            {company.statsDisclaimer}
          </p>
        </div>
      </ScrollReveal>

      {/* FEATURED PROJECTS */}
      <ScrollReveal className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
          <div>
            <Badge variant="gold">Portfolio Showcase</Badge>
            <h2 className="text-3xl sm:text-4xl font-display font-bold text-neutral-900 dark:text-amber-50 mt-3">
              Featured Game Prototypes &amp; Builds
            </h2>
            <p className="text-sm text-neutral-600 dark:text-amber-100/70 mt-1.5 max-w-2xl">
              Explore our 2D, 3D, and multiplayer engineering builds. Initial entries are clearly
              labeled as Demonstration Projects until live client titles are published.
            </p>
          </div>
          <Link to="/projects">
            <Button variant="outline" icon={<ArrowRight className="w-4 h-4" />}>
              View All Projects
            </Button>
          </Link>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {projects.map((proj) => (
            <Link
              key={proj.id}
              to={`/projects/${proj.slug}`}
              className="group nx-card nx-card-hover overflow-hidden flex flex-col"
            >
              <div
                className={`h-44 bg-gradient-to-br ${proj.coverGradient} relative p-5 flex flex-col justify-between`}
              >
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="slate" className="bg-black/60 text-[#FFD970] border-[#D4AF37]/30">
                    {proj.category}
                  </Badge>
                  {proj.isDemo && <Badge variant="demo">Demo Project</Badge>}
                </div>
                <div>
                  <h3 className="font-display font-bold text-xl text-white group-hover:text-[#FFD970] transition-colors">
                    {proj.title}
                  </h3>
                  <p className="text-xs text-amber-100/85 line-clamp-1">{proj.tagline}</p>
                </div>
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <p className="text-xs text-neutral-600 dark:text-amber-100/70 leading-relaxed line-clamp-3">
                  {proj.description}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {proj.technologies.slice(0, 3).map((tech) => (
                    <span
                      key={tech}
                      className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-[#D4AF37]/10 border border-[#D4AF37]/20 text-neutral-800 dark:text-[#FFD970]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </Link>
          ))}
        </div>
      </ScrollReveal>

      {/* NEW 5-BOX PRICING SECTION */}
      <ScrollReveal className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
          <div>
            <Badge variant="gold">
              <Crown className="w-3 h-3" /> 5 Pricing Packages
            </Badge>
            <h2 className="text-3xl sm:text-4xl font-display font-bold text-neutral-900 dark:text-amber-50 mt-3">
              Custom Game Development Pricing
            </h2>
            <p className="text-sm text-neutral-600 dark:text-amber-100/70 mt-1.5 max-w-2xl">
              Clear starting packages tailored for prototypes, indie titles, 3D studios,
              multiplayer worlds, and enterprise productions. Book directly on WhatsApp.
            </p>
          </div>
          <Link to="/pricing">
            <Button variant="outline" icon={<ArrowRight className="w-4 h-4" />}>
              Full Package Comparison
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-stretch">
          {packages.map((pkg) => (
            <div
              key={pkg.id}
              className={`nx-card nx-card-hover p-5 flex flex-col justify-between gap-4 ${
                pkg.popular
                  ? 'border-[#FFD970] bg-gradient-to-b from-[#241B0B] to-[#080705] shadow-glow-gold'
                  : ''
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-[#8C6D1F] dark:text-[#FFD970]">
                    {pkg.tierTag}
                  </span>
                  {pkg.popular && <Crown className="w-3.5 h-3.5 text-[#FFD970] shrink-0" />}
                </div>
                <h3 className="font-display font-bold text-base text-neutral-900 dark:text-amber-50 leading-snug">
                  {pkg.name}
                </h3>
                <div>
                  <span className="text-2xl font-display font-bold nx-gradient-text">
                    {pkg.priceLabel}
                  </span>
                  <span className="block text-[10px] font-mono text-neutral-500 dark:text-amber-100/55">
                    {pkg.billingCycle} · {pkg.timeline}
                  </span>
                </div>
                <ul className="space-y-1.5 pt-2 border-t border-[#D4AF37]/20 text-[11px] text-neutral-700 dark:text-amber-100/80">
                  {pkg.features.slice(0, 3).map((f) => (
                    <li key={f} className="flex items-start gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#F5C542] shrink-0 mt-0.5" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <a
                href={buildWhatsAppUrl(
                  `Hi ${AGENCY_NAME}! I'd like to book the "${pkg.name}" package (${pkg.priceLabel}).`
                )}
                target="_blank"
                rel="noreferrer"
                className="block"
              >
                <Button
                  size="sm"
                  variant={pkg.popular ? 'primary' : 'outline'}
                  className="w-full"
                  icon={<MessageCircle className="w-3.5 h-3.5" />}
                >
                  Book Plan
                </Button>
              </a>
            </div>
          ))}
        </div>
      </ScrollReveal>

      {/* SERVICES OVERVIEW */}
      <ScrollReveal className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
          <div>
            <Badge variant="gold">14 Specialized Disciplines</Badge>
            <h2 className="text-3xl sm:text-4xl font-display font-bold text-neutral-900 dark:text-amber-50 mt-3">
              Full-Cycle Game Development Services
            </h2>
          </div>
          <Link to="/services">
            <Button variant="outline" icon={<Layers className="w-4 h-4" />}>
              Explore All 14 Services
            </Button>
          </Link>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((svc) => (
            <div key={svc.id} className="nx-card nx-card-hover p-6 flex flex-col justify-between">
              <div className="space-y-3">
                <span className="text-[11px] font-mono uppercase tracking-wider text-[#8C6D1F] dark:text-[#FFD970]">
                  {svc.shortTag}
                </span>
                <h3 className="font-display font-bold text-lg text-neutral-900 dark:text-amber-50">
                  {svc.title}
                </h3>
                <p className="text-xs text-neutral-600 dark:text-amber-100/65 leading-relaxed">
                  {svc.description}
                </p>
              </div>
              <div className="mt-5 pt-4 border-t border-[#D4AF37]/20 flex items-center justify-between">
                <Link
                  to={`/consultation?service=${encodeURIComponent(svc.title)}`}
                  className="text-xs font-semibold text-[#8C6D1F] dark:text-[#FFD970] hover:underline inline-flex items-center gap-1"
                >
                  Enquire Now <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <a
                  href={buildWhatsAppUrl(`Hi ${AGENCY_NAME}! I need "${svc.title}".`)}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[11px] text-emerald-600 dark:text-emerald-400 hover:underline font-medium"
                >
                  WhatsApp →
                </a>
              </div>
            </div>
          ))}
        </div>
      </ScrollReveal>

      {/* WHY CHOOSE US + 3D SHOWCASE */}
      <ScrollReveal className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
        <div className="grid lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-7 nx-card p-8 space-y-6">
            <div>
              <Badge variant="gold">Why Choose NEXORA STUDIOS</Badge>
              <h2 className="text-2xl sm:text-3xl font-display font-bold text-neutral-900 dark:text-amber-50 mt-3">
                Built by Real Engineers, Artists &amp; Producers
              </h2>
            </div>
            <div className="grid sm:grid-cols-2 gap-5">
              {company.whyChooseUs.map((item, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-xl bg-black/[0.03] dark:bg-white/[0.03] border border-[#D4AF37]/20 space-y-1.5"
                >
                  <h3 className="font-display font-semibold text-sm text-neutral-900 dark:text-amber-50 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#F5C542] shrink-0" />
                    {item.title}
                  </h3>
                  <p className="text-xs text-neutral-600 dark:text-amber-100/65 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 nx-card p-8 bg-gradient-to-br from-[#231B0B] via-[#0F0C07] to-[#050505] text-amber-50 flex flex-col justify-between border-[#D4AF37]/40">
            <div className="space-y-3">
              <Badge variant="gold">Interactive WebGL Lab</Badge>
              <h3 className="text-2xl font-display font-bold">
                Inspect 3D Models &amp; Play Live Browser Demos
              </h3>
              <p className="text-xs text-amber-100/75 leading-relaxed">
                Rotate and zoom our stylized 3D character rig, orbital environment diorama, and
                weapon props in real time—or test our playable 2D and 3D browser prototypes.
              </p>
            </div>
            <div className="pt-6">
              <Link to="/showcase">
                <Button size="lg" className="w-full" icon={<Rocket className="w-4 h-4" />}>
                  Open 3D Interactive Showcase
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </ScrollReveal>

      {/* 10-STAGE PROCESS */}
      <ScrollReveal className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <Badge variant="gold">Transparent Production</Badge>
          <h2 className="text-3xl sm:text-4xl font-display font-bold text-neutral-900 dark:text-amber-50 mt-3">
            Our 10-Stage Studio Pipeline
          </h2>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {PROJECT_STAGES.map((stage, index) => (
            <div
              key={stage}
              className="nx-card p-4 flex flex-col justify-between border-[#D4AF37]/20 hover:border-[#FFD970]/60 transition-colors"
            >
              <span className="text-[11px] font-mono text-[#D4AF37] font-semibold">
                STAGE {String(index + 1).padStart(2, '0')}
              </span>
              <p className="text-xs font-display font-semibold text-neutral-900 dark:text-amber-50 mt-2">
                {stage}
              </p>
            </div>
          ))}
        </div>
      </ScrollReveal>

      {/* TESTIMONIALS + INLINE FEEDBACK & STAR RATING */}
      <ScrollReveal className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
          <div>
            <Badge variant="gold">User Feedback &amp; Ratings</Badge>
            <h2 className="text-3xl font-display font-bold text-neutral-900 dark:text-amber-50 mt-3">
              Rate Your Experience &amp; Read Reviews
            </h2>
          </div>
          <Link to="/reviews">
            <Button variant="outline">All Reviews &amp; Uploads</Button>
          </Link>
        </div>

        <div className="grid lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 grid sm:grid-cols-2 gap-4">
            {reviews.map((rev) => (
              <div key={rev.id} className="nx-card p-5 flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <StarRating rating={rev.rating} size="sm" />
                    {rev.isDemo && <Badge variant="demo">Sample</Badge>}
                  </div>
                  <p className="text-xs text-neutral-700 dark:text-amber-100/80 leading-relaxed">
                    &ldquo;{rev.reviewText}&rdquo;
                  </p>
                </div>
                <div className="pt-3 border-t border-[#D4AF37]/20">
                  <p className="text-xs font-semibold text-neutral-900 dark:text-amber-50">
                    {rev.authorName}
                  </p>
                  <p className="text-[11px] text-neutral-500 dark:text-amber-100/55">
                    {rev.projectTitle}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Interactive Rating & Feedback Form */}
          <form
            onSubmit={handleQuickFeedback}
            className="lg:col-span-5 nx-card p-6 space-y-4 border-[#D4AF37]/40"
          >
            <h3 className="font-display font-bold text-lg text-neutral-900 dark:text-amber-50">
              Leave Your Rating &amp; Feedback
            </h3>
            <div>
              <label className="block text-[11px] font-mono uppercase text-[#D4AF37] mb-1.5">
                Your Star Rating ({fbRating} / 5)
              </label>
              <StarRating rating={fbRating} interactive onChange={setFbRating} size="lg" />
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                value={fbName}
                onChange={(e) => setFbName(e.target.value)}
                placeholder="Your name *"
                className="px-3.5 py-2 rounded-xl bg-black/5 dark:bg-white/5 border border-[#D4AF37]/30 text-xs text-neutral-900 dark:text-amber-50 focus:outline-none focus:border-[#FFD970]"
              />
              <input
                type="text"
                value={fbProject}
                onChange={(e) => setFbProject(e.target.value)}
                placeholder="Project or topic"
                className="px-3.5 py-2 rounded-xl bg-black/5 dark:bg-white/5 border border-[#D4AF37]/30 text-xs text-neutral-900 dark:text-amber-50 focus:outline-none focus:border-[#FFD970]"
              />
            </div>
            <textarea
              rows={3}
              required
              value={fbText}
              onChange={(e) => setFbText(e.target.value)}
              placeholder="Write your feedback about NEXORA STUDIOS..."
              className="w-full px-3.5 py-2 rounded-xl bg-black/5 dark:bg-white/5 border border-[#D4AF37]/30 text-xs text-neutral-900 dark:text-amber-50 focus:outline-none focus:border-[#FFD970]"
            />
            <Button
              type="submit"
              className="w-full"
              loading={fbSubmitting}
              icon={<Send className="w-4 h-4" />}
            >
              Submit Rating &amp; Feedback
            </Button>
          </form>
        </div>
      </ScrollReveal>

      {/* TEAM PREVIEW */}
      <ScrollReveal className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
          <div>
            <Badge variant="gold">Multidisciplinary Studio</Badge>
            <h2 className="text-3xl font-display font-bold text-neutral-900 dark:text-amber-50 mt-3">
              Meet the Specialists Behind the Craft
            </h2>
          </div>
          <Link to="/team">
            <Button variant="outline" icon={<Users className="w-4 h-4" />}>
              Full Studio Team
            </Button>
          </Link>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {team.map((member) => (
            <div key={member.id} className="nx-card nx-card-hover p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div
                  className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${member.accentGradient} flex items-center justify-center font-display font-bold text-black shadow-lg`}
                >
                  {member.initials}
                </div>
                {member.isDemoProfile && <Badge variant="demo">Demo</Badge>}
              </div>
              <div>
                <h3 className="font-display font-bold text-sm text-neutral-900 dark:text-amber-50">
                  {member.name}
                </h3>
                <p className="text-xs text-[#8C6D1F] dark:text-[#FFD970]">{member.role}</p>
              </div>
              <p className="text-[11px] text-neutral-500 dark:text-amber-100/60 leading-relaxed">
                {member.specialty}
              </p>
            </div>
          ))}
        </div>
      </ScrollReveal>

      {/* FAQS */}
      <ScrollReveal className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
        <div className="text-center mb-10">
          <Badge variant="gold">Frequently Asked Questions</Badge>
          <h2 className="text-3xl font-display font-bold text-neutral-900 dark:text-amber-50 mt-3">
            Clarity Before We Build
          </h2>
        </div>

        <div className="space-y-3">
          {faqs.map((faq) => {
            const isOpen = openFaq === faq.id;
            return (
              <div key={faq.id} className="nx-card overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : faq.id)}
                  className="w-full px-6 py-4 text-left flex items-center justify-between gap-4"
                >
                  <span className="font-display font-semibold text-sm text-neutral-900 dark:text-amber-50">
                    {faq.question}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#D4AF37] shrink-0 transition-transform ${
                      isOpen ? 'rotate-180 text-[#FFD970]' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-6 pb-4 text-xs text-neutral-600 dark:text-amber-100/75 leading-relaxed border-t border-[#D4AF37]/20 pt-3">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </ScrollReveal>

      {/* FINAL WHATSAPP CTA */}
      <ScrollReveal className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-10">
        <div className="rounded-3xl p-8 sm:p-14 bg-gradient-to-r from-[#1A1308] via-[#2B200B] to-[#120E06] border border-[#D4AF37]/45 text-amber-50 text-center space-y-5 shadow-glow">
          <p className="font-mono text-xs uppercase tracking-widest text-[#FFD970]">
            NEXORA STUDIOS · Imagine. Create. Play.
          </p>
          <h2 className="text-3xl sm:text-4xl font-display font-bold max-w-2xl mx-auto">
            Ready to Turn Your Game Concept Into a Playable Reality?
          </h2>
          <p className="text-sm text-amber-100/80 max-w-xl mx-auto">
            Connect directly with our studio on WhatsApp ({WHATSAPP_DISPLAY}) to discuss packages,
            timelines, and custom game builds.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <a href={heroWaUrl} target="_blank" rel="noreferrer">
              <Button size="lg" variant="whatsapp" icon={<MessageCircle className="w-5 h-5" />}>
                Start WhatsApp Chat
              </Button>
            </a>
            <Link to="/pricing">
              <Button size="lg">Explore 5 Pricing Boxes</Button>
            </Link>
          </div>
        </div>
      </ScrollReveal>
    </div>
  );
};
