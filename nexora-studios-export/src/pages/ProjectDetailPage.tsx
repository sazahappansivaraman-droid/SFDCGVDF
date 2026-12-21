import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bookmark,
  Calendar,
  CheckCircle2,
  Cpu,
  MonitorSmartphone,
  Play,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { dataService } from '../services/dataService';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { PortfolioProject } from '../types';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { LoadingScreen, EmptyState } from '../components/common/LoadingScreen';
import { NeonPulseMiniGame, OrbitalNexusMiniGame } from '../components/three/PlayableMiniDemos';
import { SeoHead } from '../components/common/SeoHead';

export const ProjectDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { user, toggleSavedProject, recordRecentlyViewed } = useAuth();
  const { showToast } = useToast();

  const [project, setProject] = useState<PortfolioProject | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    dataService.getPortfolio(false).then((list) => {
      const found = list.find((p) => p.slug === slug) || null;
      setProject(found);
      setLoading(false);
      if (found && user) {
        recordRecentlyViewed(found.id).catch(() => {});
      }
    });
  }, [slug]); // eslint-disable-line react-hooks/exhaustive-deps

  if (loading) return <LoadingScreen message="Loading project details..." />;
  if (!project) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20">
        <EmptyState
          icon={<Sparkles className="w-6 h-6" />}
          title="Project Not Found"
          description="This portfolio entry may have been unpublished or moved."
          action={
            <Link to="/projects">
              <Button>Back to Portfolio</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const isSaved = Boolean(user?.savedProjects.includes(project.id));

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <SeoHead title={project.title} description={project.description} />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          to="/projects"
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-cyan-400"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Portfolio
        </Link>

        <div className="flex items-center gap-2.5">
          <Button
            variant="outline"
            size="sm"
            icon={<Bookmark className="w-3.5 h-3.5" />}
            onClick={async () => {
              if (!user) {
                showToast('Sign in required', 'Sign in to bookmark projects.', 'info');
                return;
              }
              await toggleSavedProject(project.id);
              showToast(
                isSaved ? 'Removed from Favourites' : 'Project Saved',
                project.title,
                'success'
              );
            }}
          >
            {isSaved ? 'Saved' : 'Save Project'}
          </Button>
          <Link to={`/consultation?reference=${encodeURIComponent(project.title)}`}>
            <Button size="sm">Build Similar Game</Button>
          </Link>
        </div>
      </div>

      {/* Hero Banner */}
      <div
        className={`rounded-3xl p-8 sm:p-12 bg-gradient-to-br ${project.coverGradient} text-white space-y-4 shadow-2xl`}
      >
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="slate" className="bg-black/45 text-white border-white/25">
            {project.category}
          </Badge>
          {project.isDemo && <Badge variant="demo">Demonstration Project</Badge>}
          <span className="inline-flex items-center gap-1.5 text-xs font-mono text-white/85 ml-auto">
            <Calendar className="w-3.5 h-3.5" /> {project.completionDate}
          </span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-display font-bold">{project.title}</h1>
        <p className="text-sm sm:text-base text-white/90 max-w-3xl leading-relaxed">
          {project.description}
        </p>
      </div>

      {/* Metadata Grid */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="nx-card p-6 space-y-3">
          <h2 className="font-display font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
            <Cpu className="w-4 h-4 text-cyan-400" />
            Technologies &amp; Pipeline
          </h2>
          <div className="flex flex-wrap gap-2">
            {project.technologies.map((tech) => (
              <span
                key={tech}
                className="px-3 py-1 rounded-lg text-xs font-mono bg-purple-500/10 border border-purple-500/25 text-purple-700 dark:text-purple-200"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>

        <div className="nx-card p-6 space-y-3">
          <h2 className="font-display font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
            <MonitorSmartphone className="w-4 h-4 text-purple-400" />
            Supported Platforms
          </h2>
          <div className="flex flex-wrap gap-2">
            {project.platforms.map((plat) => (
              <span
                key={plat}
                className="px-3 py-1 rounded-lg text-xs font-medium bg-cyan-500/10 border border-cyan-500/25 text-cyan-700 dark:text-cyan-200"
              >
                {plat}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Screenshots Gallery */}
      <section className="space-y-4">
        <h2 className="text-2xl font-display font-bold text-slate-900 dark:text-white">
          Visual Showcase &amp; Captures
        </h2>
        <div className="grid md:grid-cols-3 gap-5">
          {project.screenshots.map((shot, idx) => (
            <div key={idx} className="nx-card overflow-hidden">
              <div
                className={`h-44 bg-gradient-to-br ${shot.gradient} flex items-center justify-center p-4 relative`}
              >
                {shot.imageUrl ? (
                  <img
                    src={shot.imageUrl}
                    alt={shot.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="font-mono text-xs text-white/80 px-3 py-1 rounded-full bg-black/40 border border-white/15">
                    Scene Capture #{idx + 1}
                  </span>
                )}
              </div>
              <div className="p-4">
                <h3 className="font-display font-semibold text-sm text-slate-900 dark:text-white">
                  {shot.title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">{shot.caption}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Playable Browser Build or Gameplay Video */}
      {(project.playableDemoId || project.videoUrl || project.playableBuildUrl) && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-display font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Play className="w-5 h-5 text-cyan-400" />
              Interactive Browser Demo &amp; Gameplay
            </h2>
            {project.playableBuildUrl && (
              <a
                href={project.playableBuildUrl}
                target="_blank"
                rel="noreferrer"
                className="text-xs font-semibold text-cyan-400 hover:underline"
              >
                Open External Build
              </a>
            )}
          </div>
          {project.playableDemoId === 'neon-pulse' && <NeonPulseMiniGame />}
          {project.playableDemoId === 'orbital-nexus' && <OrbitalNexusMiniGame />}
          {project.videoUrl && (
            <div className="nx-card p-4">
              <video src={project.videoUrl} controls className="w-full rounded-xl max-h-96" />
            </div>
          )}
        </section>
      )}

      {/* Process, Challenges, Results */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="nx-card p-6 space-y-3">
          <h3 className="font-display font-bold text-lg text-slate-900 dark:text-white">
            Development Process
          </h3>
          <ul className="space-y-2.5">
            {project.process.map((step, i) => (
              <li
                key={i}
                className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-300"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>{step}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="nx-card p-6 space-y-3">
          <h3 className="font-display font-bold text-lg text-slate-900 dark:text-white flex items-center gap-2">
            <Wrench className="w-4 h-4 text-amber-400" />
            Engineering Challenges
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            {project.challenges}
          </p>
        </div>

        <div className="nx-card p-6 space-y-3">
          <h3 className="font-display font-bold text-lg text-slate-900 dark:text-white">
            Final Results &amp; Outcomes
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            {project.results}
          </p>
          <div className="pt-3">
            <Link to={`/consultation?reference=${encodeURIComponent(project.title)}`}>
              <Button className="w-full">Request a Custom Consultation</Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
