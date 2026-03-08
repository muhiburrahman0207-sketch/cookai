import { NextRequest, NextResponse } from 'next/server';
import { getAuthUserId } from '@/lib/auth';

// In-memory store for local dev (resets on server restart)
let localProfile = {
  id: 'local-dev-user',
  clerk_id: 'local-dev-user',
  diet: 'non_halal',
  allergies: ['none'],
  skill_level: 'beginner',
  fitness_goal: 'none',
  age_group: '18_25',
  onboarding_complete: false,
  created_at: new Date().toISOString(),
};

export async function GET() {
  await getAuthUserId();
  return NextResponse.json(localProfile);
}

export async function PUT(request: NextRequest) {
  await getAuthUserId();
  const body = await request.json();

  const allowedFields = [
    'diet',
    'allergies',
    'skill_level',
    'fitness_goal',
    'age_group',
    'onboarding_complete',
  ];

  for (const field of allowedFields) {
    if (field in body) {
      (localProfile as Record<string, unknown>)[field] = body[field];
    }
  }

  return NextResponse.json({ updated: true });
}
