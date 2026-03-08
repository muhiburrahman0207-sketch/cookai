import { NextRequest, NextResponse } from 'next/server';
import { getAuthUserId } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase/server';
import { detectIngredients } from '@/lib/anthropic/detect-ingredients';

export async function POST(request: NextRequest) {
  const userId = await getAuthUserId();

  try {
    const formData = await request.formData();
    const image = formData.get('image') as File;

    if (!image) {
      return NextResponse.json({ error: 'no_image' }, { status: 400 });
    }

    if (image.size > 10 * 1024 * 1024) {
      return NextResponse.json({ error: 'image_too_large' }, { status: 413 });
    }

    // Convert image to base64
    const buffer = await image.arrayBuffer();
    const base64 = Buffer.from(buffer).toString('base64');
    const mediaType = (image.type || 'image/jpeg') as
      | 'image/jpeg'
      | 'image/png'
      | 'image/webp';

    // Detect ingredients using Claude
    const ingredients = await detectIngredients(base64, mediaType);

    if (ingredients.length === 0) {
      return NextResponse.json({ error: 'no_food_detected' }, { status: 422 });
    }

    // Check allergens against stored profile
    const allergenWarnings: string[] = [];
    const allergenKeywords: Record<string, string[]> = {
      nuts: ['nuts', 'peanuts', 'almonds', 'cashews', 'walnuts', 'pecans'],
      dairy: ['milk', 'cheese', 'butter', 'cream', 'yoghurt', 'yogurt'],
      gluten: ['bread', 'flour', 'pasta', 'wheat', 'cereal'],
    };

    // Try to get user allergies from localStorage via profile API
    try {
      const { data: user } = await supabaseAdmin
        .from('users')
        .select('id, allergies')
        .eq('clerk_id', userId)
        .single();

      if (user?.allergies) {
        for (const allergy of user.allergies) {
          if (allergy === 'none') continue;
          const keywords = allergenKeywords[allergy] || [];
          const found = ingredients.some((i) =>
            keywords.some((k) => i.name.toLowerCase().includes(k))
          );
          if (found) allergenWarnings.push(allergy);
        }
      }
    } catch {
      // DB not configured yet, skip allergen check
    }

    const scanId = crypto.randomUUID();

    return NextResponse.json({
      scan_id: scanId,
      ingredients,
      allergen_warnings: allergenWarnings,
      image_url: '',
    });
  } catch (error) {
    console.error('Scan error:', error);
    return NextResponse.json(
      { error: 'detection_failed', message: 'Failed to detect ingredients' },
      { status: 500 }
    );
  }
}
