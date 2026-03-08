export type DietType = 'halal' | 'non_halal' | 'vegetarian' | 'vegan';

export type AllergyType = 'nuts' | 'dairy' | 'gluten' | 'none';

export type SkillLevel = 'beginner' | 'intermediate' | 'confident';

export type FitnessGoal = 'budget' | 'high_protein' | 'low_carb' | 'none';

export type AgeGroup = 'under_18' | '18_25' | '26_35' | '36_plus' | 'senior';

export interface UserProfile {
  id: string;
  clerk_id?: string;
  diet: DietType;
  allergies: AllergyType[];
  skill_level: SkillLevel;
  fitness_goal: FitnessGoal;
  age_group: AgeGroup;
  onboarding_complete: boolean;
  created_at: string;
}
