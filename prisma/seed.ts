import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Create demo user
  const user = await prisma.user.upsert({
    where:  { clerkId: 'demo_user_001' },
    update: {},
    create: {
      clerkId: 'demo_user_001',
      email:   'demo@resumeai.app',
      name:    'Demo User',
    },
  });

  console.log('Created user:', user.id);

  // Create sample resume
  const resume = await prisma.resume.upsert({
    where:  { id: 'demo_resume_001' },
    update: {},
    create: {
      id:         'demo_resume_001',
      userId:     user.id,
      title:      'Software Engineer Resume',
      status:     'DRAFT',
      fullName:   'Aarav Sharma',
      targetRole: 'Software Engineer',
      email:      'aarav.sharma@gmail.com',
      phone:      '+91 98765 43210',
      linkedin:   'linkedin.com/in/aarav-sharma',
      portfolio:  'github.com/aarav-sharma',
      location:   'Bangalore, India',
      summary:    'Results-driven software engineer with 2+ years of experience building scalable web applications.',
      skills:     'React, Node.js, TypeScript, JavaScript, HTML, CSS, Python, Git, REST APIs, SQL, MongoDB',
      certifications: 'AWS Cloud Practitioner, Meta Frontend Developer',
      experience: [
        {
          id:          'exp_001',
          title:       'Frontend Developer',
          company:     'TechCorp India',
          startDate:   'Jan 2023',
          endDate:     '',
          current:     true,
          description: 'Developed 15+ responsive UI components using React and TypeScript.',
        },
      ],
      education: [
        {
          id:          'edu_001',
          degree:      'B.Tech Computer Science',
          institution: 'IIT Jodhpur',
          year:        '2023',
          cgpa:        '8.4 / 10',
        },
      ],
      projects: [
        {
          id:          'proj_001',
          name:        'E-Commerce Platform',
          techStack:   'React, Node.js, MongoDB, Stripe',
          description: 'Built a full-stack e-commerce platform handling 500+ concurrent users.',
          link:        '',
        },
      ],
    },
  });

  console.log('Created resume:', resume.id);

  // Create sample ATS score
  const atsScore = await prisma.atsScore.create({
    data: {
      resumeId:        resume.id,
      userId:          user.id,
      overallScore:    72,
      contactScore:    90,
      summaryScore:    70,
      experienceScore: 75,
      skillsScore:     80,
      educationScore:  88,
      formattingScore: 82,
      keywordsScore:   55,
      actionVerbScore: 58,
      rating:          'Good',
      missingKeywords: ['Docker', 'CI/CD', 'Agile', 'Kubernetes'],
      suggestions: [
        { type: 'warn',    title: 'Add quantified metrics', detail: 'Include numbers and percentages in bullet points' },
        { type: 'danger',  title: 'Missing ATS keywords',   detail: 'Add Docker, CI/CD, Agile to your skills' },
        { type: 'success', title: 'Good contact info',      detail: 'Contact information is well formatted' },
      ],
    },
  });

  console.log('Created ATS score:', atsScore.id);
  console.log('Seeding complete!');
}

main()
  .then(async () => { await prisma.$disconnect(); })
  .catch(async e => { console.error(e); await prisma.$disconnect(); process.exit(1); });
