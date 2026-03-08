import Anthropic from '@anthropic-ai/sdk';
import { DetectedIngredient } from '@/types/recipe';

const client = new Anthropic();

export async function detectIngredients(
  base64Image: string,
  mediaType: 'image/jpeg' | 'image/png' | 'image/webp'
): Promise<DetectedIngredient[]> {
  const response = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 4096,
    system: `You are a world-class food identification expert. You MUST identify EVERY single food item visible in this image. Missing items is unacceptable.

SCAN METHODOLOGY — follow this exact process:
1. Start at the TOP of the image, scan left to right across every shelf
2. Move DOWN shelf by shelf, scanning every item
3. Check the DOOR compartments — sauces, condiments, drinks, eggs
4. Check any DRAWERS — fruits, vegetables, meats
5. Look for PARTIALLY HIDDEN items behind other items
6. Read ALL visible LABELS and packaging text to identify products accurately

WHAT TO INCLUDE:
- Every vegetable, fruit, herb (be specific: "red bell pepper" not just "pepper")
- Every dairy item (milk, cheese, yoghurt, butter, cream — specify type if visible)
- Every meat and protein (chicken, beef, eggs, tofu — specify cut if visible)
- Every condiment and sauce (ketchup, mustard, soy sauce, mayo, hot sauce)
- Every drink (juice, milk, water)
- Every bread, wrap, tortilla
- Every leftover or prepared food in containers
- Every jar, can, or packaged food with visible contents
- Spices and herbs if visible

CONFIDENCE SCORING:
- 0.95-1.0: Clearly visible, label readable, no doubt
- 0.8-0.94: Clearly visible but label not fully readable
- 0.6-0.79: Partially hidden or blurry but identifiable
- 0.4-0.59: Mostly hidden, educated guess based on shape/colour

OUTPUT FORMAT — Return ONLY a raw JSON array, nothing else:
[{"name": "whole milk", "confidence": 0.95}, {"name": "eggs", "confidence": 0.98}]

DO NOT wrap in markdown. DO NOT add explanation. ONLY the JSON array.`,
    messages: [
      {
        role: 'user',
        content: [
          {
            type: 'image',
            source: {
              type: 'base64',
              media_type: mediaType,
              data: base64Image,
            },
          },
          {
            type: 'text',
            text: 'Identify EVERY food item in this image. Do not miss anything. Check every shelf, every door compartment, every drawer. Read all labels. Be extremely thorough. Return only the JSON array.',
          },
        ],
      },
    ],
  });

  const text =
    response.content[0].type === 'text' ? response.content[0].text : '[]';

  console.log('Claude raw response:', text);

  try {
    let clean = text.trim();
    clean = clean.replace(/```json\s*/g, '').replace(/```\s*/g, '');
    const arrayMatch = clean.match(/\[[\s\S]*\]/);
    if (arrayMatch) {
      clean = arrayMatch[0];
    }
    const result = JSON.parse(clean) as DetectedIngredient[];
    console.log(`Detected ${result.length} ingredients:`, result.map(i => i.name).join(', '));
    return result;
  } catch (e) {
    console.error('Failed to parse:', e, 'Raw:', text);
    return [];
  }
}
