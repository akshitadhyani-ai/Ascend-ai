import { NextRequest, NextResponse } from 'next/server';
import { matchJobDescription } from '@/lib/ai';
import { computeLocalJDMatch } from '@/lib/fallback';
import type { ResumeFormData, AIModel } from '@/types';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json() as {
      data: ResumeFormData;
      jobDescription: string;
      model?: AIModel;
    };
    const { data, jobDescription, model } = body;

    if (!data || !jobDescription) {
      return NextResponse.json(
        { success: false, error: 'Resume data and job description are required' },
        { status: 400 },
      );
    }

    if (process.env.OPENAI_API_KEY) {
      try {
        const result = await matchJobDescription(data, jobDescription, model);
        return NextResponse.json({ success: true, data: result });
      } catch (err) {
        console.error('[/api/jd-match] AI failed:', err);
      }
    }

    const result = computeLocalJDMatch(data, jobDescription);
    return NextResponse.json({ success: true, data: result });

  } catch (err) {
    console.error('[/api/jd-match] Unexpected error:', err);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
