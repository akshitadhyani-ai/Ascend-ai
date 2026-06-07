import { NextRequest, NextResponse } from 'next/server';

// This route validates the HTML and returns it ready for client-side html2pdf.js
// Full server-side PDF generation would require puppeteer (too heavy for serverless)
export async function POST(req: NextRequest) {
  try {
    const { html, filename } = await req.json() as { html: string; filename?: string };

    if (!html || typeof html !== 'string' || html.length < 50) {
      return NextResponse.json({ success: false, error: 'Valid HTML is required' }, { status: 400 });
    }

    // Return the validated HTML and a sanitized filename
    const safeName = (filename ?? 'resume')
      .replace(/[^a-z0-9_\-]/gi, '_')
      .toLowerCase()
      .replace(/__+/g, '_')
      .slice(0, 80);

    return NextResponse.json({
      success: true,
      data: { html, filename: `${safeName}.pdf` },
    });

  } catch (err) {
    console.error('[/api/export] Error:', err);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
