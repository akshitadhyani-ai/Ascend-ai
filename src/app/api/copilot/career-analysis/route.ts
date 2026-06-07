import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';
import type { ResumeFormData } from '@/types';
import type { JobApplication } from '@/types/jobs';


export interface SalaryBand {
  min:      number;
  max:      number;
  currency: string;
  display:  string;
}

export interface CareerAnalysisResult {
  marketabilityScore: number;
  strengths:          string[];
  gaps:               string[];
  recommendedSkills:  string[];
  careerTrajectory:   string;
  salaryBand:         SalaryBand;
  competitiveness:    string;
  nextSteps:          string[];
  industryOutlook:    string;
}

function buildFallback(resume: ResumeFormData): CareerAnalysisResult {
  const skills = resume.skills.split(',').map(s => s.trim()).filter(Boolean);
  return {
    marketabilityScore: 68,
    strengths: [
      `Strong foundation in ${skills.slice(0, 3).join(', ')}`,
      'Demonstrated multi-role experience across different organizations',
      'Clear career progression with increasing responsibility',
    ],
    gaps: [
      'Resume lacks quantifiable metrics and impact numbers',
      'No visible open-source contributions or portfolio projects',
      'Leadership and cross-functional collaboration examples could be stronger',
    ],
    recommendedSkills: ['System Design', 'Cloud Architecture (AWS/GCP)', 'Data-Driven Decision Making', 'Technical Leadership'],
    careerTrajectory: `Based on your background as a ${resume.targetRole}, you're well-positioned for senior individual contributor or early management roles. Focus on building leadership experience and system-level thinking.`,
    salaryBand: { min: 800000, max: 2000000, currency: 'INR', display: '₹8L – ₹20L' },
    competitiveness: 'Moderate — you\'re competitive for mid-level roles but need stronger differentiation for senior positions.',
    nextSteps: [
      'Add 2-3 portfolio projects that showcase end-to-end problem solving',
      'Get AWS/GCP certification to strengthen cloud credibility',
      'Start contributing to open source in your primary tech area',
      'Target companies where your current tech stack is the primary language',
    ],
    industryOutlook: 'Positive — demand for your skill set continues to grow, particularly in product-led companies and fintech.',
  };
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json() as { resume: ResumeFormData; applications?: JobApplication[] };
    const { resume, applications = [] } = body;

    if (!resume) {
      return NextResponse.json({ success: false, error: 'resume required' }, { status: 400 });
    }

    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json({ success: true, data: buildFallback(resume) });
    }

    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const appSummary = applications.length > 0
      ? `Applied to ${applications.length} jobs. Statuses: ${Array.from(new Set(applications.map(a => a.status))).join(', ')}. Companies: ${applications.slice(0, 5).map(a => a.company).join(', ')}.`
      : 'No applications recorded yet.';

    const prompt = `You are a senior career coach and talent market expert. Analyze this candidate's profile and provide comprehensive career intelligence.

CANDIDATE PROFILE:
Name: ${resume.fullName}
Target Role: ${resume.targetRole}
Location: ${resume.location}
Summary: ${resume.summary}
Skills: ${resume.skills}
Experience: ${resume.experience.map(e => `${e.title} at ${e.company} (${e.startDate}–${e.current ? 'Present' : e.endDate})`).join('; ')}
Education: ${resume.education.map(e => `${e.degree} from ${e.institution} (${e.year})`).join('; ')}
Certifications: ${resume.certifications || 'None listed'}
Projects: ${resume.projects.map(p => p.name).join(', ') || 'None listed'}

JOB SEARCH ACTIVITY:
${appSummary}

Return ONLY valid JSON matching this exact schema:
{
  "marketabilityScore": number,
  "strengths": ["string"],
  "gaps": ["string"],
  "recommendedSkills": ["string"],
  "careerTrajectory": "string",
  "salaryBand": {"min": number, "max": number, "currency": "INR", "display": "string"},
  "competitiveness": "string",
  "nextSteps": ["string"],
  "industryOutlook": "string"
}

Rules:
- marketabilityScore: 0-100 score reflecting how competitive this candidate is in today's market
- strengths: 3-4 genuine strengths based on profile evidence
- gaps: 3-4 specific, actionable gaps (not generic advice)
- recommendedSkills: top 4-5 skills to learn that would most improve marketability for their target role
- careerTrajectory: 2-3 sentence honest assessment of where their career is headed and what path makes sense
- salaryBand: realistic market rate for their target role, experience, location in INR (adjust if location suggests USD)
- competitiveness: one honest sentence on how they stack up against other candidates
- nextSteps: 4 prioritized, specific actions to take in the next 30-60 days
- industryOutlook: 1-2 sentences on market demand for their skill set`;

    const message = await client.chat.completions.create({
      model:      'gpt-4o-mini',
      max_tokens: 1500,
      messages:   [{ role: 'user', content: prompt }],
    });

    const raw = message.choices[0]?.message?.content ?? '';
    const jsonStart = raw.indexOf('{');
    const jsonEnd   = raw.lastIndexOf('}');
    if (jsonStart === -1 || jsonEnd === -1) throw new Error('No JSON in response');

    const result = JSON.parse(raw.slice(jsonStart, jsonEnd + 1)) as CareerAnalysisResult;
    return NextResponse.json({ success: true, data: result });

  } catch (err) {
    console.error('[/api/copilot/career-analysis]', err);
    try {
      const body = await req.clone().json() as { resume: ResumeFormData };
      if (body.resume) return NextResponse.json({ success: true, data: buildFallback(body.resume) });
    } catch { /* ignore */ }
    return NextResponse.json({ success: false, error: 'Career analysis failed' }, { status: 500 });
  }
}
