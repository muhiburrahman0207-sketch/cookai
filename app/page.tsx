'use client';

import { useRouter } from 'next/navigation';
import { Camera } from 'lucide-react';
import AppShell from '@/components/layout/AppShell';
import Button from '@/components/shared/Button';

export default function Home() {
  const router = useRouter();

  return (
    <AppShell>
      {/* Top bar */}
      <div className="flex items-center justify-between mb-6">
        <span className="text-[length:var(--text-h2)] font-bold text-brand-forest">
          Cook AI
        </span>
      </div>

      {/* Hero */}
      <div className="bg-gradient-to-br from-brand-forest to-brand-moss rounded-2xl p-6 mb-6">
        <h1 className="text-[length:var(--text-display)] font-bold text-white leading-tight">
          What&apos;s in
          <br />
          your fridge?
        </h1>
      </div>

      {/* CTA */}
      <Button fullWidth onClick={() => router.push('/scan')}>
        <Camera className="w-5 h-5" />
        Scan My Fridge
      </Button>

      {/* Recent meals placeholder */}
      <div className="mt-8">
        <h2 className="text-[length:var(--text-h3)] font-semibold text-brand-forest mb-3">
          Recent meals
        </h2>
        <p className="text-[length:var(--text-body)] text-brand-moss">
          Your recent recipes will appear here after your first scan.
        </p>
      </div>
    </AppShell>
  );
}
