'use client';

import { useState } from 'react';
import type { Recipe } from '@/types/recipe';

export function useRecipes() {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(false);

  const generateRecipes = async (scanId: string, ingredients: string[]) => {
    setLoading(true);
    try {
      const res = await fetch('/api/recipes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scan_id: scanId, ingredients, stream: false }),
      });
      if (res.ok) {
        const data = await res.json();
        setRecipes(data.recipes || []);
        return data.recipes;
      }
    } catch {
      // Handle error
    } finally {
      setLoading(false);
    }
    return [];
  };

  const saveRecipe = async (id: string) => {
    try {
      await fetch(`/api/recipes/${id}/save`, { method: 'POST' });
      setRecipes((prev) =>
        prev.map((r) => (r.id === id ? { ...r, saved: true } : r))
      );
    } catch {
      // Handle error
    }
  };

  const fetchSaved = async () => {
    setLoading(true);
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
  };

  const deleteRecipe = async (id: string) => {
    try {
      await fetch(`/api/recipes/${id}`, { method: 'DELETE' });
      setRecipes((prev) => prev.filter((r) => r.id !== id));
    } catch {
      // Handle error
    }
  };

  return { recipes, loading, generateRecipes, saveRecipe, fetchSaved, deleteRecipe };
}
