import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, NavLink } from 'react-router';
import { useAuth } from '../hooks/useAuth.js';
import Button from './Button.jsx';
import LanguageSwitcher from './LanguageSwitcher.jsx';
import ThemeToggle from './ThemeToggle.jsx';

const NAV_ITEMS = [
  { to: '/map', key: 'nav.map' },
  { to: '/pricing', key: 'nav.pricing' },
  { to: '/calculator', key: 'nav.calculator' },
  { to: '/report', key: 'nav.report' },
];

function getNavLinkClass({ isActive }) {
  const colors = isActive
    ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
    : 'hover:bg-slate-100 dark:hover:bg-slate-800';

  return `rounded-lg px-3 py-2 font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${colors}`;
}

function UserNavigation({ onNavigate }) {
  const { t } = useTranslation();
  const { user, profile, isLoading, signOut } = useAuth();

  function handleSignOut() {
    signOut();
    onNavigate?.();
  }

  if (!user) {
    // The saved session is still being read, so it is unknown which buttons to show.
    if (isLoading) return null;

    return (
      <>
        <Button to="/login" variant="secondary" onClick={onNavigate}>
          {t('nav.login')}
        </Button>
        <Button to="/register" onClick={onNavigate}>
          {t('nav.register')}
        </Button>
      </>
    );
  }

  return (
    <>
      {profile?.role === 'admin' && (
        <NavLink to="/admin" onClick={onNavigate} className={getNavLinkClass}>
          {t('nav.admin')}
        </NavLink>
      )}
      <NavLink to="/account" onClick={onNavigate} className={getNavLinkClass}>
        {t('nav.account')}
      </NavLink>
      <Button variant="secondary" onClick={handleSignOut}>
        {t('nav.logout')}
      </Button>
    </>
  );
}

function Navigation({ className, onNavigate }) {
  const { t } = useTranslation();

  return (
    <nav aria-label={t('nav.main')} className={className}>
      {NAV_ITEMS.map(({ to, key }) => (
        <NavLink key={to} to={to} onClick={onNavigate} className={getNavLinkClass}>
          {t(key)}
        </NavLink>
      ))}
      <UserNavigation onNavigate={onNavigate} />
    </nav>
  );
}

export default function Header() {
  const { t } = useTranslation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  function closeMenu() {
    setIsMenuOpen(false);
  }

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <div className="mx-auto flex max-w-6xl items-center gap-2 px-4 py-3">
        <Link
          to="/"
          onClick={closeMenu}
          className="mr-auto rounded-lg text-xl font-bold text-emerald-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 dark:text-emerald-400"
        >
          RoverLviv
        </Link>

        <Navigation className="hidden items-center gap-2 lg:flex" />
        <LanguageSwitcher />
        <ThemeToggle />

        <button
          type="button"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          aria-expanded={isMenuOpen}
          aria-label={isMenuOpen ? t('nav.closeMenu') : t('nav.openMenu')}
          className="rounded-lg p-2 hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 lg:hidden dark:hover:bg-slate-800"
        >
          <svg viewBox="0 0 24 24" className="size-6" stroke="currentColor" strokeWidth="2">
            <path
              strokeLinecap="round"
              d={isMenuOpen ? 'M6 6l12 12M18 6L6 18' : 'M4 7h16M4 12h16M4 17h16'}
            />
          </svg>
        </button>
      </div>

      {isMenuOpen && (
        <Navigation
          onNavigate={closeMenu}
          className="flex flex-col gap-2 border-t border-slate-200 p-4 lg:hidden dark:border-slate-800"
        />
      )}
    </header>
  );
}
