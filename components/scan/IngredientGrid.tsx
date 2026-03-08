'use client';

import { useState } from 'react';
import { Plus } from 'lucide-react';
import IngredientChip from './IngredientChip';
import type { DetectedIngredient } from '@/types/recipe';

interface IngredientGridProps {
  ingredients: DetectedIngredient[];
  allergens: string[];
  onUpdate: (ingredients: DetectedIngredient[]) => void;
}

export default function IngredientGrid({
  ingredients,
  allergens,
  onUpdate,
}: IngredientGridProps) {
  const [newItem, setNewItem] = useState('');

  const handleRemove = (name: string) => {
    onUpdate(ingredients.filter((i) => i.name !== name));
  };

  const handleConfirm = (name: string) => {
    onUpdate(
      ingredients.map((i) =>
        i.name === name ? { ...i, confidence: 1.0 } : i
      )
    );
  };

  const handleAdd = () => {
    const trimmed = newItem.trim().toLowerCase();
    if (!trimmed || ingredients.some((i) => i.name === trimmed)) return;
    onUpdate([...ingredients, { name: trimmed, confidence: 1.0 }]);
    setNewItem('');
  };

  return (
    <div>
      <p className="text-[length:var(--text-caption)] text-brand-moss mb-3">
        {ingredients.length} ingredients found
      </p>
      <div className="flex flex-wrap gap-2 mb-4">
        {ingredients.map((ingredient) => (
          <IngredientChip
            key={ingredient.name}
            name={ingredient.name}
            confidence={ingredient.confidence}
            isAllergen={allergens.includes(ingredient.name)}
            onRemove={handleRemove}
            onConfirm={handleConfirm}
          />
        ))}
      </div>
      <div className="flex gap-2">
        <input
          type="text"
          placeholder="+ Add a missing item"
          value={newItem}
          onChange={(e) => setNewItem(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
          className="flex-1 px-4 py-2.5 rounded-lg border border-brand-sage/30 bg-white text-brand-forest placeholder:text-brand-sage focus:outline-none focus:border-brand-forest text-[length:var(--text-body)]"
        />
        <button
          onClick={handleAdd}
          className="min-w-[44px] min-h-[44px] rounded-lg bg-brand-mint flex items-center justify-center text-brand-forest hover:bg-brand-sage/30"
        >
          <Plus className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
