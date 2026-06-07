import { NextRequest, NextResponse } from 'next/server';
import { parseResumeFile, validateFileSize, MAX_FILE_SIZE_BYTES } from '@/lib/upload';

// Next.js App Router handles FormData natively (no config export needed)
export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file     = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json({ success: false, error: 'No file provided' }, { status: 400 });
    }

    // Validate size
    validateFileSize(file.size);

    // Validate type
    const allowedTypes = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/msword',
    ];
    if (!allowedTypes.includes(file.type) && !file.name.match(/\.(pdf|docx|doc)$/i)) {
      return NextResponse.json(
        { success: false, error: 'Only PDF and DOCX files are supported' },
        { status: 400 },
      );
    }

    // Convert to Buffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer      = Buffer.from(arrayBuffer);

    // Parse
    const { rawText, sections } = await parseResumeFile(buffer, file.type || 'application/pdf');

    return NextResponse.json({
      success: true,
      data: {
        filename:  file.name,
        size:      file.size,
        mimeType:  file.type,
        rawText:   rawText.substring(0, 2000), // preview only
        sections,
      },
    });

  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Upload failed';
    console.error('[/api/upload]', err);
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json({
    message: 'Upload endpoint ready',
    maxSizeMB: MAX_FILE_SIZE_BYTES / 1024 / 1024,
    supportedTypes: ['PDF', 'DOCX'],
  });
}
