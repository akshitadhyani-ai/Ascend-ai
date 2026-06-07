import { NextRequest, NextResponse } from 'next/server';
import { analyzeATS } from '@/lib/ai';
import { computeLocalATS } from '@/lib/fallback';
import type { ResumeFormData, AIModel } from '@/types';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json() as { data: ResumeFormData; model?: AIModel };
    const { data, model } = body;

    if (!data) {
      return NextResponse.json({ success: false, error: 'Resume data required' }, { status: 400 });
    }

    if (process.env.OPENAI_API_KEY) {
      try {
        const result = await analyzeATS(data, model);
        return NextResponse.json({ success: true, data: result });
      } catch (err) {
        console.error('[/api/ats] AI failed:', err);
      }
    }

    // Local fallback
    const result = computeLocalATS(data);
    return NextResponse.json({ success: true, data: result });

  } catch (err) {
    console.error('[/api/ats] Unexpected error:', err);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
