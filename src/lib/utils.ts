import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { ResumeFormData } from '@/types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function generateId(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

export function formatDate(date: Date | string | number): string {
  return new Date(date).toLocaleString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

export function emptyResumeForm(): ResumeFormData {
  return {
    fullName:      '',
    targetRole:    '',
    email:         '',
    phone:         '',
    linkedin:      '',
    portfolio:     '',
    location:      '',
    summary:       '',
    experience:    [{
      id: generateId(), title: '', company: '', startDate: '',
      endDate: '', current: false, description: '',
    }],
    education:     [{
      id: generateId(), degree: '', institution: '', year: '', cgpa: '',
    }],
    skills:        '',
    certifications: '',
    projects:      [{
      id: generateId(), name: '', techStack: '', description: '', link: '',
    }],
  };
}

export function sampleResumeForm(): ResumeFormData {
  return {
    fullName:   'Aarav Sharma',
    targetRole: 'Software Engineer',
    email:      'aarav.sharma@gmail.com',
    phone:      '+91 98765 43210',
    linkedin:   'linkedin.com/in/aarav-sharma',
    portfolio:  'github.com/aarav-sharma',
    location:   'Bangalore, India',
    summary:    'Results-driven software engineer with 2+ years of experience building scalable web applications. Proficient in React, Node.js, and cloud technologies.',
    experience: [{
      id:          generateId(),
      title:       'Frontend Developer',
      company:     'TechCorp India',
      startDate:   'Jan 2023',
      endDate:     '',
      current:     true,
      description: 'Worked on frontend using React. Fixed bugs. Made pages look good. Helped team with code reviews. Used APIs to show data.',
    }],
    education: [{
      id: generateId(), degree: 'B.Tech Computer Science',
      institution: 'IIT Jodhpur', year: '2023', cgpa: '8.4 / 10',
    }],
    skills:        'React, Node.js, TypeScript, JavaScript, HTML, CSS, Python, Git, REST APIs, SQL, MongoDB, AWS basics',
    certifications: 'AWS Cloud Practitioner, Meta Frontend Developer, Google Analytics',
    projects: [{
      id:          generateId(),
      name:        'E-Commerce Platform',
      techStack:   'React, Node.js, MongoDB, Stripe, AWS S3',
      description: 'Made an e-commerce website with React. Added payments. Users can buy and sell products. Admin can manage orders.',
      link:        '',
    }],
  };
}

// Strip markdown fences from Claude HTML responses
export function stripMarkdownFences(raw: string): string {
  return raw
    .replace(/^```html\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```\s*$/, '')
    .trim();
}

// Validate that a string looks like HTML
export function isValidHtml(s: string): boolean {
  return s.length > 50 && s.includes('<') && s.includes('>');
}
