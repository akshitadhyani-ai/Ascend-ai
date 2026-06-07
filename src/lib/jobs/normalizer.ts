import type {
  NormalizedJob, JobType, WorkMode, SeniorityLevel, JobPlatform,
} from '@/types/jobs';
import { createHash } from 'crypto';

// ── ID Generation ────────────────────────────────────────────────────────────

export function makeJobId(platform: JobPlatform, externalId: string): string {
  return createHash('md5')
    .update(`${platform}::${externalId}`)
    .digest('hex')
    .slice(0, 16);
}

// ── Field Normalizers ────────────────────────────────────────────────────────

export function inferWorkMode(
  text: string,
  location?: string,
): WorkMode {
  const s = (text + ' ' + (location ?? '')).toLowerCase();
  if (s.includes('remote'))                                    return 'remote';
  if (s.includes('hybrid'))                                    return 'hybrid';
  if (s.includes('work from home') || s.includes('wfh'))      return 'remote';
  if (s.includes('work from anywhere') || s.includes('wfa'))  return 'remote';
  return 'onsite';
}

export function inferJobType(text: string): JobType {
  const s = text.toLowerCase();
  if (s.includes('intern'))                                  return 'internship';
  if (s.includes('contract') || s.includes('contractor'))   return 'contract';
  if (s.includes('part-time') || s.includes('part time'))   return 'part-time';
  if (s.includes('freelance') || s.includes('consultant'))  return 'freelance';
  return 'full-time';
}

export function inferSeniority(title: string, desc?: string): SeniorityLevel {
  const s = (title + ' ' + (desc ?? '')).toLowerCase();
  if (s.match(/\b(intern|internship|trainee|apprentice)\b/))               return 'intern';
  if (s.match(/\b(junior|jr\.?|entry.?level|fresher|graduate|0.?[12] year)\b/)) return 'entry';
  if (s.match(/\b(senior|sr\.?|lead|principal|staff|expert|architect)\b/)) return 'senior';
  if (s.match(/\b(manager|head|director|vp|vice president|engineering manager)\b/)) return 'lead';
  if (s.match(/\b(cto|ceo|cfo|c-suite|chief|founder|co-founder)\b/))       return 'executive';
  return 'mid';
}

// Comprehensive tech skill list — covers frontend, backend, cloud, AI/ML, mobile, DB
const TECH_SKILLS = [
  // Languages
  'JavaScript', 'TypeScript', 'Python', 'Java', 'Go', 'Golang', 'Rust', 'C++', 'C#', 'C',
  'Ruby', 'PHP', 'Swift', 'Kotlin', 'Scala', 'Elixir', 'Haskell', 'R', 'MATLAB', 'Perl',
  // Frontend
  'React', 'Next.js', 'Vue', 'Angular', 'Svelte', 'Remix', 'Astro', 'Ember',
  'Redux', 'Zustand', 'MobX', 'Recoil', 'SWR', 'TanStack Query',
  'Tailwind', 'CSS', 'SASS', 'SCSS', 'Bootstrap', 'Material UI', 'Chakra UI', 'shadcn',
  'HTML', 'HTML5', 'CSS3', 'WebGL', 'Three.js', 'D3.js', 'Chart.js',
  // Backend
  'Node.js', 'Express', 'NestJS', 'Fastify', 'Hapi',
  'Django', 'Flask', 'FastAPI', 'Celery',
  'Spring', 'Spring Boot', 'Laravel', 'Rails', 'Gin', 'Echo', 'Fiber',
  'GraphQL', 'REST', 'gRPC', 'WebSockets', 'tRPC', 'OpenAPI',
  // Databases
  'PostgreSQL', 'MySQL', 'SQLite', 'SQL Server', 'Oracle',
  'MongoDB', 'Redis', 'Elasticsearch', 'Cassandra', 'DynamoDB', 'Firestore',
  'Supabase', 'PlanetScale', 'CockroachDB', 'Neo4j',
  'Prisma', 'TypeORM', 'Sequelize', 'Drizzle', 'SQLAlchemy',
  // Cloud & DevOps
  'AWS', 'GCP', 'Azure', 'Cloudflare', 'Vercel', 'Netlify', 'Railway', 'Render',
  'Docker', 'Kubernetes', 'Terraform', 'Ansible', 'Pulumi', 'Helm',
  'CI/CD', 'GitHub Actions', 'GitLab CI', 'Jenkins', 'CircleCI', 'ArgoCD',
  'Linux', 'Bash', 'Shell', 'Nginx', 'Apache', 'Caddy',
  'Lambda', 'Serverless', 'Edge Functions', 'CloudFront', 'S3',
  // AI/ML
  'TensorFlow', 'PyTorch', 'Scikit-learn', 'Keras', 'JAX',
  'NLP', 'LLM', 'OpenAI', 'LangChain', 'LlamaIndex', 'RAG', 'Hugging Face',
  'Pandas', 'NumPy', 'Matplotlib', 'Seaborn', 'SciPy',
  'Machine Learning', 'Deep Learning', 'Computer Vision', 'MLOps',
  // Mobile
  'React Native', 'Flutter', 'iOS', 'Android', 'Expo', 'SwiftUI', 'Jetpack Compose',
  // Tools & Process
  'Git', 'GitHub', 'GitLab', 'Bitbucket', 'Jira', 'Confluence', 'Notion',
  'Figma', 'Storybook', 'Webpack', 'Vite', 'Babel', 'ESLint', 'Prettier',
  'Agile', 'Scrum', 'Kanban', 'TDD', 'BDD', 'DDD',
  // Data
  'Kafka', 'RabbitMQ', 'SQS', 'Pub/Sub', 'Spark', 'Hadoop', 'Airflow',
  'dbt', 'Snowflake', 'BigQuery', 'Redshift', 'Databricks',
  // Security
  'OAuth', 'JWT', 'SAML', 'SSO', 'OWASP', 'Pen Testing',
  // Misc
  'SQL', 'NoSQL', 'Microservices', 'Monorepo', 'WebAssembly', 'Blockchain', 'Solidity',
];

// Pre-build escaped regex per skill (compile once, not per call)
const SKILL_PATTERNS: Array<{ skill: string; re: RegExp }> = TECH_SKILLS.map(skill => ({
  skill,
  // Escape ALL special regex chars in skill name
  re: new RegExp(`\\b${skill.replace(/[.+*?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i'),
}));

export function extractSkills(text: string): string[] {
  const found: string[] = [];
  for (const { skill, re } of SKILL_PATTERNS) {
    if (re.test(text)) found.push(skill);
    if (found.length >= 20) break;
  }
  return found;
}

// ── Salary Parsing ───────────────────────────────────────────────────────────

export function parseSalary(text: string): {
  salaryMin: number | null;
  salaryMax: number | null;
  currency:  string;
  display:   string;
} {
  if (!text) return { salaryMin: null, salaryMax: null, currency: 'INR', display: '' };

  // INR: ₹12L, INR 12-18 LPA, Rs. 1,20,000
  const inrMatch = text.match(/(?:₹|INR|Rs\.?)\s*([\d,.]+)\s*(?:[-–]\s*([\d,.]+))?(?:\s*(?:L|LPA|Lakh|Lakhs))?/i);
  if (inrMatch) {
    const toNum = (s: string) => parseFloat(s.replace(/,/g, ''));
    const min = inrMatch[1] ? toNum(inrMatch[1]) : null;
    const max = inrMatch[2] ? toNum(inrMatch[2]) : null;
    return {
      salaryMin: min && min < 1000 ? min * 100_000 : min,
      salaryMax: max && max < 1000 ? max * 100_000 : max,
      currency:  'INR',
      display:   text.trim(),
    };
  }

  // USD: $80k-$120k, $80,000 – $120,000, $80k/yr
  // Capture the k suffix inside the group so we can detect it
  const usdMatch = text.match(/\$\s*([\d,.]+)(k?)\s*(?:[-–]\s*\$?\s*([\d,.]+)(k?))?/i);
  if (usdMatch) {
    const toNum = (s: string) => parseFloat(s.replace(/,/g, ''));
    const minRaw   = toNum(usdMatch[1]);
    const minIsK   = usdMatch[2]?.toLowerCase() === 'k';
    const salaryMin = minIsK ? minRaw * 1000 : minRaw;

    let salaryMax: number | null = null;
    if (usdMatch[3]) {
      const maxRaw = toNum(usdMatch[3]);
      const maxIsK = usdMatch[4]?.toLowerCase() === 'k';
      salaryMax = maxIsK ? maxRaw * 1000 : maxRaw;
    }

    return { salaryMin, salaryMax, currency: 'USD', display: text.trim() };
  }

  // LPA range without currency symbol: "12-18 LPA"
  const lpaMatch = text.match(/([\d.]+)\s*[-–]\s*([\d.]+)\s*LPA/i);
  if (lpaMatch) {
    return {
      salaryMin: parseFloat(lpaMatch[1]) * 100_000,
      salaryMax: parseFloat(lpaMatch[2]) * 100_000,
      currency:  'INR',
      display:   text.trim(),
    };
  }

  return { salaryMin: null, salaryMax: null, currency: 'INR', display: text.trim() };
}

export function truncate(s: string, len = 280): string {
  if (s.length <= len) return s;
  return s.slice(0, len - 1) + '…';
}

// ── Build a fully normalized job from partial data ────────────────────────────

export function buildNormalizedJob(
  platform: JobPlatform,
  externalId: string,
  raw: {
    title:        string;
    company:      string;
    location?:    string;
    country?:     string;
    salary?:      string;
    description?: string;
    jobType?:     string;
    workMode?:    string;
    applyUrl:     string;
    companyLogo?: string;
    postedAt?:    string;
    skills?:      string[];
  },
): NormalizedJob {
  const desc       = raw.description ?? '';
  const location   = raw.location ?? 'Not specified';
  const salaryInfo = parseSalary(raw.salary ?? '');

  return {
    id:           makeJobId(platform, externalId),
    externalId,
    platform,
    title:        raw.title.trim(),
    company:      raw.company.trim(),
    location,
    country:      raw.country ?? 'IN',
    salary:       salaryInfo.display || null,
    salaryMin:    salaryInfo.salaryMin,
    salaryMax:    salaryInfo.salaryMax,
    currency:     salaryInfo.currency,
    description:  desc,
    shortDesc:    truncate(desc.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()),
    skills:       raw.skills?.length ? raw.skills : extractSkills(desc + ' ' + raw.title),
    jobType:      inferJobType(raw.jobType ?? desc),
    workMode:     inferWorkMode(raw.workMode ?? desc, location),
    seniority:    inferSeniority(raw.title, desc),
    experience:   null,
    applyUrl:     raw.applyUrl,
    companyLogo:  raw.companyLogo ?? null,
    postedAt:     raw.postedAt ?? null,
    isActive:     true,
    isVerified:   false,
  };
}
