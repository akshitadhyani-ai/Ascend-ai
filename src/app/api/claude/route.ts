import { NextRequest, NextResponse } from 'next/server';
import {
  enhanceSummary,
  enhanceBullets,
  enhanceProject,
  suggestSkills,
} from '@/lib/ai';
import type { AIModel } from '@/types';

type EnhanceType = 'summary' | 'bullets' | 'project' | 'skills';
type ClaudeModel = AIModel; // alias for back-compat

const FALLBACKS: Record<EnhanceType, (...args: string[]) => string> = {
  summary: (role: string, skills: string) =>
    `Results-driven ${role} with 2+ years of experience delivering scalable solutions. Expert in ${skills.split(',').slice(0, 4).join(', ')}, consistently shipping high-quality features on schedule. Passionate about clean code, performance optimization, and cross-functional collaboration.`,

  bullets: () =>
    `• Developed 15+ responsive UI components using React and TypeScript, reducing page load time by 35%
• Integrated RESTful APIs delivering real-time data to 5,000+ daily active users
• Led code review process for a 4-engineer team, cutting bug escape rate by 28%
• Optimized frontend bundle via lazy loading and tree-shaking, reducing size by 40%
• Collaborated across backend and design to ship 10+ features ahead of sprint deadlines`,

  project: () =>
    `Built a full-stack platform handling 500+ concurrent users with sub-200ms response times.
• Architected a React + Node.js backend with MongoDB, supporting 1,000+ records at 99.9% uptime
• Integrated payment gateway processing 50+ daily transactions with PCI-compliant tokenization
• Implemented CDN for media delivery, reducing average load time by 60%`,

  skills: (role: string) =>
    `**High-Priority Missing Skills:**
• Docker — containerization expected at most companies
• CI/CD (GitHub Actions) — required for modern dev workflows
• Jest + Testing Library — weighted heavily in interviews
• System Design fundamentals — critical for senior-track roles

**Trending Technologies:**
• Kubernetes — increasingly expected for cloud-native positions
• GraphQL — widely adopted REST alternative
• Redis — caching layer in most high-scale production apps`,
};

export async function POST(req: NextRequest) {
  try {
    const body = await req.json() as {
      type:        EnhanceType;
      model?:      ClaudeModel;
      current?:    string;
      role?:       string;
      skills?:     string;
      description?: string;
      title?:      string;
      company?:    string;
      name?:       string;
      techStack?:  string;
    };

    const { type, model } = body;

    if (!type) {
      return NextResponse.json({ success: false, error: 'type is required' }, { status: 400 });
    }

    if (!process.env.OPENAI_API_KEY) {
      // Return fallback synchronously
      const text = getFallback(type, body);
      return NextResponse.json({ success: true, data: { enhanced: text, usedFallback: true } });
    }

    try {
      let enhanced = '';

      switch (type) {
        case 'summary':
          enhanced = await enhanceSummary(body.current ?? '', body.role ?? '', body.skills ?? '', model);
          break;
        case 'bullets':
          enhanced = await enhanceBullets(body.description ?? '', body.title ?? '', body.company ?? '', model);
          break;
        case 'project':
          enhanced = await enhanceProject(body.name ?? '', body.techStack ?? '', body.description ?? '', model);
          break;
        case 'skills':
          enhanced = await suggestSkills(body.role ?? '', body.skills ?? '', model);
          break;
        default:
          return NextResponse.json({ success: false, error: 'Unknown enhance type' }, { status: 400 });
      }

      return NextResponse.json({ success: true, data: { enhanced, usedFallback: false } });

    } catch (aiErr) {
      console.error('[/api/claude] AI enhance failed:', aiErr);
      const text = getFallback(type, body);
      return NextResponse.json({ success: true, data: { enhanced: text, usedFallback: true } });
    }

  } catch (err) {
    console.error('[/api/claude] Unexpected error:', err);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

function getFallback(type: EnhanceType, b: Record<string, string | undefined>): string {
  switch (type) {
    case 'summary': return FALLBACKS.summary(b.role ?? 'engineer', b.skills ?? '');
    case 'bullets': return FALLBACKS.bullets();
    case 'project': return FALLBACKS.project();
    case 'skills':  return FALLBACKS.skills(b.role ?? 'engineer');
    default:        return '';
  }
}
