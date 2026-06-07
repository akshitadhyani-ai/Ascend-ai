import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';
import type { ResumeFormData } from '@/types';
import type {
  InterviewConfig, InterviewMessage, AnswerEvaluation, InterviewMemory,
} from '@/types/live-interview';
import { PERSONA_META } from '@/types/live-interview';
import { memoryToPromptContext } from '@/lib/interviewMemory';

export interface RespondResponse {
  acknowledgment: string;
  nextQuestion:   string | null;
  isComplete:     boolean;
  sessionPhase:   'main' | 'closing' | 'done';
  evaluation:     AnswerEvaluation;
}

function detectFillerWords(text: string): string[] {
  const fillers = ['um', 'uh', 'like', 'you know', 'basically', 'literally', 'actually', 'so', 'well', 'i mean'];
  const lower   = text.toLowerCase();
  return fillers.filter(f => {
    const re = new RegExp(`\\b${f}\\b`, 'g');
    return (lower.match(re)?.length ?? 0) >= 2;
  });
}

function buildFallbackEval(answer: string): AnswerEvaluation {
  const words = answer.trim().split(/\s+/).filter(Boolean).length;
  const base  = words < 20 ? 4 : words < 60 ? 6 : words < 200 ? 7 : 6;
  return {
    score:       base,
    confidence:  base,
    fluency:     Math.min(10, base + 1),
    correctness: base,
    depth:       Math.max(1, base - 1),
    feedback:    'Use the STAR method (Situation, Task, Action, Result) and include specific metrics.',
    suggestions: [
      'Add specific metrics or numbers to strengthen your answer',
      'Use STAR framework: Situation, Task, Action, Result',
      'Speak at a measured pace and reduce filler words',
    ],
  };
}

function buildFallbackResponse(
  questionNumber: number,
  totalQuestions: number,
  config:  InterviewConfig,
  persona: typeof PERSONA_META[keyof typeof PERSONA_META],
  memory:  InterviewMemory,
): RespondResponse {
  const isComplete = questionNumber >= totalQuestions;
  const isNearEnd  = questionNumber >= totalQuestions - 1;

  const followUps: Record<string, string[]> = {
    technical: [
      'Can you walk me through how you would scale that to 10x traffic?',
      'What were the trade-offs between the approaches you mentioned?',
      'How would you handle a production incident related to that system?',
      ...(memory.mentionedTechnologies.length > 0
        ? [`You mentioned ${memory.mentionedTechnologies[0]} — how deeply have you used it in production?`]
        : []),
    ],
    behavioral: [
      'Tell me about a time you had to influence stakeholders on a technical decision.',
      'Describe a situation where you had to learn something fast under a deadline.',
      'How have you handled strong disagreements with a teammate?',
      'Give me an example of when you improved a process significantly.',
    ],
    hr: [
      `What specifically excites you about a ${config.targetRole} role?`,
      'Where do you see yourself in three years — and what needs to happen to get there?',
      'What do you consider your biggest professional strength — and can you back it with a story?',
      'How do you handle it when feedback pushes back on something you were confident about?',
    ],
    mixed: [
      ...(memory.mentionedProjects.length > 0
        ? [`You mentioned some project work earlier — which one are you most proud of, and why?`]
        : ['Tell me about a project you are most proud of and what made it successful.']),
      'What is your approach to staying current with industry trends?',
      'How do you prioritize when you have multiple competing deadlines?',
    ],
    faang: [
      'Design a distributed rate limiter — walk me through your approach.',
      'How would you optimize a slow database query affecting millions of users?',
      'Walk me through how you would implement a global search feature at scale.',
    ],
    stress: [
      'That answer was too vague. Give me one concrete, measurable example — right now.',
      'If you were our competitor, how would you take us down?',
      'The engineering team just voted against your design. What do you do next?',
    ],
  };

  const modeQs  = followUps[config.interviewMode] ?? followUps.mixed;
  const nextQ   = modeQs[questionNumber % modeQs.length];
  const closing = `Thank you — I've really enjoyed hearing about your background. You've given me a clear picture of how you think and work. We'll review our notes and be in touch on next steps. Before we close, do you have any questions for me?`;

  return {
    acknowledgment: isNearEnd
      ? `We're coming up on the end of our time — let me ask one final question.`
      : questionNumber === 1
      ? `That's helpful context, thank you.`
      : `Interesting — appreciate you sharing that.`,
    nextQuestion:   isComplete ? null : (isNearEnd ? nextQ : nextQ),
    isComplete,
    sessionPhase:   isComplete ? 'done' : isNearEnd ? 'closing' : 'main',
    evaluation:     buildFallbackEval(''),
  };
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json() as {
      userAnswer:     string;
      history:        InterviewMessage[];
      questionNumber: number;
      totalQuestions: number;
      config:         InterviewConfig;
      resume:         ResumeFormData;
      memory?:        InterviewMemory;
      analytics?:     { wordsPerMinute: number; fillerWordCount: number; confidenceScore: number };
    };

    const {
      userAnswer, history, questionNumber, totalQuestions,
      config, resume, memory, analytics,
    } = body;

    if (!userAnswer?.trim()) {
      return NextResponse.json({ success: false, error: 'answer required' }, { status: 400 });
    }

    const persona    = PERSONA_META[config.avatarPersona];
    const isComplete = questionNumber >= totalQuestions;
    const isNearEnd  = questionNumber >= totalQuestions - 1;

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({
        success: true,
        data: buildFallbackResponse(
          questionNumber, totalQuestions, config, persona,
          memory ?? { mentionedTechnologies: [], mentionedProjects: [], mentionedSkills: [], mentionedCompanies: [], topicsExplored: [] },
        ),
      });
    }

    const client = new OpenAI({ apiKey });

    // Cap history to last 12 messages for context window efficiency
    const recentHistory = history.slice(-12).map(m =>
      `${m.role === 'interviewer' ? persona.name : 'Candidate'}: ${m.text.slice(0, 200)}`
    ).join('\n');

    // Memory context: help AI ask informed follow-ups
    const memCtx = memory ? memoryToPromptContext(memory) : '';

    // Analytics signals: hint toward specific coaching
    const analyticsCtx = analytics ? `
CANDIDATE DELIVERY SIGNALS (use to inform evaluation):
- Speaking pace: ${analytics.wordsPerMinute} WPM (ideal: 120–160)
- Filler word count: ${analytics.fillerWordCount} (good = 0–2)
- Confidence score: ${analytics.confidenceScore}/100` : '';

    const fillerWords = detectFillerWords(userAnswer);

    const prompt = `You are ${persona.name}, ${persona.title} at ${persona.company}. Your personality: ${persona.personality}.

You are interviewing ${resume.fullName || 'the candidate'} for a ${config.targetRole} position (${config.experienceLevel} level, ${config.interviewMode} mode). This is question ${questionNumber} of ${totalQuestions}.

CONVERSATION SO FAR:
${recentHistory || '(beginning of interview)'}

CANDIDATE'S LATEST ANSWER:
"${userAnswer.slice(0, 600)}"
${memCtx ? `\nWHAT THE CANDIDATE HAS MENTIONED (use for contextual follow-ups):\n${memCtx}` : ''}
${analyticsCtx}

${isComplete || isNearEnd ? '\nNOTE: This is the last or penultimate question. Wrap up gracefully and warmly.' : ''}

YOUR TASK:
1. Respond as the interviewer — 1–2 natural sentences max. You can:
   - Acknowledge something specific from their answer (don't be generic like "Great answer!")
   - Challenge or probe deeper if something was vague
   - Show human reactions (surprise, curiosity, pushback — match your persona)
2. ${isComplete
    ? 'Give a warm closing. Thank them sincerely, explain next steps briefly.'
    : 'Ask the NEXT question. Make it: (a) contextually relevant to their answer or what they mentioned, (b) appropriate for their experience level, (c) not already covered. Prefer follow-up depth over new topics unless needed.'
  }
3. Evaluate their answer:
   - score (0–10): overall quality
   - confidence (0–10): how assured they sounded
   - fluency (0–10): clarity and structure
   - correctness (0–10): accuracy (for technical questions)
   - depth (0–10): insight and detail level
   - feedback: ONE honest sentence with the most important observation
   - suggestions: 2 specific, actionable tips

Respond ONLY with valid JSON (no markdown):
{
  "acknowledgment": "<1–2 natural interviewer sentences>",
  "nextQuestion": ${isComplete ? 'null' : '"<next question — max 2 sentences>"'},
  "isComplete": ${isComplete},
  "sessionPhase": "${isComplete ? 'done' : isNearEnd ? 'closing' : 'main'}",
  "evaluation": {
    "score": 0,
    "confidence": 0,
    "fluency": 0,
    "correctness": 0,
    "depth": 0,
    "feedback": "<one specific honest sentence>",
    "suggestions": ["<tip 1>", "<tip 2>"]
  }
}`;

    const msg = await client.chat.completions.create({
      model:       'gpt-4o-mini',
      max_tokens:  600,
      temperature: 0.8,
      messages:    [{ role: 'user', content: prompt }],
    });

    const raw   = msg.choices[0]?.message?.content ?? '';
    const match = raw.match(/\{[\s\S]*\}/);
    if (!match) throw new Error('no JSON in response');

    const parsed = JSON.parse(match[0]) as RespondResponse;

    const evaluation: AnswerEvaluation = {
      score:       Math.min(10, Math.max(0, Number(parsed.evaluation?.score)       || 5)),
      confidence:  Math.min(10, Math.max(0, Number(parsed.evaluation?.confidence)  || 5)),
      fluency:     Math.min(10, Math.max(0, Number(parsed.evaluation?.fluency)     || 5)),
      correctness: Math.min(10, Math.max(0, Number(parsed.evaluation?.correctness) || 5)),
      depth:       Math.min(10, Math.max(0, Number(parsed.evaluation?.depth)       || 5)),
      feedback:    parsed.evaluation?.feedback ?? '',
      suggestions: (parsed.evaluation?.suggestions ?? []).slice(0, 3),
    };

    return NextResponse.json({
      success: true,
      data: {
        acknowledgment: parsed.acknowledgment ?? '',
        nextQuestion:   parsed.nextQuestion ?? null,
        isComplete:     parsed.isComplete ?? isComplete,
        sessionPhase:   parsed.sessionPhase ?? 'main',
        evaluation,
        fillerWords,
      } satisfies RespondResponse & { fillerWords: string[] },
    });

  } catch (err) {
    console.error('[/api/interview/live/respond]', err);
    return NextResponse.json({ success: false, error: 'Response generation failed' }, { status: 500 });
  }
}
