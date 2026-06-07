import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';
import type { ResumeFormData } from '@/types';
import type { NormalizedJob } from '@/types/jobs';


export interface InterviewQuestion {
  question: string;
  hint:     string;
}

export interface InterviewPrepResult {
  technical:    InterviewQuestion[];
  behavioral:   InterviewQuestion[];
  roleSpecific: InterviewQuestion[];
  keyTechnologies: string[];
  prepTips:     string[];
  salaryEstimate: string;
  redFlags:     string[];
}

function buildFallback(job: NormalizedJob): InterviewPrepResult {
  const skills = job.skills.slice(0, 4);
  return {
    technical: [
      { question: `How have you used ${skills[0] ?? 'your primary tech stack'} in production?`, hint: 'Mention scale, impact, and any challenges solved.' },
      { question: 'Walk me through a system you designed from scratch.', hint: 'Cover requirements gathering, architecture decisions, tradeoffs.' },
      { question: 'How do you approach debugging a production issue under pressure?', hint: 'Talk about observability, reproduction steps, rollback strategy.' },
    ],
    behavioral: [
      { question: 'Tell me about a time you disagreed with your team and how you handled it.', hint: 'Show collaborative resolution, not conflict avoidance.' },
      { question: 'Describe a project where you had to learn something new quickly.', hint: 'Focus on learning strategy and outcomes.' },
      { question: 'How do you prioritize when you have competing deadlines?', hint: 'Mention stakeholder communication and impact-driven decisions.' },
    ],
    roleSpecific: [
      { question: `What interests you most about this ${job.title} role at ${job.company}?`, hint: 'Research the company and connect it to your goals.' },
      { question: `How does your experience prepare you for the ${job.seniority} level expectations here?`, hint: 'Give concrete examples from past roles.' },
    ],
    keyTechnologies: skills,
    prepTips: [
      'Research the company\'s recent product launches and tech blog.',
      'Prepare 3 STAR-format stories covering leadership, failure, and impact.',
      'Have questions ready about the team structure and eng culture.',
    ],
    salaryEstimate: job.salary ?? 'Not disclosed — research industry benchmarks for this role and location.',
    redFlags: [],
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
      return NextResponse.json({ success: true, data: buildFallback(job) });
    }

    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const prompt = `You are a senior interview coach. Given this candidate's resume and job details, generate targeted interview preparation.

CANDIDATE:
Name: ${resume.fullName}
Target Role: ${resume.targetRole}
Skills: ${resume.skills}
Summary: ${resume.summary}
Experience: ${resume.experience.map(e => `${e.title} at ${e.company} (${e.startDate}–${e.current ? 'Present' : e.endDate}): ${e.description.slice(0, 200)}`).join('\n')}

JOB:
Title: ${job.title}
Company: ${job.company}
Location: ${job.location}
Type: ${job.jobType} | ${job.workMode} | ${job.seniority}
Salary: ${job.salary ?? 'Not disclosed'}
Skills required: ${job.skills.join(', ')}
Description: ${job.description.slice(0, 600)}

Return ONLY valid JSON matching this exact schema:
{
  "technical": [{"question": "...", "hint": "..."}],
  "behavioral": [{"question": "...", "hint": "..."}],
  "roleSpecific": [{"question": "...", "hint": "..."}],
  "keyTechnologies": ["string"],
  "prepTips": ["string"],
  "salaryEstimate": "string",
  "redFlags": ["string"]
}

Rules:
- technical: 4 questions testing specific skills from job description
- behavioral: 3 STAR-format questions relevant to the role level
- roleSpecific: 3 questions unique to this company/role
- keyTechnologies: top 5 technologies to master before interview
- prepTips: 4 actionable preparation tips
- salaryEstimate: realistic range based on role, location, seniority (if salary not disclosed, estimate from market data)
- redFlags: any gaps or mismatches the candidate should address proactively (max 3, empty array if none)`;

    const message = await client.chat.completions.create({
      model:      'gpt-4o-mini',
      max_tokens: 1500,
      messages:   [{ role: 'user', content: prompt }],
    });

    const raw = message.choices[0]?.message?.content ?? '';
    const jsonStart = raw.indexOf('{');
    const jsonEnd   = raw.lastIndexOf('}');
    if (jsonStart === -1 || jsonEnd === -1) throw new Error('No JSON in response');

    const result = JSON.parse(raw.slice(jsonStart, jsonEnd + 1)) as InterviewPrepResult;
    return NextResponse.json({ success: true, data: result });

  } catch (err) {
    console.error('[/api/copilot/interview-prep]', err);
    // Return fallback if AI fails — never a 500 to the user
    try {
      const body = await req.clone().json() as { job: NormalizedJob };
      if (body.job) return NextResponse.json({ success: true, data: buildFallback(body.job) });
    } catch { /* ignore */ }
    return NextResponse.json({ success: false, error: 'Interview prep generation failed' }, { status: 500 });
  }
}
