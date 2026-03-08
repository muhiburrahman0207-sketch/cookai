'use client';

import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import Button from '@/components/shared/Button';

interface CookModeProps {
  steps: string[];
  title: string;
  onComplete: () => void;
}

export default function CookMode({ steps, title, onComplete }: CookModeProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const isLast = currentStep === steps.length - 1;
  const isDone = currentStep === steps.length;

  if (isDone) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-5 bg-white">
        <span className="text-6xl mb-6">🎉</span>
        <h1 className="text-[length:var(--text-display)] font-bold text-brand-forest text-center mb-2">
          You did it!
        </h1>
        <p className="text-[length:var(--text-body)] text-brand-moss text-center mb-8">
          {title} is ready to enjoy
        </p>
        <Button onClick={onComplete} fullWidth>
          Save & finish
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* Progress bar */}
      <div className="h-1 bg-brand-sage/20">
        <div
          className="h-full bg-brand-moss transition-all duration-500"
          style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
        />
      </div>

      {/* Step counter */}
      <p className="text-center text-[length:var(--text-caption)] text-brand-moss mt-6">
        Step {currentStep + 1} of {steps.length}
      </p>

      {/* Step content */}
      <div className="flex-1 flex items-center justify-center px-8">
        <p className="text-[length:var(--text-body-lg)] text-brand-forest text-center leading-relaxed max-w-sm">
          {steps[currentStep]}
        </p>
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between px-5 pb-8">
        <button
          onClick={() => setCurrentStep((s) => Math.max(0, s - 1))}
          disabled={currentStep === 0}
          className="min-w-[44px] min-h-[44px] rounded-full bg-brand-mint flex items-center justify-center disabled:opacity-30"
        >
          <ChevronLeft className="w-6 h-6 text-brand-forest" />
        </button>

        <button
          onClick={() =>
            isLast ? setCurrentStep(steps.length) : setCurrentStep((s) => s + 1)
          }
          className="min-w-[44px] min-h-[44px] rounded-full bg-brand-forest flex items-center justify-center"
        >
          <ChevronRight className="w-6 h-6 text-white" />
        </button>
      </div>
    </div>
  );
}
