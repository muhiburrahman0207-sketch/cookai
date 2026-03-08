'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import CookMode from '@/components/recipes/CookMode';
import type { Recipe } from '@/types/recipe';

export default function CookModePage() {
  const router = useRouter();
  const params = useParams();
  const [recipe, setRecipe] = useState<Recipe | null>(null);

  useEffect(() => {
    const stored = sessionStorage.getItem('recipes');
    if (stored) {
      const recipes: Recipe[] = JSON.parse(stored);
      const found = recipes.find((r) => r.id === params.id);
      if (found) setRecipe(found);
    }
  }, [params.id]);

  const handleComplete = async () => {
    if (recipe) {
      try {
        await fetch(`/api/recipes/${recipe.id}/save`, { method: 'POST' });
      } catch {
        // Ignore
      }
    }
    router.push('/');
  };

  if (!recipe) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-brand-moss">Loading recipe...</p>
      </div>
    );
  }

  return (
    <CookMode
      steps={recipe.steps}
      title={recipe.title}
      onComplete={handleComplete}
    />
  );
}
