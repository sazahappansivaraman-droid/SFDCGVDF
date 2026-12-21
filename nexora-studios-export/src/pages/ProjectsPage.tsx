import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Gamepad2, Search } from 'lucide-react';
import { dataService } from '../services/dataService';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { PortfolioProject } from '../types';
import { Badge } from '../components/common/Badge';
import { EmptyState } from '../components/common/LoadingScreen';
import { SeoHead } from '../components/common/SeoHead';

const CATEGORIES = ['All', '2D Game', '3D Game', 'Mobile', 'PC', 'Browser', 'Multiplayer'] as const;

export const ProjectsPage: React.FC = () => {
  const { user, toggleSavedProject } = useAuth();
  const { showToast } = useToast();
  const [projects, setProjects] = useState<PortfolioProject[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    dataService.getPortfolio(false).then(setProjects);
  }, []);

  const filtered = projects.filter((proj) => {
    const catMatch = selectedCategory === 'All' || proj.category === selectedCategory;
    const q = searchQuery.trim().toLowerCase();
    const textMatch =
      !q ||
      proj.title.toLowerCase().includes(q) ||
      proj.description.toLowerCase().includes(q) ||
      proj.technologies.some((t) => t.toLowerCase().includes(q)) ||
      proj.platforms.some((pl) => pl.toLowerCase().includes(q));
    return catMatch && textMatch;
  });

  const handleToggleSave = async (e: React.MouseEvent, proj: PortfolioProject) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      showToast('Sign in required', 'Sign in to save favourite projects to your dashboard.', 'info');
      return;
    }
    await toggleSavedProject(proj.id);
    const saved = user.savedProjects.includes(proj.id);
    showToast(
      saved ? 'Removed from Favourites' : 'Saved to Favourites',
      proj.title,
      'success'
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-10">
      <SeoHead
        title="Projects & Portfolio"
        description="Explore NEXORA STUDIOS 2D and 3D game portfolio, including interactive WebGL & HTML5 demonstration projects."
      />

      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-3 max-w-2xl">
          <Badge variant="blue">Our Portfolio</Badge>
          <h1 className="text-4xl font-display font-bold text-slate-900 dark:text-white">
            2D &amp; 3D Game Showcase
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Browse completed engineering builds and studio prototypes. Initial showcase items are
            explicitly tagged as <strong>Demonstration Projects</strong> until administrators publish
            cleared client productions.
          </p>
        </div>

        <div className="relative w-full lg:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter by title, tech, platform..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white dark:bg-white/5 border border-slate-300 dark:border-white/10 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-cyan-400"
          />
        </div>
      </div>

      {/* Categories */}
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              selectedCategory === cat
                ? 'bg-gradient-to-r from-purple-600 to-cyan-500 text-white shadow-glow'
                : 'bg-slate-200/70 dark:bg-white/5 text-slate-700 dark:text-slate-300 hover:bg-purple-500/15'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Gamepad2 className="w-6 h-6" />}
          title="No matching projects"
          description="Try clearing your search filter or switching to another game category."
        />
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((proj) => {
            const isSaved = Boolean(user?.savedProjects.includes(proj.id));
            return (
              <Link
                key={proj.id}
                to={`/projects/${proj.slug}`}
                className="group nx-card nx-card-hover overflow-hidden flex flex-col"
              >
                <div
                  className={`h-48 bg-gradient-to-br ${proj.coverGradient} p-5 flex flex-col justify-between relative`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap gap-1.5">
                      <Badge variant="slate" className="bg-black/50 text-white border-white/20">
                        {proj.category}
                      </Badge>
                      {proj.featured && <Badge variant="purple">Featured</Badge>}
                    </div>
                    <button
                      type="button"
                      onClick={(e) => handleToggleSave(e, proj)}
                      aria-label={isSaved ? 'Remove from saved' : 'Save project'}
                      className={`p-2 rounded-lg backdrop-blur border transition-colors ${
                        isSaved
                          ? 'bg-cyan-500 text-slate-950 border-cyan-300'
                          : 'bg-black/40 text-white border-white/20 hover:bg-black/60'
                      }`}
                    >
                      <Bookmark className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div>
                    {proj.isDemo && (
                      <span className="inline-block mb-1.5 px-2 py-0.5 rounded bg-amber-400/20 border border-amber-300/40 text-[10px] font-mono uppercase tracking-wider text-amber-200">
                        Demonstration Project
                      </span>
                    )}
                    <h2 className="font-display font-bold text-xl text-white group-hover:text-cyan-200 transition-colors">
                      {proj.title}
                    </h2>
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <p className="text-xs font-medium text-purple-600 dark:text-cyan-300">
                      {proj.tagline}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3">
                      {proj.description}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-2 border-t border-slate-200 dark:border-white/10">
                    {proj.technologies.slice(0, 3).map((t) => (
                      <span
                        key={t}
                        className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-slate-300"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
};
