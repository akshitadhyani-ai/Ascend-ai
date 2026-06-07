/**
 * Demo Connector — Always-enabled seed data.
 *
 * Provides high-quality curated jobs so the Copilot dashboard always has
 * something meaningful to display and AI-match, even with zero API keys.
 *
 * These jobs are filtered by query relevance before being returned, so the
 * feed still feels personalized.
 */

import type { JobConnector, JobConnectorResult, JobSearchParams, NormalizedJob } from '@/types/jobs';
import { buildNormalizedJob } from '../normalizer';

// ── Raw job data ──────────────────────────────────────────────────────────────

interface DemoJobRaw {
  id:       string;
  title:    string;
  company:  string;
  location: string;
  country:  string;
  workMode: 'remote' | 'hybrid' | 'onsite';
  salary:   string;
  jobType:  string;
  skills:   string[];
  tags:     string[]; // keyword tags for relevance filtering
  desc:     string;
  applyUrl: string;
  postedAt: string; // relative days ago
}

const DEMO_JOBS_RAW: DemoJobRaw[] = [
  // ── Frontend / React ──────────────────────────────────────────────────────
  {
    id: 'demo-fe-01', title: 'Senior Frontend Engineer', company: 'Swiggy',
    location: 'Bangalore, India', country: 'IN', workMode: 'hybrid',
    salary: '₹25L – ₹40L p.a.', jobType: 'full-time',
    skills: ['React', 'TypeScript', 'Next.js', 'GraphQL', 'Redux', 'CSS'],
    tags: ['react', 'frontend', 'typescript', 'javascript', 'nextjs', 'web'],
    desc: 'Build scalable consumer-facing interfaces used by 90M+ users. You will own end-to-end feature development using React 18, TypeScript, and Next.js. Strong GraphQL and performance optimization skills required. Experience with Webpack, Vite, and micro-frontends is a plus.',
    applyUrl: 'https://careers.swiggy.com',
    postedAt: '2d ago',
  },
  {
    id: 'demo-fe-02', title: 'React Developer', company: 'PhonePe',
    location: 'Remote', country: 'IN', workMode: 'remote',
    salary: '₹15L – ₹25L p.a.', jobType: 'full-time',
    skills: ['React', 'JavaScript', 'Redux', 'REST API', 'Jest', 'HTML', 'CSS'],
    tags: ['react', 'frontend', 'javascript', 'web', 'redux'],
    desc: 'Develop responsive financial dashboards and transaction flows. Work with our design system built on Figma + React. You will collaborate closely with backend engineers to integrate REST APIs, write unit tests with Jest, and ensure accessibility standards.',
    applyUrl: 'https://phonepe.com/careers',
    postedAt: '1d ago',
  },
  {
    id: 'demo-fe-03', title: 'UI/UX Engineer', company: 'Meesho',
    location: 'Bangalore, India', country: 'IN', workMode: 'hybrid',
    salary: '₹12L – ₹22L p.a.', jobType: 'full-time',
    skills: ['React', 'TypeScript', 'Tailwind', 'Figma', 'Storybook', 'CSS'],
    tags: ['react', 'frontend', 'ui', 'ux', 'design', 'typescript'],
    desc: 'Own the visual layer for India\'s largest social commerce platform. Build reusable component libraries in Storybook, collaborate with UX designers in Figma, and implement pixel-perfect interfaces. Strong understanding of accessibility (WCAG 2.1) required.',
    applyUrl: 'https://meesho.io/careers',
    postedAt: '3d ago',
  },
  {
    id: 'demo-fe-04', title: 'Frontend Engineer', company: 'BrowserStack',
    location: 'Remote', country: 'IN', workMode: 'remote',
    salary: '₹20L – ₹35L p.a.', jobType: 'full-time',
    skills: ['Vue.js', 'TypeScript', 'Node.js', 'GraphQL', 'PostgreSQL', 'Docker'],
    tags: ['vue', 'frontend', 'typescript', 'javascript', 'web'],
    desc: 'Build developer tools used by 50,000+ companies including Apple, Microsoft, and Twitter. Work with Vue 3 + TypeScript on our platform UI. You will have end-to-end ownership including design reviews, implementation, testing, and deployment via our CI/CD pipeline.',
    applyUrl: 'https://www.browserstack.com/careers',
    postedAt: '5d ago',
  },

  // ── Backend / Node.js / Python ───────────────────────────────────────────
  {
    id: 'demo-be-01', title: 'Backend Engineer', company: 'CRED',
    location: 'Bangalore, India', country: 'IN', workMode: 'hybrid',
    salary: '₹20L – ₹38L p.a.', jobType: 'full-time',
    skills: ['Node.js', 'TypeScript', 'PostgreSQL', 'Redis', 'Kafka', 'AWS'],
    tags: ['backend', 'nodejs', 'node', 'typescript', 'api', 'microservices'],
    desc: 'Build high-throughput payment and credit APIs serving 10M+ premium users. Design event-driven microservices with Kafka, optimize PostgreSQL queries, and own the reliability of our financial infrastructure. Experience with distributed systems and CAP theorem required.',
    applyUrl: 'https://careers.cred.club',
    postedAt: '2d ago',
  },
  {
    id: 'demo-be-02', title: 'Python Backend Engineer', company: 'Zerodha',
    location: 'Bangalore, India', country: 'IN', workMode: 'onsite',
    salary: '₹18L – ₹32L p.a.', jobType: 'full-time',
    skills: ['Python', 'Django', 'FastAPI', 'PostgreSQL', 'Redis', 'Linux'],
    tags: ['backend', 'python', 'django', 'fastapi', 'api'],
    desc: 'Build trading infrastructure for India\'s largest stock broker — 10M+ active clients. Develop APIs in Django and FastAPI handling real-time market data, orders, and settlements. Experience with financial systems, low-latency APIs, and database optimization required.',
    applyUrl: 'https://zerodha.com/careers',
    postedAt: '4d ago',
  },
  {
    id: 'demo-be-03', title: 'Node.js Developer', company: 'Razorpay',
    location: 'Remote', country: 'IN', workMode: 'remote',
    salary: '₹18L – ₹30L p.a.', jobType: 'full-time',
    skills: ['Node.js', 'Express', 'MongoDB', 'Redis', 'Docker', 'AWS'],
    tags: ['backend', 'nodejs', 'node', 'javascript', 'api'],
    desc: 'Build payment APIs and webhook systems processing 5M+ transactions daily. Work with Node.js + Express microservices, design idempotent payment flows, and optimize MongoDB aggregation pipelines. Strong understanding of security and PCI-DSS compliance preferred.',
    applyUrl: 'https://razorpay.com/jobs',
    postedAt: '1d ago',
  },
  {
    id: 'demo-be-04', title: 'Software Engineer — Backend', company: 'Postman',
    location: 'Remote', country: 'IN', workMode: 'remote',
    salary: '₹22L – ₹40L p.a.', jobType: 'full-time',
    skills: ['Go', 'Python', 'gRPC', 'PostgreSQL', 'Kubernetes', 'AWS'],
    tags: ['backend', 'golang', 'go', 'grpc', 'api', 'microservices'],
    desc: 'Build developer productivity tools used by 25M+ developers. Own the collaboration platform backend written in Go. Design gRPC services, optimize database queries, build event-driven workflows, and contribute to open-source projects. Remote-first culture.',
    applyUrl: 'https://www.postman.com/company/careers',
    postedAt: '6d ago',
  },

  // ── Full Stack ────────────────────────────────────────────────────────────
  {
    id: 'demo-fs-01', title: 'Full Stack Engineer', company: 'Groww',
    location: 'Bangalore, India', country: 'IN', workMode: 'hybrid',
    salary: '₹22L – ₹38L p.a.', jobType: 'full-time',
    skills: ['React', 'Node.js', 'TypeScript', 'PostgreSQL', 'Redis', 'AWS'],
    tags: ['fullstack', 'full-stack', 'react', 'nodejs', 'typescript'],
    desc: 'Build investment and mutual fund products for 10M+ users. Own end-to-end development from React frontends to Node.js APIs and database design. Work in small product squads with high autonomy. TypeScript across the stack, deployed on AWS EKS.',
    applyUrl: 'https://groww.in/p/careers',
    postedAt: '2d ago',
  },
  {
    id: 'demo-fs-02', title: 'Senior Full Stack Developer', company: 'Freshworks',
    location: 'Chennai, India', country: 'IN', workMode: 'hybrid',
    salary: '₹25L – ₹42L p.a.', jobType: 'full-time',
    skills: ['Ruby on Rails', 'React', 'PostgreSQL', 'Elasticsearch', 'Redis', 'AWS'],
    tags: ['fullstack', 'full-stack', 'rails', 'react', 'ruby', 'saas'],
    desc: 'Build CRM and customer support SaaS products serving 60,000+ businesses. Lead technical design and implementation of product features across Rails backend and React frontend. Mentor junior engineers, review code, and contribute to system architecture decisions.',
    applyUrl: 'https://careers.freshworks.com',
    postedAt: '3d ago',
  },
  {
    id: 'demo-fs-03', title: 'Product Engineer', company: 'Chargebee',
    location: 'Remote', country: 'IN', workMode: 'remote',
    salary: '₹20L – ₹35L p.a.', jobType: 'full-time',
    skills: ['React', 'Java', 'Spring Boot', 'MySQL', 'Redis', 'Kubernetes'],
    tags: ['fullstack', 'full-stack', 'react', 'java', 'spring'],
    desc: 'Build subscription billing infrastructure for 6,500+ SaaS companies globally. Work across React frontend and Spring Boot backend. Design APIs that handle complex billing logic, revenue recognition, and multi-currency support. High ownership and remote-first.',
    applyUrl: 'https://www.chargebee.com/careers',
    postedAt: '5d ago',
  },

  // ── Data / ML / AI ───────────────────────────────────────────────────────
  {
    id: 'demo-ds-01', title: 'Data Scientist', company: 'Flipkart',
    location: 'Bangalore, India', country: 'IN', workMode: 'hybrid',
    salary: '₹22L – ₹42L p.a.', jobType: 'full-time',
    skills: ['Python', 'Machine Learning', 'Scikit-learn', 'Pandas', 'SQL', 'Spark'],
    tags: ['data', 'data science', 'machine learning', 'python', 'ml', 'analytics'],
    desc: 'Build recommendation and pricing models for India\'s largest e-commerce platform. Develop ML models for user personalization, demand forecasting, and fraud detection. Work with petabyte-scale data on Spark, deploy models with MLflow, and measure business impact.',
    applyUrl: 'https://www.flipkartcareers.com',
    postedAt: '3d ago',
  },
  {
    id: 'demo-ds-02', title: 'ML Engineer', company: 'Juspay',
    location: 'Bangalore, India', country: 'IN', workMode: 'remote',
    salary: '₹20L – ₹38L p.a.', jobType: 'full-time',
    skills: ['Python', 'PyTorch', 'TensorFlow', 'MLOps', 'Kubernetes', 'FastAPI'],
    tags: ['ml', 'machine learning', 'ai', 'python', 'pytorch', 'deep learning', 'mlops'],
    desc: 'Build ML systems for payment fraud detection and risk scoring at scale. Own the full MLOps pipeline: training, evaluation, A/B testing, and production deployment. Work with LLMs for document processing. Strong Python, PyTorch, and MLflow skills required.',
    applyUrl: 'https://careers.juspay.in',
    postedAt: '1d ago',
  },
  {
    id: 'demo-ds-03', title: 'Data Analyst', company: 'OLA',
    location: 'Bangalore, India', country: 'IN', workMode: 'hybrid',
    salary: '₹12L – ₹22L p.a.', jobType: 'full-time',
    skills: ['SQL', 'Python', 'Pandas', 'Tableau', 'Excel', 'Statistics'],
    tags: ['data', 'analyst', 'analytics', 'sql', 'python', 'bi'],
    desc: 'Analyze ride and driver data to improve platform economics. Build dashboards in Tableau, write complex SQL queries on Hive and BigQuery, and present insights to product and leadership. Statistical analysis and experimentation (A/B testing) skills required.',
    applyUrl: 'https://olacabs.com/careers',
    postedAt: '4d ago',
  },

  // ── DevOps / Cloud ────────────────────────────────────────────────────────
  {
    id: 'demo-do-01', title: 'DevOps Engineer', company: 'Hasura',
    location: 'Remote', country: 'IN', workMode: 'remote',
    salary: '₹22L – ₹38L p.a.', jobType: 'full-time',
    skills: ['Kubernetes', 'Docker', 'Terraform', 'AWS', 'GitHub Actions', 'Helm', 'Linux'],
    tags: ['devops', 'cloud', 'kubernetes', 'docker', 'terraform', 'aws', 'infrastructure', 'sre'],
    desc: 'Build and maintain cloud infrastructure serving Hasura Cloud — managed GraphQL for 100K+ developers. Own Kubernetes clusters on AWS EKS, implement GitOps with ArgoCD, write Terraform for multi-region deployments. Strong Linux and bash scripting required.',
    applyUrl: 'https://hasura.io/careers',
    postedAt: '2d ago',
  },
  {
    id: 'demo-do-02', title: 'Site Reliability Engineer', company: 'Atlassian',
    location: 'Remote', country: 'AU', workMode: 'remote',
    salary: '$120,000 – $160,000 p.a.', jobType: 'full-time',
    skills: ['Kubernetes', 'AWS', 'Python', 'Terraform', 'Prometheus', 'Grafana', 'Go'],
    tags: ['sre', 'devops', 'cloud', 'aws', 'kubernetes', 'reliability', 'infrastructure'],
    desc: 'Maintain 99.99% uptime for Jira, Confluence, and Bitbucket used by 250,000+ customers. Design observability systems with Prometheus + Grafana, automate incident response, and reduce toil through engineering. On-call rotation with strong blameless postmortem culture.',
    applyUrl: 'https://www.atlassian.com/company/careers',
    postedAt: '3d ago',
  },
  {
    id: 'demo-do-03', title: 'Cloud Infrastructure Engineer', company: 'Infosys BPM',
    location: 'Hyderabad, India', country: 'IN', workMode: 'hybrid',
    salary: '₹15L – ₹28L p.a.', jobType: 'full-time',
    skills: ['AWS', 'Azure', 'Docker', 'Terraform', 'Python', 'Jenkins', 'Linux'],
    tags: ['cloud', 'aws', 'azure', 'devops', 'infrastructure', 'terraform'],
    desc: 'Design and implement cloud migration strategies for enterprise clients. Work with AWS and Azure, build IaC with Terraform, set up CI/CD pipelines with Jenkins and GitHub Actions, and ensure security compliance. AWS Solutions Architect certification preferred.',
    applyUrl: 'https://careers.infosys.com',
    postedAt: '6d ago',
  },

  // ── Mobile ────────────────────────────────────────────────────────────────
  {
    id: 'demo-mo-01', title: 'React Native Developer', company: 'Urban Company',
    location: 'Remote', country: 'IN', workMode: 'remote',
    salary: '₹18L – ₹32L p.a.', jobType: 'full-time',
    skills: ['React Native', 'TypeScript', 'Redux', 'iOS', 'Android', 'Firebase'],
    tags: ['mobile', 'react native', 'ios', 'android', 'react', 'app'],
    desc: 'Build the Urban Company consumer and partner apps used by 500K+ users monthly. Work with React Native + TypeScript, implement complex navigation flows, integrate payment SDKs, and optimize app performance. Experience with Detox for E2E testing is a plus.',
    applyUrl: 'https://careers.urbancompany.com',
    postedAt: '4d ago',
  },
  {
    id: 'demo-mo-02', title: 'Android Developer', company: 'Dream11',
    location: 'Mumbai, India', country: 'IN', workMode: 'hybrid',
    salary: '₹15L – ₹28L p.a.', jobType: 'full-time',
    skills: ['Kotlin', 'Android', 'Jetpack Compose', 'MVVM', 'Coroutines', 'Room'],
    tags: ['android', 'mobile', 'kotlin', 'app', 'jetpack'],
    desc: 'Build real-time fantasy sports experiences for 100M+ users with peak traffic during IPL. Work with Kotlin + Jetpack Compose, implement real-time score updates via WebSockets, optimize app startup time, and ensure crash-free rates above 99.9%. High-performance engineering.',
    applyUrl: 'https://jobs.dream11.com',
    postedAt: '5d ago',
  },

  // ── General Software Engineering ──────────────────────────────────────────
  {
    id: 'demo-ge-01', title: 'Software Engineer', company: 'Stripe',
    location: 'Remote', country: 'US', workMode: 'remote',
    salary: '$150,000 – $200,000 p.a.', jobType: 'full-time',
    skills: ['Ruby', 'Go', 'Java', 'PostgreSQL', 'Kafka', 'AWS', 'REST API'],
    tags: ['software', 'engineer', 'backend', 'api', 'payments', 'fintech'],
    desc: 'Build the financial infrastructure that powers internet commerce for millions of businesses. Work on core payment APIs, fraud systems, or developer tooling. Stripe uses Ruby, Go, and Java across services. Strong focus on correctness, reliability, and developer experience.',
    applyUrl: 'https://stripe.com/jobs',
    postedAt: '2d ago',
  },
  {
    id: 'demo-ge-02', title: 'Software Engineer', company: 'Zoho',
    location: 'Chennai, India', country: 'IN', workMode: 'onsite',
    salary: '₹10L – ₹22L p.a.', jobType: 'full-time',
    skills: ['Java', 'JavaScript', 'MySQL', 'REST API', 'Linux', 'Python'],
    tags: ['software', 'engineer', 'fullstack', 'java', 'javascript', 'saas'],
    desc: 'Build SaaS products used by 80M+ users across CRM, email, finance, and HR. Work with Java backend services and modern JavaScript frontends. Zoho builds everything in-house — no third-party dependencies. Strong fundamentals over framework knowledge.',
    applyUrl: 'https://careers.zohocorp.com',
    postedAt: '7d ago',
  },
];

// ── Relevance scoring ─────────────────────────────────────────────────────────

function scoreJobRelevance(job: DemoJobRaw, query: string): number {
  const q = query.toLowerCase();
  const words = q.split(/\s+/).filter(w => w.length > 2);
  let score = 0;

  // Tag matches are strongest signal
  for (const word of words) {
    for (const tag of job.tags) {
      if (tag === word || tag.includes(word) || word.includes(tag)) {
        score += 10;
        break;
      }
    }
  }

  // Skill matches
  const skillsLow = job.skills.map(s => s.toLowerCase());
  for (const word of words) {
    if (skillsLow.some(s => s.includes(word) || word.includes(s))) {
      score += 6;
    }
  }

  // Title / description match
  const titleLow = job.title.toLowerCase();
  const descLow  = job.desc.toLowerCase();
  for (const word of words) {
    if (titleLow.includes(word)) score += 5;
    if (descLow.includes(word))  score += 2;
  }

  // Domain shortcuts
  if (/\b(react|frontend|next|vue|angular)\b/i.test(q) && job.tags.includes('react'))  score += 15;
  if (/\b(python|django|fastapi|flask)\b/i.test(q)     && job.tags.includes('python')) score += 15;
  if (/\b(node|express|nestjs|backend)\b/i.test(q)     && job.tags.includes('backend')) score += 15;
  if (/\b(fullstack|full.stack)\b/i.test(q)            && job.tags.includes('fullstack')) score += 15;
  if (/\b(devops|aws|cloud|kubernetes|docker)\b/i.test(q) && job.tags.includes('devops')) score += 15;
  if (/\b(android|ios|mobile|flutter)\b/i.test(q)      && job.tags.includes('mobile'))  score += 15;
  if (/\b(data|ml|machine|learning|analyst)\b/i.test(q) && job.tags.includes('data'))   score += 15;

  return score;
}

// ── Connector ─────────────────────────────────────────────────────────────────

function postedAtToISO(relativeStr: string): string {
  const now = Date.now();
  const m = relativeStr.match(/(\d+)([dhw])/);
  if (!m) return new Date(now).toISOString();
  const num  = parseInt(m[1], 10);
  const unit = m[2];
  const ms   = unit === 'd' ? num * 86400000
              : unit === 'h' ? num * 3600000
              : num * 7 * 86400000;
  return new Date(now - ms).toISOString();
}

export const demoConnector: JobConnector = {
  platform:  'other',
  name:      'AI Discovery',
  isEnabled: true, // always on — provides baseline data

  async search(params: JobSearchParams): Promise<JobConnectorResult> {
    const query    = params.query || 'software developer';
    const pageSize = params.pageSize ?? 20;
    const page     = params.page ?? 1;

    // Score and sort by relevance to the query
    const scored = DEMO_JOBS_RAW
      .map(j => ({ job: j, score: scoreJobRelevance(j, query) }))
      .sort((a, b) => b.score - a.score);

    // If remote filter requested, prioritize remote jobs but don't exclude others
    const sorted = params.remote
      ? [
          ...scored.filter(s => s.job.workMode === 'remote'),
          ...scored.filter(s => s.job.workMode !== 'remote'),
        ]
      : scored;

    const start  = (page - 1) * pageSize;
    const paged  = sorted.slice(start, start + pageSize);

    const jobs: NormalizedJob[] = paged.map(({ job: j }) =>
      buildNormalizedJob('other', j.id, {
        title:       j.title,
        company:     j.company,
        location:    j.location,
        country:     j.country,
        salary:      j.salary,
        description: j.desc,
        jobType:     j.jobType as any,
        workMode:    j.workMode,
        applyUrl:    j.applyUrl,
        postedAt:    postedAtToISO(j.postedAt),
        skills:      j.skills,
      }),
    );

    return {
      jobs,
      total:    DEMO_JOBS_RAW.length,
      page,
      hasMore:  start + pageSize < DEMO_JOBS_RAW.length,
      platform: 'other',
    };
  },
};

export const DEMO_JOB_COUNT = DEMO_JOBS_RAW.length;
