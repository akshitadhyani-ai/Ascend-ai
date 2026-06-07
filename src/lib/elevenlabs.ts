import type { AvatarPersona } from '@/types/live-interview';

const API_KEY  = process.env.ELEVENLABS_API_KEY;
const BASE_URL = 'https://api.elevenlabs.io/v1';

// ElevenLabs voice IDs — matched to persona personality and gender
const VOICE_IDS: Record<AvatarPersona, string> = {
  'hr-recruiter':         '21m00Tcm4TlvDq8ikWAM', // Rachel   — warm professional female
  'startup-founder':      'TxGEqnHWrfWFTfGW9XjX', // Josh     — energetic male
  'faang-engineer':       'ErXwobaYiN019PkySvjV',  // Antoni   — precise articulate male
  'salesforce-architect': 'N2lVS1w4EtoT3dr4eOWO',  // Callum   — authoritative male
  'data-analyst-manager': 'AZnzlk1XvdvUeBnXmlld',  // Domi     — analytical female
  'product-manager':      'EXAVITQu4vr4xnSDxMaL',  // Bella    — strategic female
};

// Tuned per persona: stability (consistency), similarity_boost (voice match), style (expressiveness)
const VOICE_SETTINGS: Record<AvatarPersona, {
  stability:        number;
  similarity_boost: number;
  style:            number;
}> = {
  'hr-recruiter':         { stability: 0.55, similarity_boost: 0.75, style: 0.20 },
  'startup-founder':      { stability: 0.38, similarity_boost: 0.82, style: 0.40 },
  'faang-engineer':       { stability: 0.68, similarity_boost: 0.70, style: 0.08 },
  'salesforce-architect': { stability: 0.62, similarity_boost: 0.76, style: 0.14 },
  'data-analyst-manager': { stability: 0.58, similarity_boost: 0.72, style: 0.18 },
  'product-manager':      { stability: 0.50, similarity_boost: 0.78, style: 0.24 },
};

export function isElevenLabsConfigured(): boolean {
  return !!API_KEY;
}

export async function synthesizeSpeech(
  text:    string,
  persona: AvatarPersona,
): Promise<ArrayBuffer | null> {
  if (!API_KEY) return null;

  const voiceId  = VOICE_IDS[persona];
  const settings = VOICE_SETTINGS[persona];

  try {
    const res = await fetch(`${BASE_URL}/text-to-speech/${voiceId}`, {
      method:  'POST',
      headers: {
        'xi-api-key':   API_KEY,
        'Content-Type': 'application/json',
        Accept:         'audio/mpeg',
      },
      body: JSON.stringify({
        text,
        model_id: 'eleven_turbo_v2_5', // lowest latency, lowest cost
        voice_settings: {
          ...settings,
          use_speaker_boost: true,
        },
        output_format: 'mp3_44100_128',
      }),
    });

    if (!res.ok) {
      console.error(`[ElevenLabs] ${res.status}:`, await res.text().catch(() => ''));
      return null;
    }

    return res.arrayBuffer();
  } catch (err) {
    console.error('[ElevenLabs] synthesizeSpeech error:', err);
    return null;
  }
}
