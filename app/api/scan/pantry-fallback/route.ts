import { NextRequest, NextResponse } from 'next/server';
import { getAuthUserId } from '@/lib/auth';
import { generateRecipes } from '@/lib/anthropic/generate-recipes';
import type { UserProfile } from '@/types/profile';

const PANTRY_STAPLES = [
  'salt',
  'pepper',
  'olive oil',
  'water',
  'sugar',
  'flour',
  'garlic',
];

export async function POST(request: NextRequest) {
  await getAuthUserId();

  try {
    const body = await request.json();
    const scanId = body.scan_id;

    const allIngredients = [...PANTRY_STAPLES];

    const profile: UserProfile = {
      id: 'local-dev-user',
      diet: 'non_halal',
      allergies: ['none'],
      skill_level: 'beginner',
      fitness_goal: 'none',
      age_group: '18_25',
      onboarding_complete: true,
      created_at: new Date().toISOString(),
    };

    const fullText = await generateRecipes(allIngredients, profile);

    const blocks = fullText
      .split('RECIPE_START')
      .filter((b) => b.includes('RECIPE_END'));
    const recipes = blocks.map((block) => {
      const content = block.split('RECIPE_END')[0].trim();
      const emojiMatch = content.match(/EMOJI:\s*(.+)/);
      const titleMatch = content.match(/TITLE:\s*(.+)/);
      const timeMatch = content.match(/TIME:\s*(\d+)/);
      const difficultyMatch = content.match(/DIFFICULTY:\s*(.+)/i);
      const stepsMatch = content.match(/STEPS:\s*([\s\S]*?)$/);
      const steps = stepsMatch
        ? stepsMatch[1]
            .split('\n')
            .map((s) => s.replace(/^\d+\.\s*/, '').trim())
            .filter(Boolean)
        : [];

      return {
        id: crypto.randomUUID(),
        scan_id: scanId,
        emoji: emojiMatch?.[1]?.trim() || '🍽️',
        title: titleMatch?.[1]?.trim() || 'Recipe',
        cook_time_mins: parseInt(timeMatch?.[1] || '15', 10),
        difficulty: (difficultyMatch?.[1]?.trim().toLowerCase() || 'easy') as
          | 'easy'
          | 'medium'
          | 'hard',
        steps,
        ingredients_used: allIngredients,
        saved: false,
      };
    });

    return NextResponse.json({ recipes });
  } catch (error) {
    console.error('Pantry fallback error:', error);
    return NextResponse.json(
      { error: 'generation_failed' },
      { status: 500 }
    );
  }
}
