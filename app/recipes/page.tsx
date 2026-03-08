'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, RefreshCw } from 'lucide-react';
import AppShell from '@/components/layout/AppShell';
import PageTitle from '@/components/shared/PageTitle';
import RecipeList from '@/components/recipes/RecipeList';
import Button from '@/components/shared/Button';
import type { Recipe } from '@/types/recipe';

function RecipeSkeletonCard() {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-brand-sage/10 p-4 animate-pulse">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-brand-pale" />
        <div className="flex-1">
          <div className="h-4 bg-brand-pale rounded-lg w-3/4 mb-2" />
          <div className="flex gap-3">
            <div className="h-3 bg-brand-pale rounded w-16" />
            <div className="h-3 bg-brand-pale rounded w-12" />
            <div className="h-3 bg-brand-pale rounded w-14" />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function RecipesPage() {
  const router = useRouter();
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mealCount, setMealCount] = useState(3);

  const generateRecipes = useCallback(async () => {
    const ingredientsRaw = sessionStorage.getItem('confirmedIngredients');
    if (!ingredientsRaw) return false;

    const ingredients = JSON.parse(ingredientsRaw);
    const scanId = sessionStorage.getItem('scanId') || '';
    const count = parseInt(sessionStorage.getItem('mealCount') || '3', 10);
    setMealCount(count);
    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/recipes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scan_id: scanId,
          ingredients,
          meal_count: count,
        }),
      });

      if (!res.ok) {
        const status = res.status;
        if (status === 429) {
          throw new Error('Too many requests — please wait a moment and try again.');
        }
        throw new Error('Something went wrong generating recipes. Please try again.');
      }

      const data = await res.json();
      sessionStorage.setItem('recipes', JSON.stringify(data.recipes));
      // Clear confirmed ingredients so refresh doesn't re-generate
      sessionStorage.removeItem('confirmedIngredients');
      setRecipes(data.recipes);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
    return true;
  }, []);

  useEffect(() => {
    // If we already have recipes in state, don't regenerate
    const stored = sessionStorage.getItem('recipes');
    const needsGeneration = sessionStorage.getItem('confirmedIngredients');

    if (needsGeneration) {
      generateRecipes();
    } else if (stored) {
      setRecipes(JSON.parse(stored));
    }
  }, [generateRecipes]);

  const handleSave = async (id: string) => {
    try {
      await fetch(`/api/recipes/${id}/save`, { method: 'POST' });
      setRecipes((prev) =>
        prev.map((r) => (r.id === id ? { ...r, saved: true } : r))
      );
    } catch {
      // Handle error silently
    }
  };

  // Loading state with skeleton cards
  if (loading) {
    return (
      <AppShell>
        <PageTitle
          title="Cooking up ideas..."
          subtitle="Finding the best recipes for your ingredients"
        />
        <div className="space-y-3">
          {Array.from({ length: mealCount }).map((_, i) => (
            <RecipeSkeletonCard key={i} />
          ))}
        </div>
      </AppShell>
    );
  }

  // Error state with retry
  if (error) {
    return (
      <AppShell>
        <PageTitle title="Oops!" subtitle={error} />
        <div className="flex flex-col gap-3 mt-4">
          <Button fullWidth onClick={generateRecipes}>
            <RefreshCw className="w-4 h-4" />
            Try again
          </Button>
          <Button variant="ghost" fullWidth onClick={() => router.push('/scan/ingredients')}>
            <ArrowLeft className="w-4 h-4" />
            Back to ingredients
          </Button>
        </div>
      </AppShell>
    );
  }

  // Empty state
  if (recipes.length === 0) {
    return (
      <AppShell>
        <PageTitle title="No recipes yet" subtitle="Scan your fridge first" />
        <Button fullWidth onClick={() => router.push('/scan')}>
          Scan my fridge
        </Button>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <PageTitle title="Here's what you can make" />
      <RecipeList recipes={recipes} onSave={handleSave} />
      <div className="mt-6">
        <Button variant="ghost" fullWidth onClick={() => router.push('/scan')}>
          Scan a different fridge
        </Button>
      </div>
    </AppShell>
  );
}
