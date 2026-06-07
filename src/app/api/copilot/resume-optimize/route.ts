import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';
import type { ResumeFormData } from '@/types';
import type { NormalizedJob } from '@/types/jobs';


export interface KeywordSuggestion {
  keyword: string;
  context: string;
}

export interface BulletImprovement {
  original: string;
  improved: string;
}

export interface ResumeOptimizeResult {
  atsScore:          number;
  missingKeywords:   string[];
  keywordSuggestions: KeywordSuggestion[];
  summaryRewrite:    string;
  bulletImprovements: BulletImprovement[];
  overallTips:       string[];
}

function buildFallback(resume: ResumeFormData, job: NormalizedJob): ResumeOptimizeResult {
  const resumeSkills = resume.skills.toLowerCase();
  const missing = job.skills.filter(s => !resumeSkills.includes(s.toLowerCase())).slice(0, 6);

  return {
    atsScore: 62,
    missingKeywords: missing,
    keywordSuggestions: missing.slice(0, 3).map(k => ({
      keyword: k,
      context: `Add "${k}" to your skills section and mention it in relevant experience bullets.`,
    })),
    summaryRewrite: resume.summary || `Results-driven ${resume.targetRole} with hands-on experience in ${resume.skills.split(',').slice(0, 3).join(', ')}. Proven track record of delivering impactful solutions and collaborating across teams to drive business outcomes.`,
    bulletImprovements: resume.experience.slice(0, 2).map(exp => ({
      original: exp.description.slice(0, 120),
      improved: `• Spearheaded ${exp.title.toLowerCase()} initiatives at ${exp.company}, delivering measurable impact through [quantified outcome]. Collaborated with cross-functional teams to [key achievement].`,
    })),
    overallTips: [
      'Add quantifiable metrics (%, $, users) to at least 3 experience bullets.',
      `Include the exact phrase "${job.title}" in your summary to pass keyword filters.`,
      'Ensure your resume is under 2 pages and saved as a clean single-column PDF.',
      'Move your most relevant skills to the top of the skills section.',
    ],
  };
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json() as { resume: ResumeFormData; job: NormalizedJob };
    const { resume, job } = body;

    if (!resume || !job) {
      return NextResponse.json({ success: false, error: 'resume and job required' }, { status: 400 });
    }

    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json({ success: true, data: buildFallback(resume, job) });
    }

    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const prompt = `You are an expert ATS resume optimizer. Analyze this resume against the job description and provide specific, actionable improvements.

RESUME:
Name: ${resume.fullName}
Target Role: ${resume.targetRole}
Summary: ${resume.summary}
Skills: ${resume.skills}
Experience: ${resume.experience.map(e => `${e.title} at ${e.company}: ${e.description.slice(0, 300)}`).join('\n')}
Education: ${resume.education.map(e => `${e.degree} from ${e.institution}`).join(', ')}

JOB POSTING:
Title: ${job.title}
Company: ${job.company}
Required Skills: ${job.skills.join(', ')}
Description: ${job.description.slice(0, 800)}

Return ONLY valid JSON matching this exact schema:
{
  "atsScore": number,
  "missingKeywords": ["string"],
  "keywordSuggestions": [{"keyword": "string", "context": "string"}],
  "summaryRewrite": "string",
  "bulletImprovements": [{"original": "string", "improved": "string"}],
  "overallTips": ["string"]
}

Rules:
- atsScore: 0-100 integer based on keyword match, formatting, completeness
- missingKeywords: up to 8 important keywords from JD missing from resume
- keywordSuggestions: for top 4 missing keywords, explain exactly where/how to add them
- summaryRewrite: rewrite the candidate's summary to be optimized for this specific job (2-3 sentences, include job title keywords)
- bulletImprovements: pick the 2 weakest experience bullets and rewrite them with stronger action verbs and quantifiable impact
- overallTips: 4 specific improvements the candidate should make`;

    const message = await client.chat.completions.create({
      model:      'gpt-4o-mini',
      max_tokens: 1500,
      messages:   [{ role: 'user', content: prompt }],
    });

    const raw = message.choices[0]?.message?.content ?? '';
    const jsonStart = raw.indexOf('{');
    const jsonEnd   = raw.lastIndexOf('}');
    if (jsonStart === -1 || jsonEnd === -1) throw new Error('No JSON in response');

    const result = JSON.parse(raw.slice(jsonStart, jsonEnd + 1)) as ResumeOptimizeResult;
    return NextResponse.json({ success: true, data: result });

  } catch (err) {
    console.error('[/api/copilot/resume-optimize]', err);
    try {
      const body = await req.clone().json() as { resume: ResumeFormData; job: NormalizedJob };
      if (body.resume && body.job) return NextResponse.json({ success: true, data: buildFallback(body.resume, body.job) });
    } catch { /* ignore */ }
    return NextResponse.json({ success: false, error: 'Resume optimization failed' }, { status: 500 });
  }
}
