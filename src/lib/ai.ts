import OpenAI from 'openai';
import type {
  ResumeFormData,
  ATSResult,
  JDMatchResult,
  AIModel,
} from '@/types';

// ── Client (server-side only) ───────────────────────────────────────────────

function getClient(): OpenAI {
  const key = process.env.OPENAI_API_KEY;
  if (!key) throw new Error('OPENAI_API_KEY is not set in environment variables');
  return new OpenAI({ apiKey: key });
}

const DEFAULT_MODEL: AIModel = 'gpt-4.1';
const FAST_MODEL:    AIModel = 'gpt-4o-mini';

// ── Helper: call AI with a single user prompt ──────────────────────────────

export async function callAI(
  prompt: string,
  model: AIModel = DEFAULT_MODEL,
  maxTokens = 1200,
): Promise<string> {
  const client   = getClient();
  const response = await client.chat.completions.create({
    model,
    max_tokens: maxTokens,
    messages:   [{ role: 'user', content: prompt }],
  });
  return response.choices[0]?.message?.content ?? '';
}

// ── Helper: call AI with streaming, returns full text ──────────────────────

export async function callAIStream(
  prompt: string,
  onChunk: (text: string) => void,
  model: AIModel = DEFAULT_MODEL,
  maxTokens = 1000,
): Promise<string> {
  const client = getClient();
  let full = '';
  const stream = await client.chat.completions.create({
    model,
    max_tokens: maxTokens,
    messages:   [{ role: 'user', content: prompt }],
    stream:     true,
  });
  for await (const chunk of stream) {
    const text = chunk.choices[0]?.delta?.content ?? '';
    if (text) {
      full += text;
      onChunk(text);
    }
  }
  return full;
}

// Back-compat aliases
export const callClaude       = callAI;
export const callClaudeStream = callAIStream;

// ── Resume generation ──────────────────────────────────────────────────────

export async function generateResumeHTML(
  data: ResumeFormData,
  model: AIModel = DEFAULT_MODEL,
): Promise<string> {
  const expLines = (data.experience ?? []).map(e =>
    `${e.title} at ${e.company} (${e.startDate}–${e.endDate}): ${e.description}`,
  ).join('\n');

  const eduLines = (data.education ?? []).map(e =>
    `${e.degree}, ${e.institution} (${e.year}), CGPA: ${e.cgpa}`,
  ).join('\n');

  const projLines = (data.projects ?? []).map(p =>
    `${p.name} | ${p.techStack}: ${p.description}`,
  ).join('\n');

  const prompt = [
    'Create a professional, ATS-optimized, single-page resume in clean HTML.',
    'Rules:',
    '- ONLY inline styles (no <style> tags, no classes, no external CSS)',
    '- Background: #ffffff, body text: #1a1a2e, accent color: #6c63ff',
    '- Font: Arial, Helvetica, sans-serif',
    '- Improve ALL bullet points with action verbs + quantified metrics',
    '- Improve summary: make it punchy, ATS-friendly, 3–4 sentences',
    '- Wrap in a single <div style="max-width:780px; ..."> — no <html>/<body>',
    '- Return ONLY the raw HTML — no markdown, no ```, no explanation',
    '',
    'RESUME DATA:',
    `Name: ${data.fullName}`,
    `Target Role: ${data.targetRole}`,
    `Email: ${data.email} | Phone: ${data.phone}`,
    `LinkedIn: ${data.linkedin} | Portfolio: ${data.portfolio}`,
    `Location: ${data.location}`,
    `Summary: ${data.summary}`,
    '',
    'EXPERIENCE:',
    expLines || '(none provided)',
    '',
    'EDUCATION:',
    eduLines || '(none provided)',
    '',
    'SKILLS: ' + (data.skills || '(none)'),
    'CERTIFICATIONS: ' + (data.certifications || '(none)'),
    '',
    'PROJECTS:',
    projLines || '(none provided)',
    '',
    'Return ONLY valid HTML starting with <div.',
  ].join('\n');

  const raw = await callAI(prompt, model, 1800);
  return raw
    .replace(/^```html\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```\s*$/, '')
    .trim();
}

// ── ATS Analysis ───────────────────────────────────────────────────────────

export async function analyzeATS(
  data: ResumeFormData,
  model: AIModel = DEFAULT_MODEL,
): Promise<ATSResult> {
  const expDesc = (data.experience ?? []).map(e => e.description).join(' ');

  const prompt = [
    `Analyze this resume for the role "${data.targetRole}".`,
    'Return ONLY a valid JSON object — no markdown, no explanation.',
    '',
    'Schema:',
    JSON.stringify({
      overallScore: 78,
      rating: 'Good',
      ratingDesc: 'One sentence',
      sections: {
        contact: 90, summary: 72, experience: 75, skills: 80,
        education: 85, formatting: 88, keywords: 60, actionVerbs: 70,
      },
      suggestions: [
        { type: 'warn', title: 'Example', detail: 'Example detail' },
      ],
      missingKeywords: ['keyword1'],
      badges: ['Badge1'],
    }),
    '',
    'RESUME DATA:',
    `Name: ${data.fullName} | Role: ${data.targetRole}`,
    `Summary: ${data.summary}`,
    `Experience: ${expDesc}`,
    `Skills: ${data.skills}`,
    `Education: ${(data.education ?? []).map(e => e.degree + ' ' + e.institution).join('; ')}`,
    `Projects: ${(data.projects ?? []).map(p => p.description).join('; ')}`,
    '',
    'Return ONLY the JSON.',
  ].join('\n');

  const raw   = await callAI(prompt, model, 1200);
  const clean = raw.replace(/```json|```/g, '').trim();
  const start = clean.indexOf('{');
  const end   = clean.lastIndexOf('}');
  if (start === -1 || end === -1) throw new Error('No JSON object in ATS response');
  return JSON.parse(clean.slice(start, end + 1)) as ATSResult;
}

// ── JD Match ───────────────────────────────────────────────────────────────

export async function matchJobDescription(
  data: ResumeFormData,
  jobDescription: string,
  model: AIModel = DEFAULT_MODEL,
): Promise<JDMatchResult> {
  const expDesc = (data.experience ?? []).map(e => e.description).join(' ');

  const prompt = [
    'Compare this resume against the job description.',
    'Return ONLY valid JSON — no markdown, no explanation.',
    '',
    'Schema:',
    JSON.stringify({
      matchScore: 67,
      status: 'Partial Match',
      missingSkills: ['skill1'],
      missingKeywords: ['kw1'],
      strongMatches: ['skill2'],
      topSuggestions: ['suggestion1'],
    }),
    '',
    `Resume skills: ${data.skills}`,
    `Experience: ${expDesc.substring(0, 400)}`,
    '',
    'Job Description:',
    jobDescription.substring(0, 800),
    '',
    'Return ONLY the JSON.',
  ].join('\n');

  const raw   = await callAI(prompt, model, 800);
  const clean = raw.replace(/```json|```/g, '').trim();
  const start = clean.indexOf('{');
  const end   = clean.lastIndexOf('}');
  if (start === -1 || end === -1) throw new Error('No JSON object in JD match response');
  return JSON.parse(clean.slice(start, end + 1)) as JDMatchResult;
}

// ── Text enhancement ───────────────────────────────────────────────────────

export async function enhanceSummary(
  current: string,
  role: string,
  skills: string,
  model: AIModel = FAST_MODEL,
): Promise<string> {
  const prompt = [
    `Rewrite this professional summary for a ${role} position.`,
    'Requirements: ATS-friendly, 3–4 sentences, strong action verbs, mentions key technologies.',
    '',
    `Current: "${current}"`,
    `Role: ${role}`,
    `Skills: ${skills}`,
    '',
    'Return ONLY the improved summary text.',
  ].join('\n');
  return callAI(prompt, model, 500);
}

export async function enhanceBullets(
  description: string,
  title: string,
  company: string,
  model: AIModel = FAST_MODEL,
): Promise<string> {
  const prompt = [
    `Transform these bullet points into 4–5 powerful, ATS-optimized achievements.`,
    `Role: ${title} at ${company}`,
    '',
    `Original:\n${description}`,
    '',
    'Requirements:',
    '- Each bullet starts with • followed by a strong action verb',
    '- Include quantified metrics (%, users, ms) — estimate plausibly',
    '- Include specific technologies',
    '',
    'Return ONLY the bullet points.',
  ].join('\n');
  return callAI(prompt, model, 600);
}

export async function enhanceProject(
  name: string,
  techStack: string,
  description: string,
  model: AIModel = FAST_MODEL,
): Promise<string> {
  const prompt = [
    'Transform this project description into an impactful, ATS-friendly resume entry.',
    '',
    `Project: ${name}`,
    `Tech Stack: ${techStack}`,
    `Original: "${description}"`,
    '',
    'Format:',
    '1. One powerful impact sentence',
    '2. Three bullet points starting with • (technical challenge, quantified outcome, technologies)',
    '',
    'Return ONLY the formatted description.',
  ].join('\n');
  return callAI(prompt, model, 500);
}

export async function suggestSkills(
  role: string,
  existingSkills: string,
  model: AIModel = FAST_MODEL,
): Promise<string> {
  const prompt = [
    `Suggest 8–10 missing in-demand skills for the role "${role}".`,
    `Existing skills: ${existingSkills}`,
    '',
    'Format:',
    '**High-Priority Missing Skills:**',
    '• Skill — one-line reason',
    '',
    '**Trending Technologies:**',
    '• Tech — one-line reason',
    '',
    'Be specific for 2025 market demand.',
  ].join('\n');
  return callAI(prompt, model, 600);
}
