import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Dumbbell, Menu, X, LayoutDashboard, LogOut } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

const NAV_ITEMS = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'Services', to: '/services' },
  { label: 'Memberships', to: '/plans' },
  { label: 'Contact', to: '/contact' },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { pathname, hash } = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, isAdmin, logout } = useAuth();

  const isNavItemActive = (item) => {
    if (item.to === '/') {
      return pathname === '/' && (!hash || hash === '#home');
    }
    return pathname === item.to;
  };

  const closeMenu = () => setMobileOpen(false);
  const dashboardPath = isAdmin ? '/admin' : '/dashboard';

  const handleLogout = async () => {
    await logout();
    closeMenu();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-50 bg-surface/95 backdrop-blur-md border-b border-outline-variant">
      <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between gap-6">
        {/* Brand Logo */}
        <Link
          to="/"
          onClick={closeMenu}
          className="flex items-center gap-3 group focus-visible:outline-2 focus-visible:outline-primary rounded-sm"
        >
          <div className="w-10 h-10 rounded-sm bg-primary flex items-center justify-center text-on-primary transition-transform duration-150 ease-out group-hover:scale-105">
            <Dumbbell className="w-5 h-5" strokeWidth={2.5} aria-hidden="true" />
          </div>
          <div className="flex flex-col">
            <span className="font-headline text-title-lg tracking-wider text-on-surface leading-none">
              FITZONE
            </span>
            <span className="font-mono text-label-sm text-primary tracking-widest leading-none mt-1">
              CLUB &amp; TRAINING
            </span>
          </div>
        </Link>

        {/* Desktop Nav Links */}
        <nav className="hidden lg:flex items-center gap-8" aria-label="Primary">
          {NAV_ITEMS.map((item) => {
            const active = isNavItemActive(item);
            return (
              <Link
                key={item.label}
                to={item.to}
                className={`text-label-lg transition-colors duration-150 ease-out ${
                  active
                    ? 'text-primary'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Desktop Auth Actions */}
        <div className="hidden lg:flex items-center gap-3">
          {isAuthenticated ? (
            <>
              <Link
                to={dashboardPath}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-primary text-on-primary px-5 py-2.5 font-body text-label-lg font-semibold uppercase tracking-wide transition-colors duration-150 ease-out hover:bg-on-primary-container"
              >
                <LayoutDashboard className="w-4 h-4" aria-hidden="true" />
                <span>{isAdmin ? 'Admin' : 'Dashboard'}</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-surface-container text-on-surface border border-outline-variant px-5 py-2.5 font-body text-label-lg uppercase tracking-wide transition-colors duration-150 ease-out hover:border-error hover:text-error cursor-pointer"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
                <span>Logout</span>
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="inline-flex items-center justify-center rounded-full bg-surface-container text-on-surface border border-outline-variant px-5 py-2.5 font-body text-label-lg uppercase tracking-wide transition-colors duration-150 ease-out hover:border-primary hover:text-primary"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center justify-center rounded-full bg-primary text-on-primary px-6 py-2.5 font-body text-label-lg uppercase tracking-wide transition-colors duration-150 ease-out hover:bg-on-primary-container"
              >
                Sign Up
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
          className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface-container border border-outline-variant text-on-surface hover:border-primary transition-colors duration-150 ease-out cursor-pointer"
        >
          {mobileOpen ? (
            <X className="w-5 h-5" aria-hidden="true" />
          ) : (
            <Menu className="w-5 h-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-outline-variant bg-surface-container px-6 py-6">
          <nav className="flex flex-col gap-4 mb-6" aria-label="Mobile Primary">
            {NAV_ITEMS.map((item) => {
              const active = isNavItemActive(item);
              return (
                <Link
                  key={item.label}
                  to={item.to}
                  onClick={closeMenu}
                  className={`text-title-md transition-colors duration-150 ease-out ${
                    active
                      ? 'text-primary'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="grid grid-cols-2 gap-3">
            {isAuthenticated ? (
              <>
                <Link
                  to={dashboardPath}
                  onClick={closeMenu}
                  className="inline-flex items-center justify-center rounded-full bg-primary text-on-primary py-3 text-label-lg font-semibold uppercase transition-colors duration-150 ease-out hover:bg-on-primary-container"
                >
                  {isAdmin ? 'Admin' : 'Dashboard'}
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center justify-center rounded-full bg-surface border border-outline-variant text-on-surface py-3 text-label-lg uppercase transition-colors duration-150 ease-out hover:border-error hover:text-error cursor-pointer"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={closeMenu}
                  className="inline-flex items-center justify-center rounded-full bg-surface border border-outline-variant text-on-surface py-3 text-label-lg uppercase transition-colors duration-150 ease-out hover:border-primary hover:text-primary"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={closeMenu}
                  className="inline-flex items-center justify-center rounded-full bg-primary text-on-primary py-3 text-label-lg uppercase transition-colors duration-150 ease-out hover:bg-on-primary-container"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
