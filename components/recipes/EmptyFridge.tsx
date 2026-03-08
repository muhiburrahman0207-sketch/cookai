'use client';

import Button from '@/components/shared/Button';

interface EmptyFridgeProps {
  foundItems: string[];
  onUsePantryStaples: () => void;
  onScanAgain: () => void;
}

export default function EmptyFridge({
  foundItems,
  onUsePantryStaples,
  onScanAgain,
}: EmptyFridgeProps) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-5 max-w-md mx-auto">
      <span className="text-6xl mb-6">🥡</span>
      <h1 className="text-[length:var(--text-h1)] font-bold text-brand-forest text-center mb-2">
        Your fridge looks a bit bare
      </h1>
      {foundItems.length > 0 && (
        <p className="text-[length:var(--text-body)] text-brand-moss text-center mb-8">
          We spotted: {foundItems.join(', ')}
        </p>
      )}

      <div className="w-full bg-brand-mint rounded-2xl p-4 mb-6">
        <p className="text-[length:var(--text-body)] text-brand-forest">
          Add eggs + bread →<br />
          <span className="text-brand-moss">French toast in 10 min</span>
        </p>
      </div>

      <div className="w-full space-y-3">
        <Button fullWidth onClick={onUsePantryStaples}>
          Use pantry staples instead
        </Button>
        <Button variant="ghost" fullWidth onClick={onScanAgain}>
          Scan again
        </Button>
      </div>
    </div>
  );
}
