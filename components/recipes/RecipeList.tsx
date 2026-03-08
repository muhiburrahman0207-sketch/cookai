'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import RecipeCard from './RecipeCard';
import type { Recipe } from '@/types/recipe';

interface RecipeListProps {
  recipes: Recipe[];
  onSave: (id: string) => void;
}

export default function RecipeList({ recipes, onSave }: RecipeListProps) {
  const router = useRouter();
  const [expandedId, setExpandedId] = useState<string | null>(null);

  return (
    <div className="space-y-3">
      {recipes.map((recipe) => (
        <RecipeCard
          key={recipe.id}
          recipe={recipe}
          isExpanded={expandedId === recipe.id}
          onToggle={() =>
            setExpandedId((prev) => (prev === recipe.id ? null : recipe.id))
          }
          onStartCookMode={() => router.push(`/recipes/${recipe.id}/cook`)}
          onSave={() => onSave(recipe.id)}
        />
      ))}
    </div>
  );
}
