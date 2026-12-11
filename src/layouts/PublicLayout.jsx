import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { ToastBanner } from '../components/common/UI.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function PublicLayout() {
  const { isAuthenticated, toast, dismissToast } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { to: '/features', label: 'Features' },
    { to: '/how-it-works', label: 'How It Works' },
    { to: '/about', label: 'About' },
    { to: '/pricing', label: 'Pricing' },
    { to: '/contact', label: 'Contact' },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-[#F8F7F4] text-[#17243A]">
      {/* Strict 3-zone Top Bar Contract */}
      <header className="sticky top-0 z-40 border-b border-[#E8E8E5] bg-[#F8F7F4]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-6 py-4">
          {/* Zone 1: Single text wordmark */}
          <Link
            to="/"
            className="font-display text-lg font-bold tracking-tight text-[#17243A] whitespace-nowrap shrink-0"
          >
            CareerPilot
          </Link>

          {/* Zone 2: Clean single-line navigation links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#17243A]/75">
            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `whitespace-nowrap shrink-0 transition-colors hover:text-[#17243A] ${
                    isActive ? 'text-[#17243A] underline underline-offset-4' : ''
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Zone 3: Single primary action */}
          <div className="flex items-center gap-3 shrink-0">
            <Link
              to={isAuthenticated ? '/dashboard' : '/login'}
              className="hidden sm:inline-flex items-center rounded-lg bg-[#17243A] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#233554] whitespace-nowrap shrink-0"
            >
              {isAuthenticated ? 'Open Dashboard' : 'Sign In'}
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E8E8E5] bg-white text-[#17243A] md:hidden"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="border-t border-[#E8E8E5] bg-white px-6 py-4 md:hidden">
            <nav className="flex flex-col gap-3">
              {navLinks.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className="py-1.5 text-sm font-medium text-[#17243A]/80 hover:text-[#17243A]"
                >
                  {item.label}
                </NavLink>
              ))}
              <Link
                to={isAuthenticated ? '/dashboard' : '/login'}
                onClick={() => setMobileOpen(false)}
                className="mt-2 inline-flex justify-center rounded-lg bg-[#17243A] px-4 py-2.5 text-sm font-medium text-white"
              >
                {isAuthenticated ? 'Open Dashboard' : 'Sign In'}
              </Link>
            </nav>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-[#E8E8E5] bg-white">
        <div className="mx-auto max-w-6xl px-6 py-12">
          <div className="grid gap-10 md:grid-cols-4">
            <div className="md:col-span-2">
              <Link to="/" className="font-display text-lg font-bold text-[#17243A]">
                CareerPilot
              </Link>
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#17243A]/70">
                Your Job Search. Your Strategy. Your Next Opportunity. Built for engineering
                students, fresh graduates, and structured career tracking.
              </p>
            </div>

            <div>
              <h4 className="text-xs font-semibold tracking-wider text-[#17243A]/60">Platform</h4>
              <ul className="mt-3 space-y-2 text-sm text-[#17243A]/80">
                <li>
                  <Link to="/features" className="hover:text-[#17243A]">
                    Features
                  </Link>
                </li>
                <li>
                  <Link to="/how-it-works" className="hover:text-[#17243A]">
                    How It Works
                  </Link>
                </li>
                <li>
                  <Link to="/pricing" className="hover:text-[#17243A]">
                    Pricing
                  </Link>
                </li>
                <li>
                  <Link to="/register" className="hover:text-[#17243A]">
                    Create Account
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-semibold tracking-wider text-[#17243A]/60">Company & Legal</h4>
              <ul className="mt-3 space-y-2 text-sm text-[#17243A]/80">
                <li>
                  <Link to="/about" className="hover:text-[#17243A]">
                    About
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="hover:text-[#17243A]">
                    Contact
                  </Link>
                </li>
                <li>
                  <Link to="/privacy-policy" className="hover:text-[#17243A]">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link to="/terms" className="hover:text-[#17243A]">
                    Terms &amp; Conditions
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-[#E8E8E5] pt-6 text-xs text-[#17243A]/60 sm:flex-row sm:items-center">
            <p>© {new Date().getFullYear()} CareerPilot. All rights reserved.</p>
            <p>Informational career tracking and eligibility guidance platform.</p>
          </div>
        </div>
      </footer>

      <ToastBanner toast={toast} onDismiss={dismissToast} />
    </div>
  );
}
