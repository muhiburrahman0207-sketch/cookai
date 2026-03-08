'use client';

import { useState } from 'react';
import { AlertTriangle, X } from 'lucide-react';

interface AllergenBannerProps {
  allergens: string[];
}

export default function AllergenBanner({ allergens }: AllergenBannerProps) {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed || allergens.length === 0) return null;

  return (
    <div className="bg-semantic-amber-bg border-l-4 border-semantic-amber p-3 rounded-r-lg flex items-start gap-2 mb-4">
      <AlertTriangle className="w-5 h-5 text-semantic-amber flex-shrink-0 mt-0.5" />
      <p className="text-[length:var(--text-body)] text-brand-forest flex-1">
        We spotted <strong>{allergens.join(', ')}</strong> — is that right?
      </p>
      <button
        onClick={() => setDismissed(true)}
        className="min-w-[44px] min-h-[44px] -m-2 flex items-center justify-center"
      >
        <X className="w-4 h-4 text-semantic-amber" />
      </button>
    </div>
  );
}
