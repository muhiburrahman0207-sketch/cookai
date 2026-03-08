export interface DetectedIngredient {
  name: string;
  confidence: number;
}

export interface Recipe {
  id: string;
  scan_id?: string;
  user_id?: string;
  emoji: string;
  title: string;
  cook_time_mins: number;
  difficulty: 'easy' | 'medium' | 'hard';
  steps: string[];
  ingredients_used: string[];
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  saved?: boolean;
  created_at?: string;
}

export interface ScanResult {
  scan_id: string;
  ingredients: DetectedIngredient[];
  allergen_warnings: string[];
  image_url: string;
}
