'use client';

import { useEffect, useState } from 'react';
import AppShell from '@/components/layout/AppShell';
import PageTitle from '@/components/shared/PageTitle';
import Button from '@/components/shared/Button';
import { cn } from '@/lib/utils';
import type {
  UserProfile,
  DietType,
  AllergyType,
  SkillLevel,
  FitnessGoal,
} from '@/types/profile';

export default function SettingsPage() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch('/api/preferences');
        if (res.ok) setProfile(await res.json());
      } catch {
        // Handle error
      }
    }
    load();
  }, []);

  const update = (field: string, value: unknown) => {
    if (!profile) return;
    setProfile({ ...profile, [field]: value });
    setSaved(false);
  };

  const toggleAllergy = (a: AllergyType) => {
    if (!profile) return;
    if (a === 'none') {
      update('allergies', ['none']);
      return;
    }
    const filtered = profile.allergies.filter((x) => x !== 'none');
    update(
      'allergies',
      filtered.includes(a)
        ? filtered.filter((x) => x !== a)
        : [...filtered, a]
    );
  };

  const handleSave = async () => {
    if (!profile) return;
    setSaving(true);
    try {
      await fetch('/api/preferences', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profile),
      });
      setSaved(true);
    } catch {
      // Handle error
    } finally {
      setSaving(false);
    }
  };

  const ChipSelect = ({
    options,
    selected,
    onSelect,
    multi = false,
  }: {
    options: { value: string; label: string }[];
    selected: string | string[];
    onSelect: (value: string) => void;
    multi?: boolean;
  }) => (
    <div className="flex flex-wrap gap-2">
      {options.map((opt) => {
        const isSelected = multi
          ? (selected as string[]).includes(opt.value)
          : selected === opt.value;
        return (
          <button
            key={opt.value}
            onClick={() => onSelect(opt.value)}
            className={cn(
              'px-4 py-2.5 rounded-full text-[length:var(--text-body)] font-medium transition-all',
              isSelected
                ? 'bg-brand-forest text-white'
                : 'bg-white border border-brand-sage/30 text-brand-forest hover:border-brand-forest'
            )}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );

  if (!profile) {
    return (
      <AppShell>
        <PageTitle title="Settings" />
        <p className="text-brand-moss">Loading...</p>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <PageTitle title="Settings" subtitle="Update your preferences" />

      <div className="space-y-6">
        <div>
          <h3 className="text-[length:var(--text-h3)] font-semibold text-brand-forest mb-3">
            Diet
          </h3>
          <ChipSelect
            options={[
              { value: 'halal', label: 'Halal' },
              { value: 'non_halal', label: 'Non-Halal' },
              { value: 'vegetarian', label: 'Vegetarian' },
              { value: 'vegan', label: 'Vegan' },
            ]}
            selected={profile.diet}
            onSelect={(v) => update('diet', v)}
          />
        </div>

        <div>
          <h3 className="text-[length:var(--text-h3)] font-semibold text-brand-forest mb-3">
            Allergies
          </h3>
          <ChipSelect
            options={[
              { value: 'nuts', label: 'Nuts' },
              { value: 'dairy', label: 'Dairy' },
              { value: 'gluten', label: 'Gluten' },
              { value: 'none', label: 'None' },
            ]}
            selected={profile.allergies}
            onSelect={(v) => toggleAllergy(v as AllergyType)}
            multi
          />
        </div>

        <div>
          <h3 className="text-[length:var(--text-h3)] font-semibold text-brand-forest mb-3">
            Cooking skill
          </h3>
          <ChipSelect
            options={[
              { value: 'beginner', label: 'Beginner' },
              { value: 'intermediate', label: 'Getting there' },
              { value: 'confident', label: 'Confident' },
            ]}
            selected={profile.skill_level}
            onSelect={(v) => update('skill_level', v)}
          />
        </div>

        <div>
          <h3 className="text-[length:var(--text-h3)] font-semibold text-brand-forest mb-3">
            Fitness goal
          </h3>
          <ChipSelect
            options={[
              { value: 'budget', label: 'Budget' },
              { value: 'high_protein', label: 'High Protein' },
              { value: 'low_carb', label: 'Low Carb' },
              { value: 'none', label: 'No preference' },
            ]}
            selected={profile.fitness_goal}
            onSelect={(v) => update('fitness_goal', v)}
          />
        </div>

        <div>
          <h3 className="text-[length:var(--text-h3)] font-semibold text-brand-forest mb-3">
            Text size
          </h3>
          <ChipSelect
            options={[
              { value: 'standard', label: 'Standard' },
              { value: 'large', label: 'Large' },
            ]}
            selected={profile.age_group === 'senior' ? 'large' : 'standard'}
            onSelect={(v) =>
              update('age_group', v === 'large' ? 'senior' : '18_25')
            }
          />
        </div>

        <Button fullWidth onClick={handleSave} loading={saving}>
          {saved ? 'Saved!' : 'Save changes'}
        </Button>
      </div>
    </AppShell>
  );
}
