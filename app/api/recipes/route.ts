import { NextRequest, NextResponse } from 'next/server';
import { getAuthUserId } from '@/lib/auth';
import { generateRecipes } from '@/lib/anthropic/generate-recipes';
import type { UserProfile } from '@/types/profile';
import type { Recipe } from '@/types/recipe';

function parseRecipes(text: string): Omit<Recipe, 'id'>[] {
  const recipes: Omit<Recipe, 'id'>[] = [];
  const blocks = text.split('RECIPE_START').filter((b) => b.includes('RECIPE_END'));

  for (const block of blocks) {
    const content = block.split('RECIPE_END')[0].trim();

    const emojiMatch = content.match(/EMOJI:\s*(.+)/);
    const titleMatch = content.match(/TITLE:\s*(.+)/);
    const timeMatch = content.match(/TIME:\s*(\d+)/);
    const difficultyMatch = content.match(/DIFFICULTY:\s*(.+)/i);
    const caloriesMatch = content.match(/CALORIES:\s*(\d+)/);
    const proteinMatch = content.match(/PROTEIN:\s*(\d+)/);
    const carbsMatch = content.match(/CARBS:\s*(\d+)/);
    const fatMatch = content.match(/FAT:\s*(\d+)/);
    const stepsMatch = content.match(/STEPS:\s*([\s\S]*?)$/);

    const steps = stepsMatch
      ? stepsMatch[1]
          .split('\n')
          .map((s) => s.replace(/^\d+\.\s*/, '').trim())
          .filter(Boolean)
      : [];

    const difficulty = (difficultyMatch?.[1]?.trim().toLowerCase() || 'easy') as
      | 'easy'
      | 'medium'
      | 'hard';

    recipes.push({
      emoji: emojiMatch?.[1]?.trim() || '🍽️',
      title: titleMatch?.[1]?.trim() || 'Recipe',
      cook_time_mins: parseInt(timeMatch?.[1] || '15', 10),
      difficulty,
      calories: parseInt(caloriesMatch?.[1] || '0', 10),
      protein_g: parseInt(proteinMatch?.[1] || '0', 10),
      carbs_g: parseInt(carbsMatch?.[1] || '0', 10),
      fat_g: parseInt(fatMatch?.[1] || '0', 10),
      steps,
      ingredients_used: [],
    });
  }

  return recipes;
}

// Default profile for local dev (no DB needed)
function getDefaultProfile(): UserProfile {
  return {
    id: 'local-dev-user',
    diet: 'non_halal',
    allergies: ['none'],
    skill_level: 'beginner',
    fitness_goal: 'none',
    age_group: '18_25',
    onboarding_complete: true,
    created_at: new Date().toISOString(),
  };
}

export async function POST(request: NextRequest) {
  await getAuthUserId();

  try {
    const body = await request.json();
    const { scan_id, ingredients, meal_count } = body;
    const mealCount = Math.min(Math.max(parseInt(meal_count) || 3, 1), 5);

    const profile = getDefaultProfile();
    const fullText = await generateRecipes(ingredients, profile, mealCount);
    console.log('Raw recipe response:', fullText);
    const parsedRecipes = parseRecipes(fullText);
    console.log('Parsed recipes:', parsedRecipes.map(r => `${r.title}: ${r.calories} cal, ${r.protein_g}g P, ${r.carbs_g}g C, ${r.fat_g}g F`));

    const recipesWithIds: Recipe[] = parsedRecipes.map((r) => ({
      ...r,
      id: crypto.randomUUID(),
      scan_id,
      user_id: profile.id,
      ingredients_used: ingredients,
      saved: false,
    }));

    return NextResponse.json({ recipes: recipesWithIds });
  } catch (error) {
    console.error('Recipe generation error:', error);
    return NextResponse.json(
      { error: 'generation_failed' },
      { status: 500 }
    );
  }
}

export async function GET() {
  // No DB in local dev — return empty
  return NextResponse.json({ recipes: [] });
}
