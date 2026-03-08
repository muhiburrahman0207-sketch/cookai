'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import OnboardingStep from '@/components/onboarding/OnboardingStep';
import Button from '@/components/shared/Button';
import { cn } from '@/lib/utils';
import type {
  DietType,
  AllergyType,
  SkillLevel,
  FitnessGoal,
} from '@/types/profile';

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [diet, setDiet] = useState<DietType | null>(null);
  const [allergies, setAllergies] = useState<AllergyType[]>([]);
  const [skill, setSkill] = useState<SkillLevel | null>(null);
  const [goal, setGoal] = useState<FitnessGoal | null>(null);
  const [saving, setSaving] = useState(false);

  const next = () => setStep((s) => s + 1);

  const toggleAllergy = (a: AllergyType) => {
    if (a === 'none') {
      setAllergies(['none']);
      return;
    }
    setAllergies((prev) => {
      const filtered = prev.filter((x) => x !== 'none');
      return filtered.includes(a)
        ? filtered.filter((x) => x !== a)
        : [...filtered, a];
    });
  };

  const finish = async () => {
    setSaving(true);
    try {
      await fetch('/api/preferences', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          diet: diet || 'non_halal',
          allergies: allergies.length ? allergies : ['none'],
          skill_level: skill || 'beginner',
          fitness_goal: goal || 'none',
          onboarding_complete: true,
        }),
      });
      router.push('/');
    } catch {
      setSaving(false);
    }
  };

  const OptionButton = ({
    label,
    subtitle,
    selected,
    onClick,
  }: {
    label: string;
    subtitle?: string;
    selected: boolean;
    onClick: () => void;
  }) => (
    <button
      onClick={onClick}
      className={cn(
        'w-full p-4 rounded-2xl text-left transition-all border-2',
        selected
          ? 'bg-brand-mint border-brand-forest'
          : 'bg-white border-transparent hover:border-brand-sage/50'
      )}
    >
      <span className="text-[length:var(--text-h3)] font-semibold text-brand-forest">
        {label}
      </span>
      {subtitle && (
        <span className="block text-[length:var(--text-caption)] text-brand-moss mt-1">
          {subtitle}
        </span>
      )}
    </button>
  );

  if (step === 0) {
    return (
      <OnboardingStep step={0} title="What do you eat?">
        {(
          [
            ['halal', 'Halal'],
            ['non_halal', 'Non-Halal'],
            ['vegetarian', 'Vegetarian'],
            ['vegan', 'Vegan'],
          ] as [DietType, string][]
        ).map(([value, label]) => (
          <OptionButton
            key={value}
            label={label}
            selected={diet === value}
            onClick={() => {
              setDiet(value);
              setTimeout(next, 300);
            }}
          />
        ))}
      </OnboardingStep>
    );
  }

  if (step === 1) {
    return (
      <OnboardingStep
        step={1}
        title="Any allergies?"
        onSkip={() => {
          setAllergies(['none']);
          next();
        }}
      >
        {(
          [
            ['nuts', 'Nuts'],
            ['dairy', 'Dairy'],
            ['gluten', 'Gluten'],
            ['none', 'None of these'],
          ] as [AllergyType, string][]
        ).map(([value, label]) => (
          <OptionButton
            key={value}
            label={label}
            selected={allergies.includes(value)}
            onClick={() => toggleAllergy(value)}
          />
        ))}
        {allergies.length > 0 && (
          <Button fullWidth onClick={next} className="mt-4">
            Continue
          </Button>
        )}
      </OnboardingStep>
    );
  }

  if (step === 2) {
    return (
      <OnboardingStep
        step={2}
        title="How confident are you cooking?"
        onSkip={() => {
          setSkill('beginner');
          next();
        }}
      >
        {(
          [
            ['beginner', 'Beginner', 'I follow recipes step by step'],
            ['intermediate', 'Getting there', 'I know the basics'],
            ['confident', 'Confident', 'I improvise often'],
          ] as [SkillLevel, string, string][]
        ).map(([value, label, subtitle]) => (
          <OptionButton
            key={value}
            label={label}
            subtitle={subtitle}
            selected={skill === value}
            onClick={() => {
              setSkill(value);
              setTimeout(next, 300);
            }}
          />
        ))}
      </OnboardingStep>
    );
  }

  if (step === 3) {
    return (
      <OnboardingStep
        step={3}
        title="Any goals?"
        onSkip={() => {
          setGoal('none');
          finish();
        }}
      >
        {(
          [
            ['budget', 'Budget meals'],
            ['high_protein', 'High Protein'],
            ['low_carb', 'Low Carb'],
            ['none', 'No preference'],
          ] as [FitnessGoal, string][]
        ).map(([value, label]) => (
          <OptionButton
            key={value}
            label={label}
            selected={goal === value}
            onClick={() => {
              setGoal(value);
              setTimeout(finish, 300);
            }}
          />
        ))}
        {saving && (
          <p className="text-center text-brand-moss mt-4">Setting up...</p>
        )}
      </OnboardingStep>
    );
  }

  return null;
}
