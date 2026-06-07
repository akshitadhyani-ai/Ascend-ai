import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';
import type { ResumeFormData } from '@/types';
import type { InterviewConfig } from '@/types/live-interview';
import { PERSONA_META } from '@/types/live-interview';
import { generateId } from '@/lib/utils';

export interface SessionInitResponse {
  sessionId:        string;
  greeting:         string;
  firstQuestion:    string;
  questionType:     string;
  interviewerName:  string;
  interviewerTitle: string;
  totalQuestions:   number;
}

const DURATION_TO_QUESTIONS: Record<number, number> = {
  15: 6, 30: 10, 45: 14, 60: 18,
};

const EXPERIENCE_CONTEXT: Record<string, string> = {
  entry:  'entry-level candidate (0–2 years experience) — ask foundational questions, assess learning ability',
  mid:    'mid-level professional (3–5 years) — probe practical experience and independent contributions',
  senior: 'senior professional (6–10 years) — focus on architecture, leadership, and complex trade-offs',
  staff:  'staff / principal level (10+ years) — expect strategic vision, org impact, and deep technical mastery',
};

const MODE_CONTEXT: Record<string, string> = {
  hr:         'HR / culture fit — motivations, values, career trajectory',
  technical:  'technical depth — architecture, system design, algorithms, debugging',
  behavioral: 'behavioral / situational — STAR-based stories, leadership, conflict resolution',
  mixed:      'full-spectrum — mix of HR, technical, and behavioral questions',
  faang:      'FAANG-style — system design, algorithms, coding concepts, behavioral leadership',
  stress:     'stress interview — challenging follow-ups, ambiguity, pressure scenarios',
};

function buildFallback(config: InterviewConfig, persona: typeof PERSONA_META[keyof typeof PERSONA_META]): SessionInitResponse {
  const totalQ    = DURATION_TO_QUESTIONS[config.duration] ?? 10;
  const expLabel  = EXPERIENCE_CONTEXT[config.experienceLevel] ?? 'professional';
  const greeting  = `Hi, I'm ${persona.name}, ${persona.title} at ${persona.company}. Really glad you could make it today. We have about ${config.duration} minutes together, and I'd like to make this feel like a real conversation rather than just a Q&A. We'll cover ${config.interviewMode === 'mixed' ? 'a bit of everything' : config.interviewMode} topics for the ${config.targetRole} role. Feel free to think out loud as you go — I find that's where the most interesting answers come from. Ready to get started?`;

  const firstQs: Record<string, string> = {
    hr:         `Let's start easy — can you walk me through your background and what specifically drew you to the ${config.targetRole} path?`,
    technical:  `I'd love to start with something practical. Can you walk me through a technically challenging problem you solved recently — what made it hard, and how did you approach it?`,
    behavioral: `Let's start with a story. Can you tell me about a time you had to deliver results under real pressure — what was the situation, and what did you do?`,
    mixed:      `Let's begin with the basics. Can you introduce yourself and tell me about the experience that's most directly relevant to a ${config.targetRole} role?`,
    faang:      `I like to start with something substantive. Walk me through how you'd design a URL shortener — we'll start high-level and then I'll push on specific trade-offs.`,
    stress:     `We're going to get right into it. In 90 seconds — why are you the best candidate for this ${config.targetRole} role? I've talked to twelve people today. Convince me.`,
  };

  return {
    sessionId:        generateId(),
    greeting,
    firstQuestion:    firstQs[config.interviewMode] ?? firstQs.mixed,
    questionType:     config.interviewMode === 'technical' ? 'technical' : 'hr',
    interviewerName:  persona.name,
    interviewerTitle: persona.title,
    totalQuestions:   totalQ,
  };
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json() as { resume: ResumeFormData; config: InterviewConfig };
    const { resume, config } = body;

    if (!config?.targetRole) {
      return NextResponse.json({ success: false, error: 'config required' }, { status: 400 });
    }

    const persona = PERSONA_META[config.avatarPersona];
    const totalQ  = DURATION_TO_QUESTIONS[config.duration] ?? 10;

    const skills      = resume.skills?.split(',').map(s => s.trim()).filter(Boolean) ?? [];
    const experiences = resume.experience?.slice(0, 3).map(e => `${e.title} at ${e.company}`).join('; ') ?? 'N/A';
    const projects    = resume.projects?.slice(0, 3).map(p => p.name).join(', ') ?? 'none listed';

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ success: true, data: buildFallback(config, persona) });
    }

    const client = new OpenAI({ apiKey });

    const prompt = `You are ${persona.name}, ${persona.title} at ${persona.company}. Your personality: ${persona.personality}.

You are opening a ${config.duration}-minute ${MODE_CONTEXT[config.interviewMode] ?? config.interviewMode} interview for a ${config.targetRole} position.

CANDIDATE PROFILE:
- Experience level: ${EXPERIENCE_CONTEXT[config.experienceLevel] ?? config.experienceLevel}
- Skills: ${skills.join(', ') || 'not listed'}
- Work history: ${experiences}
- Projects: ${projects}
- Name: ${resume.fullName || 'the candidate'}
${config.jobDescription ? `\nJOB DESCRIPTION (key extract):\n${config.jobDescription.slice(0, 500)}` : ''}

INSTRUCTIONS:
1. Write a warm, natural opening (2–3 sentences MAX). Sound like a real human — not a robot. Mention your name, your company, and set the conversational tone. Match your persona personality.
2. Ask one strong first question that is tailored to this specific candidate's background. Make it open-ended and relevant to their experience level. Do NOT use generic questions like "tell me about yourself" — make it specific.

Respond ONLY with valid JSON, no markdown fences:
{
  "greeting": "<natural 2-3 sentence opening — conversational, warm, persona-authentic>",
  "firstQuestion": "<one targeted opening question based on their actual background>",
  "questionType": "hr|technical|behavioral|resume-based"
}`;

    const msg = await client.chat.completions.create({
      model:       'gpt-4o-mini',
      max_tokens:  400,
      temperature: 0.85,
      messages:    [{ role: 'user', content: prompt }],
    });

    const raw   = msg.choices[0]?.message?.content ?? '';
    const match = raw.match(/\{[\s\S]*\}/);
    if (!match) throw new Error('no JSON in response');

    const parsed = JSON.parse(match[0]);

    return NextResponse.json({
      success: true,
      data: {
        sessionId:        generateId(),
        greeting:         parsed.greeting ?? '',
        firstQuestion:    parsed.firstQuestion ?? '',
        questionType:     parsed.questionType ?? 'hr',
        interviewerName:  persona.name,
        interviewerTitle: persona.title,
        totalQuestions:   totalQ,
      } satisfies SessionInitResponse,
    });

  } catch (err) {
    console.error('[/api/interview/live/session]', err);
    return NextResponse.json({ success: false, error: 'Session init failed' }, { status: 500 });
  }
}
