'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import AppShell from '@/components/layout/AppShell';
import PageTitle from '@/components/shared/PageTitle';
import IngredientGrid from '@/components/scan/IngredientGrid';
import AllergenBanner from '@/components/scan/AllergenBanner';
import Button from '@/components/shared/Button';
import type { DetectedIngredient, ScanResult } from '@/types/recipe';

export default function IngredientsPage() {
  const router = useRouter();
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  const [ingredients, setIngredients] = useState<DetectedIngredient[]>([]);
  const [ctaDisabled, setCtaDisabled] = useState(true);

  useEffect(() => {
    const stored = sessionStorage.getItem('scanResult');
    if (!stored) {
      router.replace('/scan');
      return;
    }
    const data: ScanResult = JSON.parse(stored);
    setScanResult(data);
    setIngredients(data.ingredients);

    const timer = setTimeout(() => setCtaDisabled(false), 2000);
    return () => clearTimeout(timer);
  }, [router]);

  const handleFindRecipes = () => {
    if (ingredients.length === 0) return;

    const confirmedIngredients = ingredients.map((i) => i.name);
    sessionStorage.setItem(
      'confirmedIngredients',
      JSON.stringify(confirmedIngredients)
    );
    sessionStorage.setItem('scanId', scanResult?.scan_id || '');
    // Navigate to recipes page — it will handle the generation with loading UI
    router.push('/recipes');
  };

  if (!scanResult) return null;

  return (
    <AppShell>
      <button
        onClick={() => router.push('/scan')}
        className="flex items-center gap-1.5 text-brand-moss mb-4 hover:underline"
      >
        <ArrowLeft className="w-4 h-4" />
        Re-scan
      </button>
      <PageTitle title="Does this look right?" />
      <AllergenBanner allergens={scanResult.allergen_warnings} />
      <IngredientGrid
        ingredients={ingredients}
        allergens={scanResult.allergen_warnings}
        onUpdate={setIngredients}
      />
      <div className="mt-6">
        <Button
          fullWidth
          onClick={handleFindRecipes}
          disabled={ctaDisabled || ingredients.length === 0}
        >
          {ingredients.length === 0
            ? 'Add at least one ingredient'
            : 'Find my recipes →'}
        </Button>
      </div>
    </AppShell>
  );
}
