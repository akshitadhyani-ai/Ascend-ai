/**
 * AI Job Matching Engine
 * Uses Claude to match resume data against jobs and rank by relevance.
 * Falls back to a deterministic keyword+skill algorithm when API is unavailable.
 */

import type { NormalizedJob, JobMatchResult } from '@/types/jobs';
import type { ResumeFormData } from '@/types';

// ── Deterministic Local Matcher ──────────────────────────────────────────────

function tokenize(text: string): Set<string> {
  return new Set(
    text.toLowerCase()
        .replace(/[^a-z0-9\s.#+]/g, ' ')
        .split(/\s+/)
        .filter(w => w.length > 2),
  );
}

function jaccardScore(a: Set<string>, b: Set<string>): number {
  if (!a.size || !b.size) return 0;
  const aArr = Array.from(a);
  const bArr = Array.from(b);
  const intersection = aArr.filter(x => b.has(x));
  const union = new Set([...aArr, ...bArr]);
  return intersection.length / union.size;
}

export function localMatchScore(resume: ResumeFormData, job: NormalizedJob): JobMatchResult {
  const resumeText = [
    resume.summary,
    resume.skills,
    resume.certifications,
    resume.targetRole,
    ...resume.experience.map(e => `${e.title} ${e.company} ${e.description}`),
    ...resume.projects.map(p => `${p.name} ${p.techStack} ${p.description}`),
  ].filter(Boolean).join(' ');

  const jobText = [job.title, job.description, job.skills.join(' ')].join(' ');

  const resumeTokens = tokenize(resumeText);
  const jobTokens    = tokenize(jobText);

  // Jaccard similarity on full text (30% weight)
  const textScore = jaccardScore(resumeTokens, jobTokens) * 100;

  // Skill overlap (50% weight)
  const resumeSkills  = resume.skills.split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
  const jobSkills     = job.skills.map(s => s.toLowerCase());
  const matchedSkills = resumeSkills.filter(s =>
    jobSkills.some(js => js.includes(s) || s.includes(js)),
  );
  const missingSkills = jobSkills
    .filter(s => !resumeSkills.some(rs => s.includes(rs) || rs.includes(s)))
    .slice(0, 6);
  const skillScore = jobSkills.length > 0
    ? (matchedSkills.length / jobSkills.length) * 100
    : 40;

  // Seniority match (10% weight)
  const seniorityBoost = (() => {
    if (!resume.targetRole) return 0;
    const r = resume.targetRole.toLowerCase();
    const t = job.title.toLowerCase();
    if ((r.includes('senior') && t.includes('senior')) ||
        (r.includes('junior') && (t.includes('junior') || t.includes('entry'))) ||
        (r.includes('lead')   && t.includes('lead')))    return 10;
    if (r.includes('senior') && t.includes('junior'))    return -10;
    return 0;
  })();

  // Title match boost (10% weight)
  const titleBoost = resume.targetRole &&
    job.title.toLowerCase().includes(resume.targetRole.toLowerCase().split(' ')[0])
    ? 10 : 0;

  const finalScore = Math.min(100, Math.max(0, Math.round(
    textScore * 0.3 + skillScore * 0.5 + titleBoost + seniorityBoost,
  )));

  const matchReasons: string[] = [];
  if (matchedSkills.length > 0)
    matchReasons.push(`Matches ${matchedSkills.length} required skills: ${matchedSkills.slice(0, 3).join(', ')}`);
  if (titleBoost)
    matchReasons.push(`Role aligns with your target: ${resume.targetRole}`);
  if (skillScore > 70)
    matchReasons.push('Strong technical skill overlap with job requirements');
  if (seniorityBoost > 0)
    matchReasons.push('Seniority level matches your experience');

  return {
    jobId:         job.id,
    matchScore:    finalScore,
    matchReasons,
    missingSkills,
    suggestions:   missingSkills.length > 0
      ? [`Consider adding these skills: ${missingSkills.slice(0, 3).join(', ')}`]
      : ['Your profile closely matches this role'],
  };
}

// ── Claude AI Matcher ─────────────────────────────────────────────────────────

interface AIScore {
  id:            string;
  matchScore:    number;
  matchReasons:  string[];
  missingSkills: string[];
  whyMatch?:     string;
}

export async function aiMatchJobs(
  resume: ResumeFormData,
  jobs:   NormalizedJob[],
  model?: string,
): Promise<NormalizedJob[]> {
  if (jobs.length === 0) return [];

  if (!process.env.OPENAI_API_KEY) {
    return jobs.map(j => {
      const m = localMatchScore(resume, j);
      return { ...j, matchScore: m.matchScore, matchReasons: m.matchReasons, missingSkills: m.missingSkills };
    });
  }

  // Score top 15 with AI; rest use local scorer (API cost control)
  const BATCH = 15;
  const batch = jobs.slice(0, BATCH);
  const rest  = jobs.slice(BATCH).map(j => {
    const m = localMatchScore(resume, j);
    return { ...j, matchScore: m.matchScore, matchReasons: m.matchReasons, missingSkills: m.missingSkills };
  });

  // Build condensed resume summary for the prompt
  const recentExp = resume.experience
    .slice(0, 2)
    .map(e => `${e.title} @ ${e.company}`)
    .join('; ');

  const prompt = `You are an expert technical recruiter. Score each job for this candidate (0-100).

CANDIDATE:
Target role: ${resume.targetRole || 'Software Engineer'}
Skills: ${resume.skills || 'Not specified'}
Experience: ${recentExp || 'Not specified'}
Summary: ${(resume.summary || '').slice(0, 300)}

JOBS (score each 0-100 based on skill match, role fit, seniority alignment):
${batch.map((j, i) => `[${i}] id="${j.id}"
  Title: ${j.title} | Company: ${j.company}
  Skills needed: ${j.skills.slice(0, 8).join(', ') || 'Not listed'}
  Seniority: ${j.seniority} | Type: ${j.jobType}
  Desc (200 chars): ${j.description.slice(0, 200).replace(/\n/g, ' ')}`).join('\n\n')}

Respond ONLY with a valid JSON array — no markdown, no explanation:
[{"id":"...","matchScore":85,"matchReasons":["reason1","reason2"],"missingSkills":["skill1"],"whyMatch":"one sentence"}]`;

  try {
    const { default: OpenAI } = await import('openai');
    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

    const response = await client.chat.completions.create({
      model:      model ?? 'gpt-4o-mini',
      max_tokens: 2048,
      messages:   [{ role: 'user', content: prompt }],
    });

    const rawText = response.choices[0]?.message?.content ?? '';

    // Strip markdown fences and find the JSON array
    const cleaned = rawText
      .replace(/```json\s*/gi, '')
      .replace(/```\s*/g, '')
      .trim();

    // Extract just the JSON array portion
    const arrayStart = cleaned.indexOf('[');
    const arrayEnd   = cleaned.lastIndexOf(']');
    if (arrayStart === -1 || arrayEnd === -1) throw new Error('No JSON array in response');

    let scores: AIScore[];
    try {
      scores = JSON.parse(cleaned.slice(arrayStart, arrayEnd + 1));
    } catch (parseErr) {
      console.error('[aiMatchJobs] JSON parse failed, using local scores:', parseErr);
      // Fall back: score batch locally
      const localBatch = batch.map(j => {
        const m = localMatchScore(resume, j);
        return { ...j, matchScore: m.matchScore, matchReasons: m.matchReasons, missingSkills: m.missingSkills };
      });
      return [...localBatch, ...rest].sort((a, b) => (b.matchScore ?? 0) - (a.matchScore ?? 0));
    }

    const scoreMap = new Map(scores.map(s => [s.id, s]));

    const scoredBatch = batch.map(j => {
      const ai = scoreMap.get(j.id);
      if (ai) {
        return {
          ...j,
          matchScore:    Math.min(100, Math.max(0, Math.round(ai.matchScore))),
          matchReasons:  Array.isArray(ai.matchReasons) ? ai.matchReasons.slice(0, 4) : [],
          missingSkills: Array.isArray(ai.missingSkills) ? ai.missingSkills.slice(0, 5) : [],
        };
      }
      const m = localMatchScore(resume, j);
      return { ...j, matchScore: m.matchScore, matchReasons: m.matchReasons, missingSkills: m.missingSkills };
    });

    return [...scoredBatch, ...rest].sort((a, b) => (b.matchScore ?? 0) - (a.matchScore ?? 0));

  } catch (err) {
    console.error('[aiMatchJobs] Claude scoring failed, using local scores:', err);
    return [...batch, ...rest]
      .map(j => {
        const m = localMatchScore(resume, j);
        return { ...j, matchScore: m.matchScore, matchReasons: m.matchReasons, missingSkills: m.missingSkills };
      })
      .sort((a, b) => (b.matchScore ?? 0) - (a.matchScore ?? 0));
  }
}

// ── Cover Letter Generator ────────────────────────────────────────────────────

export async function generateCoverLetterHint(
  resume: ResumeFormData,
  job:    NormalizedJob,
): Promise<string> {
  const fallback = `Dear Hiring Manager,

I am excited to apply for the ${job.title} position at ${job.company}. With my background in ${resume.skills.split(',').slice(0, 3).join(', ')}, I am confident I can contribute meaningfully to your team.

${resume.summary ? resume.summary.slice(0, 200) : ''}

I look forward to discussing how my experience aligns with your needs.

Best regards,
${resume.fullName}`;

  if (!process.env.OPENAI_API_KEY) return fallback;

  const prompt = `Write a concise, professional 3-paragraph cover letter.

CANDIDATE: ${resume.fullName} | Target: ${resume.targetRole} | Skills: ${resume.skills.split(',').slice(0, 6).join(', ')}
SUMMARY: ${(resume.summary || '').slice(0, 250)}
EXPERIENCE: ${resume.experience.slice(0, 2).map(e => `${e.title} at ${e.company}`).join('; ')}

JOB: ${job.title} at ${job.company} (${job.location})
SKILLS NEEDED: ${job.skills.slice(0, 8).join(', ')}
DESCRIPTION: ${job.description.slice(0, 400)}

Requirements:
- Max 200 words
- No generic phrases ("I am a passionate...")
- Reference specific skills from both resume and job
- Professional but direct tone
- End with a clear call to action`;

  try {
    const { default: OpenAI } = await import('openai');
    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const res = await client.chat.completions.create({
      model:      'gpt-4o-mini',
      max_tokens: 650,
      messages:   [{ role: 'user', content: prompt }],
    });
    const text = (res.choices[0]?.message?.content ?? '').trim();
    return text || fallback;
  } catch {
    return fallback;
  }
}
