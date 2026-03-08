import { NextRequest, NextResponse } from 'next/server';

export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  // Local dev: no DB, just acknowledge
  return NextResponse.json({ saved: true, id });
}
