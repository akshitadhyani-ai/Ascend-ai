import type { ParsedResumeSection } from '@/types';

// ── PDF parsing ─────────────────────────────────────────────────────────────

export async function parsePDF(buffer: Buffer): Promise<string> {
  // Dynamic import to avoid SSR issues and handle missing package gracefully
  try {
    const pdfParse = (await import('pdf-parse')).default;
    const result   = await pdfParse(buffer);
    return result.text;
  } catch (err) {
    console.error('[upload] pdf-parse failed:', err);
    throw new Error('PDF parsing failed. Make sure pdf-parse is installed.');
  }
}

// ── DOCX parsing ─────────────────────────────────────────────────────────────

export async function parseDOCX(buffer: Buffer): Promise<string> {
  try {
    const mammoth = await import('mammoth');
    const result  = await mammoth.extractRawText({ buffer });
    return result.value;
  } catch (err) {
    console.error('[upload] mammoth failed:', err);
    throw new Error('DOCX parsing failed. Make sure mammoth is installed.');
  }
}

// ── Section extraction from raw text ──────────────────────────────────────────

export function extractSections(rawText: string): ParsedResumeSection {
  const text    = rawText.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const lines   = text.split('\n').map(l => l.trim()).filter(Boolean);

  const result: ParsedResumeSection = {};

  // Extract email
  const emailMatch = text.match(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/);
  if (emailMatch) result.email = emailMatch[0];

  // Extract phone
  const phoneMatch = text.match(/(\+?[\d\s\-().]{10,15})/);
  if (phoneMatch) result.phone = phoneMatch[0].trim();

  // Extract LinkedIn
  const linkedinMatch = text.match(/linkedin\.com\/in\/[^\s]+/i);
  if (linkedinMatch) result.linkedin = linkedinMatch[0];

  // Extract name (usually the first non-empty line)
  if (lines.length > 0 && !lines[0].toLowerCase().includes('@')) {
    result.name = lines[0];
  }

  // Extract skills section
  const skillsSectionRegex = /(?:technical\s+)?skills?[:\s]*\n([\s\S]*?)(?:\n(?:experience|education|projects|certifications|summary)\b|$)/i;
  const skillsMatch = text.match(skillsSectionRegex);
  if (skillsMatch) {
    result.skills = skillsMatch[1]
      .split(/[,\n•·|]/)
      .map(s => s.trim())
      .filter(s => s.length > 1 && s.length < 40)
      .join(', ');
  }

  // Extract summary/objective
  const summaryMatch = text.match(/(?:summary|objective|profile|about)[:\s]*\n([\s\S]{50,400}?)(?:\n[A-Z]{4,}|\n\n[A-Z])/i);
  if (summaryMatch) {
    result.summary = summaryMatch[1].replace(/\n/g, ' ').trim();
  }

  return result;
}

// ── Main entry point ─────────────────────────────────────────────────────────

export async function parseResumeFile(
  buffer: Buffer,
  mimeType: string,
): Promise<{ rawText: string; sections: ParsedResumeSection }> {
  let rawText = '';

  if (mimeType === 'application/pdf' || mimeType.includes('pdf')) {
    rawText = await parsePDF(buffer);
  } else if (
    mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
    mimeType === 'application/msword' ||
    mimeType.includes('docx') ||
    mimeType.includes('doc')
  ) {
    rawText = await parseDOCX(buffer);
  } else {
    throw new Error(`Unsupported file type: ${mimeType}. Please upload a PDF or DOCX file.`);
  }

  const sections = extractSections(rawText);
  return { rawText, sections };
}

// ── File size validation ──────────────────────────────────────────────────────

export const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export function validateFileSize(sizeBytes: number): void {
  if (sizeBytes > MAX_FILE_SIZE_BYTES) {
    throw new Error(`File too large. Maximum size is 5 MB (got ${(sizeBytes / 1024 / 1024).toFixed(1)} MB).`);
  }
}
