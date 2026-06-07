import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';
import type { ResumeFormData } from '@/types';
import type {
  LiveInterviewSession, InterviewReport, QuestionBreakdown, SessionAnalytics,
} from '@/types/live-interview';

function buildFallbackReport(
  session:          LiveInterviewSession,
  resume:           ResumeFormData,
  sessionAnalytics?: SessionAnalytics,
): InterviewReport {
  const candidateMsgs   = session.messages.filter(m => m.role === 'candidate');
  const interviewerMsgs = session.messages.filter(m => m.role === 'interviewer');
  const evals           = candidateMsgs.map(m => m.evaluation).filter(Boolean);

  const avgScore = evals.length
    ? Math.round(evals.reduce((s, e) => s + (e!.score ?? 5), 0) / evals.length * 10)
    : 55;

  const breakdown: QuestionBreakdown[] = interviewerMsgs
    .filter(m => m.questionType)
    .slice(0, candidateMsgs.length)
    .map((q, i) => ({
      question:    q.text.slice(0, 300),
      answer:      candidateMsgs[i]?.text?.slice(0, 300) ?? '',
      score:       (candidateMsgs[i]?.evaluation?.score ?? 5) * 10,
      idealAnswer: 'A strong answer uses the STAR method with specific, quantified results.',
      feedback:    candidateMsgs[i]?.evaluation?.feedback ?? 'Add more specificity and concrete examples.',
    }));

  const duration = Math.round((Date.now() - session.startTime) / 1000 / 60);

  // Incorporate client-side analytics into scores
  const confScore = sessionAnalytics?.avgConfidence
    ? Math.round((avgScore + sessionAnalytics.avgConfidence) / 2)
    : Math.max(0, avgScore - 5);

  const commScore = sessionAnalytics
    ? Math.min(100, Math.round(100 - (sessionAnalytics.totalFillerWords / Math.max(1, sessionAnalytics.answerCount)) * 4))
    : Math.max(0, avgScore - 3);

  return {
    sessionId:          session.id,
    duration,
    overallScore:       avgScore,
    technicalScore:     Math.min(100, avgScore + 5),
    communicationScore: commScore,
    behavioralScore:    Math.min(100, avgScore + 2),
    confidenceScore:    confScore,
    hiringProbability:  Math.min(95, Math.max(20, avgScore)),
    strengths: [
      `Completed a ${duration}-minute interview for ${session.config.targetRole}`,
      'Engaged thoughtfully with all questions',
      'Demonstrated experience across multiple dimensions',
    ],
    weaknesses: [
      'Answers could benefit from more specific examples and metrics',
      'Consider using the STAR framework more consistently',
    ],
    improvements: [
      'Include specific metrics in every example (e.g., "reduced load time by 40%")',
      'Use STAR method: Situation, Task, Action, Result',
      'Prepare 3–5 strong stories adaptable to different question types',
      'Research the company and role deeply before the real interview',
    ],
    questionBreakdown: breakdown,
    transcript:        session.messages,
    recommendation:    avgScore >= 72 ? 'Hire' : avgScore >= 50 ? 'On the Fence' : 'No Hire',
    nextSteps: [
      'Review the ideal answers in the breakdown above',
      'Practice again — focus on questions you found hardest',
      'Use the AI Copilot tab for personalized career coaching',
      'Optimize your resume with the ATS Score tool before applying',
    ],
    analyticsInsights: sessionAnalytics ? [
      `Average speaking pace: ${sessionAnalytics.avgWordsPerMinute} WPM`,
      `Total filler words: ${sessionAnalytics.totalFillerWords}`,
      `Average response length: ${sessionAnalytics.avgResponseLength} words`,
    ] : [],
  };
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json() as {
      session:           LiveInterviewSession;
      resume:            ResumeFormData;
      sessionAnalytics?: SessionAnalytics;
    };
    const { session, resume, sessionAnalytics } = body;

    if (!session?.id) {
      return NextResponse.json({ success: false, error: 'session required' }, { status: 400 });
    }

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ success: true, data: buildFallbackReport(session, resume, sessionAnalytics) });
    }

    const client = new OpenAI({ apiKey });

    const candidateMsgs = session.messages.filter(m => m.role === 'candidate');
    const interviewMsgs = session.messages.filter(m => m.role === 'interviewer');

    const evalSummary = candidateMsgs.map((m, i) => ({
      q:           interviewMsgs[i]?.text?.slice(0, 150) ?? `Question ${i + 1}`,
      a:           m.text.slice(0, 250),
      score:       m.evaluation?.score ?? 'N/A',
      depth:       m.evaluation?.depth ?? 'N/A',
      confidence:  m.evaluation?.confidence ?? 'N/A',
      feedback:    m.evaluation?.feedback ?? '',
      wordCount:   m.analytics?.wordCount ?? 0,
      wpm:         m.analytics?.wordsPerMinute ?? 0,
      fillers:     m.analytics?.fillerWordCount ?? 0,
    }));

    const duration = Math.round((Date.now() - session.startTime) / 1000 / 60);

    // Analytics summary for report context
    const analyticsSection = sessionAnalytics ? `
DELIVERY ANALYTICS:
- Average speaking pace: ${sessionAnalytics.avgWordsPerMinute} WPM (ideal: 120–160)
- Average response length: ${sessionAnalytics.avgResponseLength} words
- Total filler words used: ${sessionAnalytics.totalFillerWords} across ${sessionAnalytics.answerCount} answers
- Average confidence score: ${sessionAnalytics.avgConfidence}/100
- Total speaking time: ${sessionAnalytics.totalSpeakingTime}s` : '';

    const prompt = `Generate a comprehensive, honest, and specific post-interview report for this live mock interview.

CANDIDATE: ${resume.fullName || 'Candidate'}
ROLE: ${session.config.targetRole}
EXPERIENCE LEVEL: ${session.config.experienceLevel}
DURATION: ${duration} minutes
INTERVIEW TYPE: ${session.config.interviewMode}
DIFFICULTY: ${session.config.difficulty}
COMPANY TYPE: ${session.config.companyType}
${analyticsSection}

Q&A BREAKDOWN (${evalSummary.length} questions answered):
${JSON.stringify(evalSummary, null, 2)}

INSTRUCTIONS:
- Be honest and specific — mention actual things the candidate said
- Communication score should factor in their delivery analytics (WPM, fillers)
- Confidence score should reflect both their delivery and content confidence
- Strengths: name at least one specific thing they did well
- Weaknesses: be direct but constructive
- Improvements: make them actionable with examples
- Analytics insights: translate the delivery numbers into plain-English coaching tips

Respond ONLY with valid JSON (no markdown fences):
{
  "overallScore": <0-100>,
  "technicalScore": <0-100>,
  "communicationScore": <0-100>,
  "behavioralScore": <0-100>,
  "confidenceScore": <0-100>,
  "hiringProbability": <0-100>,
  "strengths": ["<specific strength 1>", "<specific strength 2>", "<specific strength 3>"],
  "weaknesses": ["<honest weakness 1>", "<honest weakness 2>"],
  "improvements": ["<actionable improvement 1>", "<actionable improvement 2>", "<actionable improvement 3>", "<actionable improvement 4>"],
  "questionBreakdown": [
    {
      "question": "<question text>",
      "answer": "<candidate answer summary — 1-2 sentences>",
      "score": <0-100>,
      "idealAnswer": "<what a strong answer would include — be specific>",
      "feedback": "<targeted, specific feedback on this answer>"
    }
  ],
  "recommendation": "Strong Hire|Hire|On the Fence|No Hire",
  "nextSteps": ["<actionable next step 1>", "<actionable next step 2>", "<actionable next step 3>"],
  "analyticsInsights": ["<plain-English delivery tip 1>", "<plain-English delivery tip 2>"]
}`;

    // Use GPT-4.1 for the final report — higher quality analysis
    const msg = await client.chat.completions.create({
      model:       'gpt-4.1',
      max_tokens:  2500,
      temperature: 0.6,
      messages:    [{ role: 'user', content: prompt }],
    });

    const raw   = msg.choices[0]?.message?.content ?? '';
    const match = raw.match(/\{[\s\S]*\}/);
    if (!match) throw new Error('no JSON in response');

    const parsed = JSON.parse(match[0]);
    const clamp  = (n: unknown, fallback = 50) =>
      Math.min(100, Math.max(0, Math.round(Number(n) || fallback)));

    const report: InterviewReport = {
      sessionId:          session.id,
      duration,
      overallScore:       clamp(parsed.overallScore),
      technicalScore:     clamp(parsed.technicalScore),
      communicationScore: clamp(parsed.communicationScore),
      behavioralScore:    clamp(parsed.behavioralScore),
      confidenceScore:    clamp(parsed.confidenceScore),
      hiringProbability:  clamp(parsed.hiringProbability),
      strengths:          (parsed.strengths ?? []).slice(0, 5),
      weaknesses:         (parsed.weaknesses ?? []).slice(0, 4),
      improvements:       (parsed.improvements ?? []).slice(0, 5),
      questionBreakdown:  (parsed.questionBreakdown ?? []).slice(0, 18),
      transcript:         session.messages,
      recommendation:     (['Strong Hire', 'Hire', 'On the Fence', 'No Hire'].includes(parsed.recommendation)
        ? parsed.recommendation
        : 'On the Fence') as InterviewReport['recommendation'],
      nextSteps:          (parsed.nextSteps ?? []).slice(0, 4),
      analyticsInsights:  (parsed.analyticsInsights ?? []).slice(0, 4),
    };

    return NextResponse.json({ success: true, data: report });

  } catch (err) {
    console.error('[/api/interview/live/report]', err);
    // Return a fallback rather than a 500 — report is non-critical
    try {
      const body = await (req.clone()).json() as { session: LiveInterviewSession; resume: ResumeFormData; sessionAnalytics?: SessionAnalytics };
      return NextResponse.json({ success: true, data: buildFallbackReport(body.session, body.resume, body.sessionAnalytics) });
    } catch {
      return NextResponse.json({ success: false, error: 'Report generation failed' }, { status: 500 });
    }
  }
}
