'use client';

import { X, HelpCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface IngredientChipProps {
  name: string;
  confidence: number;
  isAllergen: boolean;
  onRemove: (name: string) => void;
  onConfirm?: (name: string) => void;
}

export default function IngredientChip({
  name,
  confidence,
  isAllergen,
  onRemove,
  onConfirm,
}: IngredientChipProps) {
  const isLowConfidence = confidence < 0.6;

  return (
    <div
      className={cn(
        'inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-[length:var(--text-body)]',
        isAllergen &&
          'bg-semantic-amber-bg border-[1.5px] border-semantic-amber text-semantic-amber',
        !isAllergen &&
          !isLowConfidence &&
          'bg-brand-mint border border-brand-sage text-brand-forest',
        !isAllergen &&
          isLowConfidence &&
          'bg-gray-100 border border-dashed border-gray-300 text-gray-500'
      )}
    >
      {isLowConfidence && !isAllergen && (
        <button
          onClick={() => onConfirm?.(name)}
          className="min-w-[44px] min-h-[44px] -m-2 flex items-center justify-center"
        >
          <HelpCircle className="w-4 h-4" />
        </button>
      )}
      <span className="capitalize">{name}</span>
      <button
        onClick={() => onRemove(name)}
        className="min-w-[44px] min-h-[44px] -m-2 flex items-center justify-center"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
