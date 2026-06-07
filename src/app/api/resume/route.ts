import { NextRequest, NextResponse } from 'next/server';
import { generateResumeHTML } from '@/lib/ai';
import { generateLocalResume, } from '@/lib/fallback';
import { stripMarkdownFences, isValidHtml } from '@/lib/utils';
import type { ResumeFormData, AIModel } from '@/types';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json() as { data: ResumeFormData; model?: AIModel };
    const { data, model } = body;

    if (!data?.fullName) {
      return NextResponse.json({ success: false, error: 'Resume data is required' }, { status: 400 });
    }

    // Try AI generation first
    if (process.env.OPENAI_API_KEY) {
      try {
        const raw  = await generateResumeHTML(data, model);
        const html = stripMarkdownFences(raw);

        if (isValidHtml(html)) {
          return NextResponse.json({ success: true, data: { html, usedFallback: false } });
        }
      } catch (aiErr) {
        console.error('[/api/resume] AI generation failed:', aiErr);
        // fall through to local fallback
      }
    }

    // Local fallback — always works
    const html = generateLocalResume(data);
    return NextResponse.json({ success: true, data: { html, usedFallback: true } });

  } catch (err) {
    console.error('[/api/resume] Unexpected error:', err);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
