'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { Leaf, Twitter, Instagram, Linkedin, Github, ArrowUpRight } from 'lucide-react';

const footerLinks = {
  Product: [
    { label: 'AI Command Center', href: '/command' },
    { label: 'Occasions', href: '/occasions' },
    { label: 'Plating AI', href: '/plating' },
    { label: 'Smart Fridge', href: '/fridge' },
    { label: 'Pricing', href: '/pricing' },
  ],
  Company: [
    { label: 'About', href: '/about' },
    { label: 'Blog', href: '/blog' },
    { label: 'Careers', href: '/careers' },
    { label: 'Press', href: '/press' },
  ],
  Legal: [
    { label: 'Privacy Policy', href: '/privacy' },
    { label: 'Terms of Service', href: '/terms' },
    { label: 'Cookie Policy', href: '/cookies' },
  ],
};

const socials = [
  { icon: Twitter,   href: '#', label: 'Twitter' },
  { icon: Instagram, href: '#', label: 'Instagram' },
  { icon: Linkedin,  href: '#', label: 'LinkedIn' },
  { icon: Github,    href: '#', label: 'GitHub' },
];

export function Footer() {
  return (
    <footer className="relative border-t border-[#E8E5DF] bg-[#F5F3EF] overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-12 mb-16">
          {/* Brand */}
          <div className="lg:col-span-2">
            <Link href="/" className="flex items-center gap-2.5 mb-6">
              <div className="w-9 h-9 rounded-xl bg-[#2D5016] flex items-center justify-center">
                <Leaf className="w-4.5 h-4.5 text-white" />
              </div>
              <span
                className="text-2xl font-semibold tracking-[0.15em] text-[#1C1917]"
                style={{ fontFamily: 'Cormorant Garamond, serif' }}
              >
                HOSTIFY
              </span>
            </Link>
            <p className="text-[#6B6560] text-sm leading-relaxed max-w-xs mb-8">
              Restaurant-Quality Home Hosting in 15 Minutes. The AI operating system for luxury home entertaining.
            </p>
            <div className="flex items-center gap-2.5">
              {socials.map(({ icon: Icon, href, label }) => (
                <motion.a
                  key={label}
                  href={href}
                  aria-label={label}
                  whileHover={{ scale: 1.08, y: -2 }}
                  className="w-9 h-9 rounded-lg bg-white border border-[#E8E5DF] flex items-center justify-center text-[#A39C96] hover:text-[#2D5016] hover:border-[#D1E4C0] transition-all duration-200 shadow-sm"
                >
                  <Icon className="w-4 h-4" />
                </motion.a>
              ))}
            </div>
          </div>

          {/* Links */}
          {Object.entries(footerLinks).map(([category, links]) => (
            <div key={category}>
              <h4 className="text-xs font-semibold tracking-widest text-[#A39C96] uppercase mb-5">
                {category}
              </h4>
              <ul className="space-y-3">
                {links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-[#6B6560] hover:text-[#2D5016] transition-colors duration-200 flex items-center gap-1 group"
                    >
                      {link.label}
                      <ArrowUpRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom */}
        <div className="border-t border-[#E8E5DF] pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs text-[#A39C96]">
            © 2026 HOSTIFY Technologies Pvt. Ltd. All rights reserved.
          </p>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-[#4A7C2F] animate-pulse" />
            <span className="text-xs text-[#A39C96]">All systems operational</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
