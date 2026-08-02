'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const navItems = [
  { href: '/', icon: '🏠', label: 'Home' },
  { href: '/history', icon: '📋', label: 'History' },
  { href: '/log', icon: '+', label: 'Log', isCenter: true },
  { href: '/profile', icon: '👤', label: 'Profile' },
];

export default function BottomNav() {
  const pathname = usePathname();

  // Don't show nav on auth page
  if (pathname === '/auth') return null;

  return (
    <nav className="bottom-nav">
      <div className="bottom-nav-inner">
        {navItems.map((item) => {
          if (item.isCenter) {
            return (
              <Link key={item.href} href={item.href} aria-label="Log Meal">
                <button className="btn-log-meal">
                  <span style={{ fontSize: '28px', fontWeight: 300, lineHeight: 1 }}>+</span>
                </button>
              </Link>
            );
          }
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`nav-item ${pathname === item.href ? 'active' : ''}`}
            >
              <span className="nav-icon">{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
