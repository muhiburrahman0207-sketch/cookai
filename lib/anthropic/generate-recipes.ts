import Anthropic from '@anthropic-ai/sdk';
import { buildSystemPrompt } from '../profile/build-prompt';
import { UserProfile } from '@/types/profile';

const client = new Anthropic();

export async function generateRecipes(
  ingredients: string[],
  profile: UserProfile,
  mealCount: number = 3,
  onChunk?: (chunk: string) => void
): Promise<string> {
  const systemPrompt = buildSystemPrompt(profile);
  const maxTokens = mealCount <= 3 ? 3072 : 5120;

  const stream = await client.messages.stream({
    model: 'claude-sonnet-4-20250514',
    max_tokens: maxTokens,
    system: systemPrompt,
    messages: [
      {
        role: 'user',
        content: `I have these ingredients: ${ingredients.join(', ')}.

Suggest exactly ${mealCount} meal ${mealCount === 1 ? 'recipe' : 'recipes'} I can make. For each recipe use this exact format:

RECIPE_START
EMOJI: [single emoji]
TITLE: [recipe name]
TIME: [number] min
DIFFICULTY: [Easy/Medium/Hard]
CALORIES: [estimated total calories for one serving, just the number]
PROTEIN: [grams of protein, just the number]
CARBS: [grams of carbs, just the number]
FAT: [grams of fat, just the number]
STEPS:
1. [step]
2. [step]
3. [step]
RECIPE_END

IMPORTANT — Nutrition estimation rules:
- You MUST always include CALORIES, PROTEIN, CARBS, and FAT for every recipe. Never skip them.
- Give your best educated guess based on typical portion sizes. An approximate number is always better than no number.
- If unsure, estimate on the higher side. For example: 2 eggs scrambled ≈ 180 cal, a chicken breast ≈ 280 cal, a bowl of pasta ≈ 400 cal.
- Use whole numbers only, no ranges — just one number.

Keep steps simple and practical. Use all the language rules from your instructions.`,
      },
    ],
  });

  let fullText = '';
  for await (const chunk of stream) {
    if (
      chunk.type === 'content_block_delta' &&
      chunk.delta.type === 'text_delta'
    ) {
      fullText += chunk.delta.text;
      onChunk?.(chunk.delta.text);
    }
  }

  return fullText;
}
