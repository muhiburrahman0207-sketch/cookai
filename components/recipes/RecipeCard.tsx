'use client';

import { ChevronDown, ChevronUp, Clock, ChefHat, Bookmark, Flame } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatTime } from '@/lib/utils';
import Button from '@/components/shared/Button';
import type { Recipe } from '@/types/recipe';

interface RecipeCardProps {
  recipe: Recipe;
  isExpanded: boolean;
  onToggle: () => void;
  onStartCookMode: () => void;
  onSave: () => void;
}

export default function RecipeCard({
  recipe,
  isExpanded,
  onToggle,
  onStartCookMode,
  onSave,
}: RecipeCardProps) {
  const difficultyColor = {
    easy: 'text-brand-moss bg-brand-mint',
    medium: 'text-semantic-amber bg-semantic-amber-bg',
    hard: 'text-semantic-red bg-semantic-red-bg',
  };

  return (
    <div
      className={cn(
        'bg-white rounded-2xl shadow-sm border border-brand-sage/10 overflow-hidden transition-all',
        isExpanded && 'shadow-md border-brand-moss'
      )}
    >
      <button
        onClick={onToggle}
        className="w-full p-4 flex items-center gap-3 text-left"
      >
        <span className="text-2xl">{recipe.emoji}</span>
        <div className="flex-1 min-w-0">
          <h3 className="text-[length:var(--text-h3)] font-semibold text-brand-forest truncate">
            {recipe.title}
          </h3>
          <div className="flex items-center gap-3 mt-1">
            <span className="flex items-center gap-1 text-[length:var(--text-caption)] text-brand-moss">
              <Clock className="w-3.5 h-3.5" />
              {formatTime(recipe.cook_time_mins)}
            </span>
            <span
              className={cn(
                'text-[length:var(--text-micro)] px-2 py-0.5 rounded-full font-medium capitalize',
                difficultyColor[recipe.difficulty]
              )}
            >
              {recipe.difficulty}
            </span>
            {recipe.calories > 0 && (
              <span className="flex items-center gap-1 text-[length:var(--text-caption)] text-semantic-amber">
                <Flame className="w-3.5 h-3.5" />
                {recipe.calories} cal
              </span>
            )}
          </div>
        </div>
        {isExpanded ? (
          <ChevronUp className="w-5 h-5 text-brand-sage" />
        ) : (
          <ChevronDown className="w-5 h-5 text-brand-sage" />
        )}
      </button>

      {isExpanded && (
        <div className="px-4 pb-4 border-t border-brand-sage/10">
          {recipe.calories > 0 && (
            <div className="mt-4 grid grid-cols-4 gap-2 text-center">
              <div className="bg-brand-pale rounded-xl p-2">
                <p className="text-[length:var(--text-caption)] text-brand-moss">Calories</p>
                <p className="text-[length:var(--text-h3)] font-bold text-brand-forest">{recipe.calories}</p>
              </div>
              <div className="bg-brand-pale rounded-xl p-2">
                <p className="text-[length:var(--text-caption)] text-brand-moss">Protein</p>
                <p className="text-[length:var(--text-h3)] font-bold text-brand-forest">{recipe.protein_g}g</p>
              </div>
              <div className="bg-brand-pale rounded-xl p-2">
                <p className="text-[length:var(--text-caption)] text-brand-moss">Carbs</p>
                <p className="text-[length:var(--text-h3)] font-bold text-brand-forest">{recipe.carbs_g}g</p>
              </div>
              <div className="bg-brand-pale rounded-xl p-2">
                <p className="text-[length:var(--text-caption)] text-brand-moss">Fat</p>
                <p className="text-[length:var(--text-h3)] font-bold text-brand-forest">{recipe.fat_g}g</p>
              </div>
            </div>
          )}
          <ol className="mt-4 space-y-3">
            {recipe.steps.map((step, i) => (
              <li key={i} className="flex gap-3">
                <span className="w-6 h-6 rounded-full bg-brand-mint text-brand-forest text-[length:var(--text-caption)] flex items-center justify-center flex-shrink-0 font-medium">
                  {i + 1}
                </span>
                <p className="text-[length:var(--text-body)] text-brand-forest pt-0.5">
                  {step}
                </p>
              </li>
            ))}
          </ol>
          <div className="flex gap-3 mt-4">
            <Button variant="primary" fullWidth onClick={onStartCookMode}>
              <ChefHat className="w-4 h-4" />
              Cook this
            </Button>
            <button
              onClick={onSave}
              className="min-w-[44px] min-h-[44px] rounded-xl border border-brand-sage/30 flex items-center justify-center text-brand-moss hover:bg-brand-mint"
            >
              <Bookmark className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
