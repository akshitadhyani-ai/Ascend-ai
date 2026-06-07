import { NextRequest, NextResponse } from 'next/server';

// This route handles database persistence for resumes.
// Requires DATABASE_URL and a configured Prisma schema.

export async function GET(req: NextRequest) {
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ success: false, error: 'Database not configured' }, { status: 503 });
  }

  const { searchParams } = new URL(req.url);
  const userId = searchParams.get('userId');
  if (!userId) {
    return NextResponse.json({ success: false, error: 'userId required' }, { status: 400 });
  }

  try {
    const { prisma } = await import('@/lib/prisma');
    const resumes = await prisma.resume.findMany({
      where:   { user: { clerkId: userId } },
      orderBy: { updatedAt: 'desc' },
      select: {
        id: true, title: true, targetRole: true, status: true,
        latestAtsScore: true, createdAt: true, updatedAt: true,
      },
    });
    return NextResponse.json({ success: true, data: resumes });
  } catch (err) {
    console.error('[/api/db/resume GET]', err);
    return NextResponse.json({ success: false, error: 'Database error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ success: false, error: 'Database not configured' }, { status: 503 });
  }

  try {
    const { prisma } = await import('@/lib/prisma');
    const body = await req.json();
    const { userId, ...resumeData } = body;

    if (!userId) {
      return NextResponse.json({ success: false, error: 'userId required' }, { status: 400 });
    }

    // Upsert user first
    const user = await prisma.user.upsert({
      where:  { clerkId: userId },
      update: {},
      create: { clerkId: userId, email: resumeData.email ?? `${userId}@unknown.com` },
    });

    // Create or update resume
    const resume = await prisma.resume.create({
      data: {
        userId:         user.id,
        title:          resumeData.title ?? `${resumeData.fullName} — ${resumeData.targetRole}`,
        fullName:       resumeData.fullName,
        targetRole:     resumeData.targetRole,
        email:          resumeData.email,
        phone:          resumeData.phone,
        linkedin:       resumeData.linkedin,
        portfolio:      resumeData.portfolio,
        location:       resumeData.location,
        summary:        resumeData.summary,
        experience:     resumeData.experience,
        education:      resumeData.education,
        skills:         resumeData.skills,
        certifications: resumeData.certifications,
        projects:       resumeData.projects,
        generatedHtml:  resumeData.generatedHtml,
        generatedAt:    resumeData.generatedHtml ? new Date() : null,
      },
    });

    return NextResponse.json({ success: true, data: resume });
  } catch (err) {
    console.error('[/api/db/resume POST]', err);
    return NextResponse.json({ success: false, error: 'Database error' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ success: false, error: 'Database not configured' }, { status: 503 });
  }

  try {
    const { prisma } = await import('@/lib/prisma');
    const body = await req.json();
    const { id, ...updateData } = body;

    if (!id) {
      return NextResponse.json({ success: false, error: 'Resume id required' }, { status: 400 });
    }

    const resume = await prisma.resume.update({
      where: { id },
      data:  {
        ...updateData,
        updatedAt: new Date(),
        generatedAt: updateData.generatedHtml ? new Date() : undefined,
      },
    });

    return NextResponse.json({ success: true, data: resume });
  } catch (err) {
    console.error('[/api/db/resume PUT]', err);
    return NextResponse.json({ success: false, error: 'Database error' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ success: false, error: 'Database not configured' }, { status: 503 });
  }

  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  if (!id) {
    return NextResponse.json({ success: false, error: 'id required' }, { status: 400 });
  }

  try {
    const { prisma } = await import('@/lib/prisma');
    await prisma.resume.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('[/api/db/resume DELETE]', err);
    return NextResponse.json({ success: false, error: 'Database error' }, { status: 500 });
  }
}
