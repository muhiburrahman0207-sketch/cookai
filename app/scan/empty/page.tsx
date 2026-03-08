'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import EmptyFridge from '@/components/recipes/EmptyFridge';
import type { ScanResult } from '@/types/recipe';

export default function EmptyFridgePage() {
  const router = useRouter();
  const [foundItems, setFoundItems] = useState<string[]>([]);
  const [scanId, setScanId] = useState<string>('');

  useEffect(() => {
    const stored = sessionStorage.getItem('scanResult');
    if (stored) {
      const data: ScanResult = JSON.parse(stored);
      setFoundItems(data.ingredients.map((i) => i.name));
      setScanId(data.scan_id);
    }
  }, []);

  const handlePantryStaples = async () => {
    try {
      const res = await fetch('/api/scan/pantry-fallback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scan_id: scanId }),
      });

      if (res.ok) {
        const data = await res.json();
        sessionStorage.setItem('recipes', JSON.stringify(data.recipes));
        router.push('/recipes');
      }
    } catch {
      // Handle error
    }
  };

  return (
    <EmptyFridge
      foundItems={foundItems}
      onUsePantryStaples={handlePantryStaples}
      onScanAgain={() => router.push('/scan')}
    />
  );
}
