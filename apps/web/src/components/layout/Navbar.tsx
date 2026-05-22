'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Leaf, LayoutDashboard, User, LogOut, ChevronDown } from 'lucide-react';
import { NAV_LINKS } from '@/lib/constants';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/auth.store';

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const { user, logout } = useAuthStore();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 32);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    setDropdownOpen(false);
    window.location.href = '/';
  };

  return (
    <>
      <motion.nav
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className={cn(
          'fixed top-0 left-0 right-0 z-50 transition-all duration-400',
          scrolled
            ? 'bg-white/90 backdrop-blur-xl border-b border-[#E8E5DF] py-3 shadow-sm'
            : 'bg-transparent py-5'
        )}
      >
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-lg bg-[#2D5016] flex items-center justify-center shadow-green group-hover:shadow-green-lg transition-all duration-300">
              <Leaf className="w-4 h-4 text-white" />
            </div>
            <span
              className="text-xl font-semibold tracking-[0.15em] text-[#1C1917]"
              style={{ fontFamily: 'Cormorant Garamond, serif' }}
            >
              HOSTIFY
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-8">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-sm text-[#6B6560] hover:text-[#1C1917] transition-colors duration-200 relative group"
              >
                {link.label}
                <span className="absolute -bottom-0.5 left-0 w-0 h-[1.5px] bg-[#2D5016] group-hover:w-full transition-all duration-300 rounded-full" />
              </Link>
            ))}
          </div>

          {/* CTA — authenticated */}
          {user ? (
            <div className="hidden md:flex items-center gap-3">
              <Link
                href="/dashboard"
                className="flex items-center gap-1.5 text-sm text-[#6B6560] hover:text-[#1C1917] transition-colors px-3 py-2"
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
                Dashboard
              </Link>

              {/* Avatar dropdown */}
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center gap-2 pl-1 pr-3 py-1.5 rounded-full border border-[#E8E5DF] hover:border-[#D1E4C0] bg-white transition-all"
                >
                  <div className="w-7 h-7 rounded-full bg-[#2D5016] flex items-center justify-center text-white text-xs font-medium">
                    {(user.name ?? 'H').charAt(0).toUpperCase()}
                  </div>
                  <span className="text-sm text-[#1C1917] font-medium max-w-[80px] truncate">{user.name?.split(' ')[0]}</span>
                  <ChevronDown className={`w-3 h-3 text-[#A39C96] transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                <AnimatePresence>
                  {dropdownOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.96 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 top-full mt-2 w-44 bg-white border border-[#E8E5DF] rounded-2xl shadow-lg py-1.5 overflow-hidden"
                    >
                      <Link
                        href="/profile"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-[#6B6560] hover:bg-[#F5F3EF] hover:text-[#1C1917] transition-colors"
                      >
                        <User className="w-3.5 h-3.5" />
                        Profile & Settings
                      </Link>
                      <Link
                        href="/dashboard"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-[#6B6560] hover:bg-[#F5F3EF] hover:text-[#1C1917] transition-colors"
                      >
                        <LayoutDashboard className="w-3.5 h-3.5" />
                        Dashboard
                      </Link>
                      <div className="border-t border-[#E8E5DF] mt-1 pt-1">
                        <button
                          onClick={handleLogout}
                          className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 transition-colors"
                        >
                          <LogOut className="w-3.5 h-3.5" />
                          Sign Out
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          ) : (
            /* CTA — unauthenticated */
            <div className="hidden md:flex items-center gap-3">
              <Link
                href="/signin"
                className="text-sm text-[#6B6560] hover:text-[#1C1917] transition-colors duration-200 px-4 py-2"
              >
                Sign In
              </Link>
              <Link href="/signup">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="btn-primary rounded-full px-5 py-2.5 text-sm"
                >
                  Start Hosting
                </motion.button>
              </Link>
            </div>
          )}

          {/* Mobile toggle */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden text-[#6B6560] hover:text-[#1C1917] transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </motion.nav>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25 }}
            className="fixed top-[60px] inset-x-0 z-40 bg-white border-b border-[#E8E5DF] py-5 px-6 md:hidden shadow-lg"
          >
            <div className="flex flex-col gap-1">
              {NAV_LINKS.map((link, i) => (
                <motion.div
                  key={link.href}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.04 }}
                >
                  <Link
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className="block text-[#6B6560] hover:text-[#2D5016] transition-colors py-2.5 border-b border-[#E8E5DF] last:border-0 text-sm"
                  >
                    {link.label}
                  </Link>
                </motion.div>
              ))}
              {user ? (
                <div className="mt-4 space-y-2">
                  <Link href="/profile" onClick={() => setMobileOpen(false)}>
                    <button className="w-full flex items-center gap-2 text-[#6B6560] text-sm py-2.5 px-4 rounded-xl border border-[#E8E5DF]">
                      <User className="w-4 h-4" /> Profile
                    </button>
                  </Link>
                  <button onClick={() => { handleLogout(); setMobileOpen(false); }}
                    className="w-full flex items-center gap-2 text-red-500 text-sm py-2.5 px-4 rounded-xl border border-red-100">
                    <LogOut className="w-4 h-4" /> Sign Out
                  </button>
                </div>
              ) : (
                <Link href="/signup" onClick={() => setMobileOpen(false)}>
                  <button className="btn-primary w-full justify-center mt-4 rounded-full py-3">
                    Start Hosting
                  </button>
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
