import React, { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Bell,
  ChevronDown,
  Gamepad2,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageCircle,
  Moon,
  Search,
  Shield,
  Sun,
  User as UserIcon,
  X,
} from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import { dataService } from '../../services/dataService';
import {
  AGENCY_NAME,
  AGENCY_TAGLINE,
  WHATSAPP_DISPLAY,
  buildWhatsAppUrl,
} from '../../config/constants';
import { AppNotification, PortfolioProject } from '../../types';
import { Modal } from '../common/Modal';

export const Navbar: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [projects, setProjects] = useState<PortfolioProject[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    dataService.getPortfolio(false).then(setProjects).catch(() => {});
  }, []);

  useEffect(() => {
    if (!user) {
      setUnreadCount(0);
      return;
    }
    dataService
      .getNotifications(user.uid)
      .then((list: AppNotification[]) => setUnreadCount(list.filter((n) => !n.read).length))
      .catch(() => {});
  }, [user]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const navItems = [
    { to: '/projects', label: 'Projects' },
    { to: '/services', label: 'Services' },
    { to: '/showcase', label: '3D Showcase' },
    { to: '/pricing', label: 'Pricing' },
    { to: '/about', label: 'About' },
    { to: '/team', label: 'Team' },
    { to: '/reviews', label: 'Feedback' },
    { to: '/contact', label: 'Contact' },
  ];

  const filteredProjects = projects.filter((p) => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return true;
    return (
      p.title.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.technologies.some((t) => t.toLowerCase().includes(q))
    );
  });

  const handleLogout = async () => {
    setUserMenuOpen(false);
    await logout();
    navigate('/');
  };

  const quickWaUrl = buildWhatsAppUrl(
    `Hi ${AGENCY_NAME}! I'd like to discuss a custom 2D/3D game project.`
  );

  return (
    <>
      <header className="sticky top-0 z-50 nx-glass border-b border-[#D4AF37]/25">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Brand */}
          <Link to="/" className="flex items-center gap-2.5 group shrink-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#B8860B] via-[#FFD970] to-[#D4AF37] p-[1.5px] shadow-glow">
              <div className="w-full h-full rounded-[10.5px] bg-[#070604] flex items-center justify-center">
                <Gamepad2 className="w-5 h-5 text-[#FFD970] group-hover:scale-110 transition-transform" />
              </div>
            </div>
            <div className="leading-tight">
              <span className="block font-display font-bold text-sm sm:text-base tracking-wider text-neutral-900 dark:text-[#FEF7E6]">
                {AGENCY_NAME}
              </span>
              <span className="block text-[10px] font-mono tracking-widest uppercase text-[#8C6D1F] dark:text-[#FFD970]">
                {AGENCY_TAGLINE}
              </span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-1" aria-label="Main navigation">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    isActive
                      ? 'bg-[#D4AF37]/20 text-[#7A5D14] dark:text-[#FFD970] border border-[#D4AF37]/45'
                      : 'text-neutral-700 dark:text-amber-100/75 hover:text-neutral-950 dark:hover:text-[#FFD970] hover:bg-[#D4AF37]/10'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search games and technologies"
              className="p-2 rounded-lg text-neutral-700 dark:text-amber-100/80 hover:bg-[#D4AF37]/15 transition-colors"
              title="Search Portfolio (Ctrl+K)"
            >
              <Search className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
              className="p-2 rounded-lg text-neutral-700 dark:text-[#FFD970] hover:bg-[#D4AF37]/15 transition-colors"
              title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-[#FFD970]" />
              ) : (
                <Moon className="w-4 h-4 text-[#8C6D1F]" />
              )}
            </button>

            <a
              href={quickWaUrl}
              target="_blank"
              rel="noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-[#B8860B] via-[#D4AF37] to-[#F5C542] text-black shadow-glow hover:brightness-110 transition-all"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              WhatsApp
            </a>

            {user ? (
              <div className="relative flex items-center gap-1.5">
                <Link
                  to="/dashboard/notifications"
                  aria-label="Notifications"
                  className="relative p-2 rounded-lg text-neutral-700 dark:text-amber-100/80 hover:bg-[#D4AF37]/15 transition-colors"
                >
                  <Bell className="w-4 h-4" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-[#FFD970]" />
                  )}
                </Link>

                <button
                  type="button"
                  onClick={() => setUserMenuOpen((v) => !v)}
                  className="flex items-center gap-2 pl-2 pr-2.5 py-1.5 rounded-xl border border-[#D4AF37]/30 bg-white/70 dark:bg-white/5 hover:border-[#FFD970] transition-colors"
                >
                  <div className="w-6 h-6 rounded-lg bg-gradient-to-tr from-[#B8860B] to-[#FFD970] text-black text-xs font-bold flex items-center justify-center">
                    {user.name.slice(0, 1).toUpperCase()}
                  </div>
                  <span className="hidden md:inline text-xs font-medium text-neutral-800 dark:text-amber-50 max-w-[100px] truncate">
                    {user.name}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-[#D4AF37]" />
                </button>

                {userMenuOpen && (
                  <div
                    className="absolute right-0 top-12 w-56 nx-card shadow-2xl p-2 z-50 border border-[#D4AF37]/30"
                    onMouseLeave={() => setUserMenuOpen(false)}
                  >
                    <div className="px-3 py-2 border-b border-[#D4AF37]/20 mb-1">
                      <p className="text-xs font-semibold text-neutral-900 dark:text-amber-50 truncate">
                        {user.name}
                      </p>
                      <p className="text-[11px] text-[#8C6D1F] dark:text-[#FFD970]/80 truncate">
                        {user.role.toUpperCase()} ACCOUNT
                      </p>
                    </div>
                    <Link
                      to="/dashboard"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 text-xs rounded-lg text-neutral-700 dark:text-amber-100 hover:bg-[#D4AF37]/15"
                    >
                      <LayoutDashboard className="w-3.5 h-3.5 text-[#FFD970]" />
                      Client Dashboard
                    </Link>
                    {user.role === 'admin' && (
                      <Link
                        to="/admin"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2 px-3 py-2 text-xs rounded-lg text-[#8C6D1F] dark:text-[#FFD970] hover:bg-[#D4AF37]/15 font-semibold"
                      >
                        <Shield className="w-3.5 h-3.5" />
                        Admin Dashboard
                      </Link>
                    )}
                    <Link
                      to="/dashboard/settings"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 text-xs rounded-lg text-neutral-700 dark:text-amber-100 hover:bg-[#D4AF37]/15"
                    >
                      <UserIcon className="w-3.5 h-3.5 text-[#D4AF37]" />
                      Account Settings
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2 px-3 py-2 text-xs rounded-lg text-rose-400 hover:bg-rose-500/10 mt-1"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/auth"
                className="px-3.5 py-2 rounded-xl text-xs font-semibold border border-[#D4AF37]/40 text-neutral-900 dark:text-[#FFD970] hover:bg-[#D4AF37]/15 transition-colors"
              >
                Sign In
              </Link>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle mobile menu"
              className="lg:hidden p-2 rounded-lg text-neutral-800 dark:text-[#FFD970] hover:bg-[#D4AF37]/15"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-[#D4AF37]/20 px-4 py-4 space-y-2 bg-[#faf6eb]/95 dark:bg-[#080705]/95 backdrop-blur-xl">
            <div className="grid grid-cols-2 gap-2">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `px-3 py-2 rounded-xl text-xs font-medium ${
                      isActive
                        ? 'bg-[#D4AF37]/20 text-[#7A5D14] dark:text-[#FFD970] border border-[#D4AF37]/40'
                        : 'text-neutral-700 dark:text-amber-100/80 bg-black/5 dark:bg-white/5'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </div>
            <a
              href={quickWaUrl}
              target="_blank"
              rel="noreferrer"
              onClick={() => setMobileOpen(false)}
              className="mt-2 w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-[#B8860B] via-[#D4AF37] to-[#F5C542] text-black"
            >
              <MessageCircle className="w-4 h-4" />
              WhatsApp Studio ({WHATSAPP_DISPLAY})
            </a>
          </div>
        )}
      </header>

      <Modal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        title="Search NEXORA Portfolio"
        subtitle="Find demonstration projects, engines, platforms, or genres"
      >
        <div className="space-y-4">
          <div className="relative">
            <Search className="w-4 h-4 text-[#D4AF37] absolute left-3.5 top-3.5" />
            <input
              type="text"
              autoFocus
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search e.g. 3D, Three.js, Multiplayer, Mobile..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-black/5 dark:bg-white/5 border border-[#D4AF37]/30 text-sm text-neutral-900 dark:text-amber-50 focus:outline-none focus:border-[#FFD970]"
            />
          </div>
          <div className="space-y-2 max-h-72 overflow-y-auto">
            {filteredProjects.map((proj) => (
              <button
                key={proj.id}
                type="button"
                onClick={() => {
                  setSearchOpen(false);
                  navigate(`/projects/${proj.slug}`);
                }}
                className="w-full text-left p-3 rounded-xl border border-[#D4AF37]/20 hover:border-[#FFD970]/60 hover:bg-[#D4AF37]/10 transition-all flex items-center justify-between gap-3"
              >
                <div>
                  <p className="text-sm font-semibold text-neutral-900 dark:text-amber-50">
                    {proj.title}
                  </p>
                  <p className="text-xs text-neutral-500 dark:text-amber-100/60">{proj.tagline}</p>
                </div>
                <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-[#D4AF37]/20 text-[#8C6D1F] dark:text-[#FFD970] shrink-0">
                  {proj.category}
                </span>
              </button>
            ))}
            {filteredProjects.length === 0 && (
              <p className="text-sm text-center text-neutral-500 py-6">
                No matching projects found for "{searchTerm}".
              </p>
            )}
          </div>
        </div>
      </Modal>
    </>
  );
};
