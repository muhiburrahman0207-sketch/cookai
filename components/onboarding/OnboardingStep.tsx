import ProgressDots from './ProgressDots';

interface OnboardingStepProps {
  step: number;
  title: string;
  children: React.ReactNode;
  onSkip?: () => void;
}

export default function OnboardingStep({
  step,
  title,
  children,
  onSkip,
}: OnboardingStepProps) {
  return (
    <div className="min-h-screen flex flex-col px-5 pt-12 pb-8 max-w-md mx-auto">
      <ProgressDots total={4} current={step} />
      <h1 className="text-[length:var(--text-display)] font-bold text-brand-forest text-center mb-8">
        {title}
      </h1>
      <div className="flex-1 flex flex-col gap-3">{children}</div>
      {onSkip && (
        <button
          onClick={onSkip}
          className="text-brand-moss text-[length:var(--text-body)] mt-6 hover:underline"
        >
          Skip for now
        </button>
      )}
    </div>
  );
}
