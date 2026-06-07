import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';
import type { ResumeFormData } from '@/types';
import type { IQuestion } from '../generate/route';

export interface EvaluationResult {
  overallScore:      number;   // 0–10
  clarity:           number;   // 0–10
  correctness:       number;   // 0–10
  completeness:      number;   // 0–10
  strengths:         string[];
  improvements:      string[];
  modelAnswer:       string;
  followUpQuestions: string[];
}

function buildFallbackEval(question: IQuestion, answer: string): EvaluationResult {
  const wordCount = answer.trim().split(/\s+/).filter(Boolean).length;
  const base = wordCount < 20 ? 3 : wordCount < 50 ? 5 : wordCount < 100 ? 6 : 7;

  return {
    overallScore:  base,
    clarity:       Math.min(10, base + 1),
    correctness:   base,
    completeness:  Math.max(1, base - 1),
    strengths:     [
      'Attempted to address the question directly',
      'Provided some relevant context',
    ],
    improvements: [
      'Add specific examples with measurable outcomes (numbers, percentages)',
      'Use the STAR method: Situation, Task, Action, Result',
      'Expand on technical details and your unique contribution',
    ],
    modelAnswer: `A strong answer to "${question.question}" should include: a brief context (1-2 sentences), your specific actions and reasoning, and quantified outcomes. Reference concrete examples from your experience.`,
    followUpQuestions: [
      'Can you give a specific example of a challenge you faced in that situation?',
      'What would you do differently if you faced that scenario today?',
    ],
  };
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json() as {
      question: IQuestion;
      answer:   string;
      resume:   ResumeFormData;
    };

    const { question, answer, resume } = body;

    if (!question || !answer?.trim()) {
      return NextResponse.json({ success: false, error: 'question and answer required' }, { status: 400 });
    }

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ success: true, data: buildFallbackEval(question, answer) });
    }

    const client = new OpenAI({ apiKey });

    const resumeCtx = [
      resume.fullName && `Candidate: ${resume.fullName}`,
      resume.targetRole && `Target Role: ${resume.targetRole}`,
      resume.skills && `Skills: ${resume.skills}`,
      resume.experience?.length && `Experience: ${resume.experience.map(e => `${e.title} at ${e.company}`).join('; ')}`,
      resume.projects?.length && `Projects: ${resume.projects.map(p => p.name).join(', ')}`,
    ].filter(Boolean).join('\n');

    const prompt = `You are an expert technical interviewer and career coach evaluating a candidate's interview answer.

CANDIDATE BACKGROUND:
${resumeCtx}

INTERVIEW QUESTION (${question.difficulty} level, track: ${question.id.split('-')[0]}):
"${question.question}"
${question.resumeRef ? `Context: ${question.resumeRef}` : ''}

CANDIDATE'S ANSWER:
"${answer}"

Evaluate this answer and respond with ONLY valid JSON in this exact shape:
{
  "overallScore": <0-10 integer>,
  "clarity": <0-10 integer>,
  "correctness": <0-10 integer>,
  "completeness": <0-10 integer>,
  "strengths": ["<strength 1>", "<strength 2>"],
  "improvements": ["<actionable tip 1>", "<actionable tip 2>", "<actionable tip 3>"],
  "modelAnswer": "<2-4 sentence ideal answer referencing the candidate's actual background>",
  "followUpQuestions": ["<follow-up 1>", "<follow-up 2>"]
}

Scoring guide:
- clarity: How well-structured and articulate is the answer?
- correctness: Is the technical/factual content accurate?
- completeness: Does it fully address all parts of the question?
- overallScore: Weighted average (clarity 30%, correctness 40%, completeness 30%)

Be honest but constructive. Reference the candidate's specific background in modelAnswer.`;

    const msg = await client.chat.completions.create({
      model:      'gpt-4o-mini',
      max_tokens: 800,
      messages:   [{ role: 'user', content: prompt }],
    });

    const raw = (msg.choices[0]?.message?.content ?? '').trim();
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('no JSON in response');

    const parsed = JSON.parse(jsonMatch[0]) as EvaluationResult;

    const clamp = (n: number) => Math.min(10, Math.max(0, Math.round(n)));
    const result: EvaluationResult = {
      overallScore:      clamp(parsed.overallScore ?? 5),
      clarity:           clamp(parsed.clarity ?? 5),
      correctness:       clamp(parsed.correctness ?? 5),
      completeness:      clamp(parsed.completeness ?? 5),
      strengths:         (parsed.strengths ?? []).slice(0, 3),
      improvements:      (parsed.improvements ?? []).slice(0, 3),
      modelAnswer:       parsed.modelAnswer ?? '',
      followUpQuestions: (parsed.followUpQuestions ?? []).slice(0, 2),
    };

    return NextResponse.json({ success: true, data: result });

  } catch (err) {
    console.error('[/api/interview/evaluate]', err);
    return NextResponse.json({ success: false, error: 'Evaluation failed' }, { status: 500 });
  }
}
