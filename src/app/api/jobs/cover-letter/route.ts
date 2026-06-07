import { NextRequest, NextResponse } from 'next/server';
import type { ResumeFormData } from '@/types';
import type { NormalizedJob } from '@/types/jobs';
import { generateCoverLetterHint } from '@/lib/jobs/matcher';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json() as { resume: ResumeFormData; job: NormalizedJob };
    const { resume, job } = body;

    if (!resume || !job) {
      return NextResponse.json({ success: false, error: 'resume and job required' }, { status: 400 });
    }

    const coverLetter = await generateCoverLetterHint(resume, job);

    return NextResponse.json({ success: true, data: { coverLetter } });
  } catch (err) {
    console.error('[/api/jobs/cover-letter]', err);
    return NextResponse.json({ success: false, error: 'Cover letter generation failed' }, { status: 500 });
  }
}
