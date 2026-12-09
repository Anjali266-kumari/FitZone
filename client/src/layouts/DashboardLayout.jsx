import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Dumbbell, LogOut, Menu, X } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

export default function DashboardLayout({
  navItems,
  roleLabel = 'MEMBER',
  children,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  const { pathname, hash } = useLocation();
  const navigate = useNavigate();

  const initials = (user?.name || 'FZ')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

  const handleLogout = async () => {
    await logout();
    setMobileMenuOpen(false);
    navigate('/login');
  };

  const isActive = (item) => {
    if (item.to.includes('#')) {
      const [itemPath, itemHash] = item.to.split('#');
      return pathname === itemPath && hash === `#${itemHash}`;
    }
    return pathname === item.to && !hash;
  };

  const renderNavLinks = (onItemClick) => (
    <nav className="flex flex-col gap-1.5" aria-label={`${roleLabel} Navigation`}>
      {navItems.map((item) => {
        const Icon = item.icon;
        const active = isActive(item);
        return (
          <Link
            key={item.label}
            to={item.to}
            onClick={onItemClick}
            className={`flex items-center gap-3 rounded-lg px-4 py-3 transition-colors duration-150 ease-out ${
              active
                ? 'bg-primary text-on-primary font-semibold'
                : 'text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface'
            }`}
          >
            <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span className="text-label-lg">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-surface text-on-surface font-body antialiased selection:bg-primary selection:text-on-primary">
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen flex-col justify-between bg-surface-container border-r border-outline-variant p-6">
        <div className="flex flex-col gap-8">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-sm bg-primary flex items-center justify-center text-on-primary">
              <Dumbbell className="w-5 h-5" strokeWidth={2.5} aria-hidden="true" />
            </div>
            <div className="flex flex-col">
              <span className="font-headline text-title-lg tracking-wider text-on-surface leading-none">
                FITZONE
              </span>
              <span className="font-mono text-label-sm text-primary tracking-widest leading-none mt-1">
                {roleLabel}
              </span>
            </div>
          </Link>

          {renderNavLinks(undefined)}
        </div>

        <div className="pt-6 border-t border-outline-variant flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary-container border border-primary/40 flex items-center justify-center text-primary font-headline shrink-0">
              {initials}
            </div>
            <div className="min-w-0">
              <div className="text-label-md text-on-surface truncate">
                {user?.name || 'FitZone Member'}
              </div>
              <div className="text-body-sm text-on-surface-variant truncate">
                {user?.email}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-3 rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-error px-3 py-2.5 transition-colors duration-150 ease-out cursor-pointer"
          >
            <LogOut className="w-5 h-5" aria-hidden="true" />
            <span className="text-label-lg">Logout</span>
          </button>
        </div>
      </aside>

      {/* Mobile Header + Drawer */}
      <header className="lg:hidden sticky top-0 z-40 bg-surface-container border-b border-outline-variant">
        <div className="flex items-center justify-between px-6 h-16">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-sm bg-primary flex items-center justify-center text-on-primary">
              <Dumbbell className="w-4 h-4" strokeWidth={2.5} aria-hidden="true" />
            </div>
            <span className="font-headline text-title-lg text-on-surface">
              FITZONE{' '}
              <span className="text-primary font-mono text-label-sm">
                {roleLabel}
              </span>
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="w-10 h-10 rounded-full bg-surface border border-outline-variant flex items-center justify-center text-on-surface hover:border-primary cursor-pointer"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="border-t border-outline-variant bg-surface-container px-6 py-5 flex flex-col gap-4">
            {renderNavLinks(() => setMobileMenuOpen(false))}
            <div className="pt-3 border-t border-outline-variant flex items-center justify-between gap-3">
              <span className="text-body-sm text-on-surface-variant truncate">
                {user?.name}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-2 rounded-full bg-surface border border-outline-variant px-4 py-2 text-label-md text-error cursor-pointer"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 min-w-0 p-6 md:p-10 max-w-7xl w-full mx-auto flex flex-col gap-8">
        {children}
      </main>
    </div>
  );
}
