'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { Camera, Package, Calendar, ShoppingCart, User } from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
  { href: '/', icon: Camera, label: 'Scan' },
  { href: '/pantry', icon: Package, label: 'Pantry' },
  { href: '/meal-plan', icon: Calendar, label: 'Plan' },
  { href: '/shopping', icon: ShoppingCart, label: 'Shop' },
  { href: '/profile', icon: User, label: 'Profile' },
];

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-brand-sage/20 pb-safe z-50">
      <div className="max-w-md mx-auto flex justify-around items-center h-16">
        {navItems.map((item) => {
          const isActive =
            item.href === '/'
              ? pathname === '/' || pathname.startsWith('/scan')
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href === '/' ? '/scan' : item.href}
              className={cn(
                'flex flex-col items-center gap-0.5 min-w-[44px] min-h-[44px] justify-center',
                isActive ? 'text-brand-forest' : 'text-brand-sage'
              )}
            >
              <item.icon className="w-5 h-5" />
              <span className="text-[10px] leading-tight">
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
