'use client';

import { useEffect, useState, useRef } from 'react';
import { User, Target, Flame, Scale, Camera, Pencil } from 'lucide-react';
import AppShell from '@/components/layout/AppShell';
import PageTitle from '@/components/shared/PageTitle';
import Button from '@/components/shared/Button';
import AvatarCropper from '@/components/profile/AvatarCropper';
import { cn } from '@/lib/utils';
import type {
  UserProfile,
  DietType,
  AllergyType,
  SkillLevel,
  FitnessGoal,
} from '@/types/profile';

const dietLabels: Record<DietType, string> = {
  halal: 'Halal',
  non_halal: 'Non-Halal',
  vegetarian: 'Vegetarian',
  vegan: 'Vegan',
};

const goalLabels: Record<FitnessGoal, string> = {
  budget: 'Budget-friendly',
  high_protein: 'High Protein',
  low_carb: 'Low Carb',
  none: 'No preference',
};

const skillLabels: Record<SkillLevel, string> = {
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  confident: 'Confident',
};

export default function ProfilePage() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [name, setName] = useState('');
  const [avatar, setAvatar] = useState<string | null>(null);
  const [rawImage, setRawImage] = useState<string | null>(null);
  const [showCropper, setShowCropper] = useState(false);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch('/api/preferences');
        if (res.ok) setProfile(await res.json());
      } catch {
        // Silently fail
      }
    }
    load();
    // Load name and avatar from localStorage
    setName(localStorage.getItem('profileName') || '');
    setAvatar(localStorage.getItem('profileAvatar'));
  }, []);

  const update = (field: string, value: unknown) => {
    if (!profile) return;
    setProfile({ ...profile, [field]: value });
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

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setRawImage(ev.target?.result as string);
      setShowCropper(true);
    };
    reader.readAsDataURL(file);
    // Reset input so the same file can be re-selected
    if (avatarInputRef.current) avatarInputRef.current.value = '';
  };

  const handleCropSave = (croppedDataUrl: string) => {
    setAvatar(croppedDataUrl);
    localStorage.setItem('profileAvatar', croppedDataUrl);
    setShowCropper(false);
    setRawImage(null);
  };

  const handleCropCancel = () => {
    setShowCropper(false);
    setRawImage(null);
  };

  const handleSave = async () => {
    if (!profile) return;
    setSaving(true);
    localStorage.setItem('profileName', name);
    try {
      await fetch('/api/preferences', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profile),
      });
      setEditing(false);
    } catch {
      // Silently fail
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
            disabled={!editing}
            className={cn(
              'px-4 py-2 rounded-full text-[length:var(--text-caption)] font-medium transition-all',
              isSelected
                ? 'bg-brand-forest text-white'
                : 'bg-white border border-brand-sage/30 text-brand-forest',
              !editing && 'opacity-70'
            )}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );

  const displayName = name || 'Chef';

  if (!profile) {
    return (
      <AppShell>
        <PageTitle title="Profile" />
        <p className="text-brand-moss">Loading...</p>
      </AppShell>
    );
  }

  // Summary view
  if (!editing) {
    return (
      <AppShell>
        <input
          ref={avatarInputRef}
          type="file"
          accept="image/*"
          onChange={handleAvatarChange}
          className="hidden"
        />
        {showCropper && rawImage && (
          <AvatarCropper
            imageSrc={rawImage}
            onSave={handleCropSave}
            onCancel={handleCropCancel}
          />
        )}

        <div className="flex flex-col items-center mb-6">
          <button
            onClick={() => avatarInputRef.current?.click()}
            className="relative group mb-3"
          >
            {avatar ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={avatar}
                alt="Profile photo"
                className="w-24 h-24 rounded-full object-cover border-4 border-brand-mint"
              />
            ) : (
              <div className="w-24 h-24 rounded-full bg-brand-mint flex items-center justify-center border-4 border-brand-pale">
                <User className="w-10 h-10 text-brand-forest" />
              </div>
            )}
            <div className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-brand-forest flex items-center justify-center border-2 border-white group-hover:bg-brand-moss transition-colors">
              <Camera className="w-4 h-4 text-white" />
            </div>
          </button>
          <h2 className="text-[length:var(--text-h2)] font-bold text-brand-forest">
            {displayName}
          </h2>
          <p className="text-[length:var(--text-caption)] text-brand-moss">
            {dietLabels[profile.diet]} · {skillLabels[profile.skill_level]}
          </p>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-white rounded-2xl p-4 border border-brand-sage/10 shadow-sm">
              <Target className="w-5 h-5 text-brand-moss mb-2" />
              <p className="text-[length:var(--text-caption)] text-brand-moss">Goal</p>
              <p className="text-[length:var(--text-body)] font-semibold text-brand-forest">
                {goalLabels[profile.fitness_goal]}
              </p>
            </div>
            <div className="bg-white rounded-2xl p-4 border border-brand-sage/10 shadow-sm">
              <Flame className="w-5 h-5 text-semantic-amber mb-2" />
              <p className="text-[length:var(--text-caption)] text-brand-moss">Diet</p>
              <p className="text-[length:var(--text-body)] font-semibold text-brand-forest">
                {dietLabels[profile.diet]}
              </p>
            </div>
            <div className="bg-white rounded-2xl p-4 border border-brand-sage/10 shadow-sm">
              <Scale className="w-5 h-5 text-brand-moss mb-2" />
              <p className="text-[length:var(--text-caption)] text-brand-moss">Allergies</p>
              <p className="text-[length:var(--text-body)] font-semibold text-brand-forest">
                {profile.allergies.includes('none')
                  ? 'None'
                  : profile.allergies.map(a => a.charAt(0).toUpperCase() + a.slice(1)).join(', ')}
              </p>
            </div>
            <div className="bg-white rounded-2xl p-4 border border-brand-sage/10 shadow-sm">
              <User className="w-5 h-5 text-brand-moss mb-2" />
              <p className="text-[length:var(--text-caption)] text-brand-moss">Skill</p>
              <p className="text-[length:var(--text-body)] font-semibold text-brand-forest">
                {skillLabels[profile.skill_level]}
              </p>
            </div>
          </div>

          <Button fullWidth onClick={() => setEditing(true)}>
            <Pencil className="w-4 h-4" />
            Edit profile
          </Button>
        </div>
      </AppShell>
    );
  }

  // Edit view
  return (
    <AppShell>
      <input
        ref={avatarInputRef}
        type="file"
        accept="image/*"
        onChange={handleAvatarChange}
        className="hidden"
      />
      {showCropper && rawImage && (
        <AvatarCropper
          imageSrc={rawImage}
          onSave={handleCropSave}
          onCancel={handleCropCancel}
        />
      )}

      <div className="flex flex-col items-center mb-6">
        <button
          onClick={() => avatarInputRef.current?.click()}
          className="relative group mb-3"
        >
          {avatar ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={avatar}
              alt="Profile photo"
              className="w-24 h-24 rounded-full object-cover border-4 border-brand-mint"
            />
          ) : (
            <div className="w-24 h-24 rounded-full bg-brand-mint flex items-center justify-center border-4 border-brand-pale">
              <User className="w-10 h-10 text-brand-forest" />
            </div>
          )}
          <div className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-brand-forest flex items-center justify-center border-2 border-white group-hover:bg-brand-moss transition-colors">
            <Camera className="w-4 h-4 text-white" />
          </div>
        </button>
        <p className="text-[length:var(--text-caption)] text-brand-moss mb-1">
          Tap to change photo
        </p>
      </div>

      <div className="space-y-5">
        <div>
          <h3 className="text-[length:var(--text-h3)] font-semibold text-brand-forest mb-2">Name</h3>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="What should we call you?"
            className="w-full px-4 py-3 rounded-xl border border-brand-sage/30 bg-white text-brand-forest text-[length:var(--text-body)] placeholder:text-brand-sage focus:outline-none focus:border-brand-forest"
          />
        </div>
        <div>
          <h3 className="text-[length:var(--text-h3)] font-semibold text-brand-forest mb-2">Diet</h3>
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
          <h3 className="text-[length:var(--text-h3)] font-semibold text-brand-forest mb-2">Allergies</h3>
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
          <h3 className="text-[length:var(--text-h3)] font-semibold text-brand-forest mb-2">Cooking skill</h3>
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
          <h3 className="text-[length:var(--text-h3)] font-semibold text-brand-forest mb-2">Fitness goal</h3>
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
        <div className="flex gap-3">
          <Button variant="secondary" className="flex-1" onClick={() => setEditing(false)}>
            Cancel
          </Button>
          <Button className="flex-1" onClick={handleSave} loading={saving}>
            Save
          </Button>
        </div>
      </div>
    </AppShell>
  );
}
