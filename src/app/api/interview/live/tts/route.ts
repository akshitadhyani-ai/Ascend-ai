import { NextRequest, NextResponse } from 'next/server';
import type { AvatarPersona } from '@/types/live-interview';
import { synthesizeSpeech, isElevenLabsConfigured } from '@/lib/elevenlabs';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json() as { text: string; persona: AvatarPersona };
    const { text, persona } = body;

    if (!text?.trim()) {
      return NextResponse.json({ error: 'text required' }, { status: 400 });
    }

    if (!isElevenLabsConfigured()) {
      return NextResponse.json({ error: 'ElevenLabs not configured' }, { status: 503 });
    }

    // Clip to 500 chars to control latency + cost (≈ 30–40 seconds of speech max)
    const clipped = text.slice(0, 500);
    const audio   = await synthesizeSpeech(clipped, persona ?? 'hr-recruiter');

    if (!audio) {
      return NextResponse.json({ error: 'TTS generation failed' }, { status: 503 });
    }

    return new NextResponse(audio, {
      status:  200,
      headers: {
        'Content-Type':   'audio/mpeg',
        'Cache-Control':  'no-store',
        'X-TTS-Provider': 'elevenlabs',
      },
    });

  } catch (err) {
    console.error('[/api/interview/live/tts]', err);
    return NextResponse.json({ error: 'TTS failed' }, { status: 500 });
  }
}
