import type { ResumeFormData, ATSResult, JDMatchResult } from '@/types';

// ── Local resume HTML generator ────────────────────────────────────────────

const ACTION_VERBS = [
  'Developed','Implemented','Led','Optimized','Built','Designed',
  'Delivered','Improved','Created','Deployed','Engineered','Architected',
  'Launched','Streamlined','Automated','Reduced','Increased','Managed',
];

function randomVerb(): string {
  return ACTION_VERBS[Math.floor(Math.random() * ACTION_VERBS.length)];
}

function improveBullet(line: string): string {
  const lower = line.toLowerCase().trim();
  const hasVerb = [
    'developed','implemented','led','built','designed','created','deployed',
    'improved','worked','fixed','made','helped','used','contributed',
    'engineered','architected','optimized','delivered','launched','managed',
  ].some(v => lower.startsWith(v));
  const result = hasVerb ? line : `${randomVerb()} ${line.charAt(0).toLowerCase()}${line.slice(1)}`;
  return result.charAt(0).toUpperCase() + result.slice(1);
}

function esc(s?: string | null): string {
  if (!s) return '';
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function section(title: string): string {
  return `<h2 style="font-size:11.5px;font-weight:700;text-transform:uppercase;letter-spacing:1.3px;color:#6c63ff;border-bottom:1px solid #e8e5ff;padding-bottom:4px;margin:16px 0 8px">${title}</h2>`;
}

export function generateLocalResume(data: ResumeFormData): string {
  const skills = (data.skills ?? '').split(',').map(s => s.trim()).filter(Boolean);
  const certs  = (data.certifications ?? '').split(',').map(s => s.trim()).filter(Boolean);

  // Experience blocks
  const expBlocks = (data.experience ?? []).map(e => {
    const bullets = e.description
      .split('\n').map(b => b.trim()).filter(Boolean)
      .map(b => `<li style="margin-bottom:5px;color:#333">${esc(improveBullet(b))}</li>`)
      .join('');
    return `
      <div style="margin-bottom:14px">
        <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:2px">
          <strong style="font-size:13.5px;color:#1a1a2e">${esc(e.title)}</strong>
          <span style="font-size:11.5px;color:#888">${esc(e.startDate)} – ${esc(e.current ? 'Present' : e.endDate)}</span>
        </div>
        <div style="font-size:12.5px;color:#6c63ff;margin-bottom:6px">${esc(e.company)}</div>
        <ul style="padding-left:18px;margin:0">${bullets || `<li style="color:#333">${esc(improveBullet(e.description))}</li>`}</ul>
      </div>`;
  }).join('');

  // Education blocks
  const eduBlocks = (data.education ?? []).map(e => `
    <div style="margin-bottom:10px">
      <div style="display:flex;justify-content:space-between;align-items:baseline">
        <strong style="color:#1a1a2e">${esc(e.degree)}</strong>
        <span style="font-size:11.5px;color:#888">${esc(e.year)}</span>
      </div>
      <div style="font-size:12.5px;color:#555">${esc(e.institution)}${e.cgpa ? ` &nbsp;|&nbsp; CGPA: ${esc(e.cgpa)}` : ''}</div>
    </div>`).join('');

  // Project blocks
  const projBlocks = (data.projects ?? []).map(p => `
    <div style="margin-bottom:12px">
      <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:3px">
        <strong style="color:#1a1a2e">${esc(p.name)}</strong>
        ${p.link ? `<a href="${esc(p.link)}" style="font-size:11.5px;color:#6c63ff">${esc(p.link)}</a>` : ''}
      </div>
      ${p.techStack ? `<div style="font-size:11.5px;color:#888;margin-bottom:4px">${esc(p.techStack)}</div>` : ''}
      <p style="color:#333;margin:0">${esc(improveBullet(p.description))}</p>
    </div>`).join('');

  return `
<div style="font-family:Arial,Helvetica,sans-serif;max-width:780px;margin:0 auto;color:#1a1a2e;font-size:13px;line-height:1.65">

  <div style="border-bottom:2.5px solid #6c63ff;padding-bottom:14px;margin-bottom:16px">
    <h1 style="font-size:26px;font-weight:700;color:#1a1a2e;margin:0 0 3px;font-family:Georgia,serif;letter-spacing:-0.5px">${esc(data.fullName)}</h1>
    <div style="font-size:14px;color:#6c63ff;font-weight:600;margin-bottom:10px">${esc(data.targetRole)}</div>
    <div style="display:flex;flex-wrap:wrap;gap:16px;font-size:12px;color:#555">
      ${data.email    ? `<span>✉ ${esc(data.email)}</span>`    : ''}
      ${data.phone    ? `<span>☎ ${esc(data.phone)}</span>`    : ''}
      ${data.location ? `<span>⌖ ${esc(data.location)}</span>` : ''}
      ${data.linkedin ? `<span>in ${esc(data.linkedin)}</span>` : ''}
      ${data.portfolio ? `<span>⬡ ${esc(data.portfolio)}</span>` : ''}
    </div>
  </div>

  ${data.summary ? `${section('Professional Summary')}<p style="color:#333;margin:0 0 4px">${esc(data.summary)}</p>` : ''}
  ${expBlocks  ? `${section('Work Experience')}${expBlocks}`     : ''}
  ${projBlocks ? `${section('Projects')}${projBlocks}`           : ''}
  ${eduBlocks  ? `${section('Education')}${eduBlocks}`           : ''}
  ${skills.length ? `${section('Technical Skills')}<p style="color:#333;margin:0 0 14px;line-height:1.8">${skills.map(esc).join(' &nbsp;&bull;&nbsp; ')}</p>` : ''}
  ${certs.length  ? `${section('Certifications')}<ul style="padding-left:18px;margin:0">${certs.map(c => `<li style="color:#333;margin-bottom:3px">${esc(c)}</li>`).join('')}</ul>` : ''}

</div>`.trim();
}

// ── Local ATS computation ──────────────────────────────────────────────────

export function computeLocalATS(data: ResumeFormData): ATSResult {
  let score = 45;
  const expDesc = (data.experience ?? []).map(e => e.description).join(' ');

  if (data.fullName && data.email && data.phone) score += 12;
  if (data.summary && data.summary.length > 80) score += 8;
  if (expDesc.length > 120) score += 10;
  if (data.skills) score += Math.min((data.skills.split(',').length) * 1.5, 10);
  if ((data.education ?? []).length > 0) score += 7;
  if ((data.projects ?? []).length > 0) score += 5;
  if (data.certifications) score += 3;
  score = Math.min(Math.round(score), 94);

  const rating =
    score >= 80 ? 'Excellent' :
    score >= 65 ? 'Good'      :
    score >= 50 ? 'Average'   : 'Needs Work';

  return {
    overallScore: score,
    rating,
    ratingDesc: 'Computed locally — connect your API key for detailed AI analysis',
    sections: {
      contact:     data.email && data.phone ? 90 : 50,
      summary:     (data.summary?.length ?? 0) > 80 ? 75 : 40,
      experience:  expDesc.length > 120 ? 70 : 35,
      skills:      (data.skills?.split(',').length ?? 0) > 6 ? 80 : 45,
      education:   (data.education ?? []).length > 0 ? 88 : 30,
      formatting:  80,
      keywords:    55,
      actionVerbs: 58,
    },
    suggestions: [
      { type: 'warn',    title: 'Add quantified metrics',  detail: 'Replace vague descriptions with numbers — "improved load time by 40%", "served 5,000+ users".' },
      { type: 'danger',  title: 'Missing ATS keywords',    detail: 'Add: Docker, CI/CD, Agile, unit testing, system design, microservices.' },
      { type: 'warn',    title: 'Strengthen summary',       detail: 'Open with years of experience and core technologies. Close with a measurable achievement.' },
      { type: 'success', title: 'Contact info present',    detail: 'Name, email, and phone are correctly formatted and ATS-readable.' },
    ],
    missingKeywords: ['Docker', 'CI/CD', 'Agile', 'Kubernetes', 'Jest', 'System Design', 'Microservices', 'Redis'],
    badges: ['Needs Keywords', 'Review Bullets'],
  };
}

// ── Local JD match ─────────────────────────────────────────────────────────

export function computeLocalJDMatch(
  data: ResumeFormData,
  jd: string,
): JDMatchResult {
  const rSkills = (data.skills ?? '').toLowerCase().split(',').map(s => s.trim()).filter(s => s.length > 1);
  const jdWords = jd.toLowerCase().split(/\W+/);
  const matched = rSkills.filter(s => jdWords.some(w => w.includes(s) || s.includes(w)));
  const score   = Math.min(Math.round((matched.length / Math.max(rSkills.length, 1)) * 100), 88);

  return {
    matchScore: score,
    status: score >= 75 ? 'Strong Match' : score >= 50 ? 'Partial Match' : 'Low Match',
    missingSkills: ['Docker','CI/CD','Agile','GraphQL'].filter(
      s => !(data.skills ?? '').toLowerCase().includes(s.toLowerCase())
    ),
    missingKeywords: ['scalable', 'distributed systems', 'cross-functional', 'stakeholder'],
    strongMatches: matched.slice(0, 7),
    topSuggestions: [
      'Add Docker and containerization experience to the experience section',
      'Mention Agile/Scrum methodology explicitly',
      'Include CI/CD pipeline tools (GitHub Actions, Jenkins)',
      'Highlight cross-functional collaboration with specific outcomes',
    ],
  };
}
