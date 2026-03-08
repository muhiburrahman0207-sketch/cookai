'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import AppShell from '@/components/layout/AppShell';
import PageTitle from '@/components/shared/PageTitle';
import RecipeList from '@/components/recipes/RecipeList';
import Button from '@/components/shared/Button';
import { Loader2 } from 'lucide-react';
import type { Recipe } from '@/types/recipe';

export default function SavedPage() {
  const router = useRouter();
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchSaved() {
      try {
        const res = await fetch('/api/recipes');
        if (res.ok) {
          const data = await res.json();
          setRecipes(data.recipes || []);
        }
      } catch {
        // Handle error
      } finally {
        setLoading(false);
      }
    }
    fetchSaved();
  }, []);

  const handleDelete = async (id: string) => {
    try {
      await fetch(`/api/recipes/${id}`, { method: 'DELETE' });
      setRecipes((prev) => prev.filter((r) => r.id !== id));
    } catch {
      // Handle error
    }
  };

  return (
    <AppShell>
      <PageTitle title="Saved recipes" />
      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-8 h-8 text-brand-moss animate-spin" />
        </div>
      ) : recipes.length === 0 ? (
        <div className="text-center py-12">
          <span className="text-4xl mb-4 block">📖</span>
          <p className="text-brand-moss mb-4">No saved recipes yet</p>
          <Button onClick={() => router.push('/scan')}>Scan your fridge</Button>
        </div>
      ) : (
        <RecipeList recipes={recipes} onSave={handleDelete} />
      )}
    </AppShell>
  );
}
