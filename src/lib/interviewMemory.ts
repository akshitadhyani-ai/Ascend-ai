import type { InterviewMemory } from '@/types/live-interview';

// Technologies to detect in candidate answers
const TECH_KEYWORDS = [
  // Frontend
  'React', 'Vue', 'Angular', 'Next.js', 'Nuxt', 'Svelte', 'SvelteKit', 'Remix',
  'TypeScript', 'JavaScript', 'HTML', 'CSS', 'Tailwind', 'Sass', 'styled-components',
  'Redux', 'Zustand', 'MobX', 'Recoil', 'GraphQL', 'Apollo',
  // Backend
  'Node.js', 'Express', 'Nest.js', 'Fastify', 'Hapi',
  'Django', 'FastAPI', 'Flask', 'Rails', 'Laravel', 'Spring', 'Spring Boot',
  'Go', 'Rust', 'Python', 'Java', 'Kotlin', 'Swift', 'C#', 'C++', 'PHP', 'Ruby', 'Scala',
  // Databases
  'PostgreSQL', 'MySQL', 'SQLite', 'SQL', 'MongoDB', 'Redis', 'Cassandra',
  'DynamoDB', 'Firestore', 'CosmosDB', 'Elasticsearch', 'Pinecone',
  'Snowflake', 'BigQuery', 'Redshift', 'Databricks',
  // Cloud / Infra
  'AWS', 'Azure', 'GCP', 'Vercel', 'Netlify', 'Heroku', 'Cloudflare',
  'Docker', 'Kubernetes', 'Terraform', 'Ansible', 'Helm',
  'Jenkins', 'GitHub Actions', 'CircleCI', 'GitLab CI',
  // Data / ML
  'TensorFlow', 'PyTorch', 'scikit-learn', 'Pandas', 'NumPy', 'Spark',
  'Hadoop', 'Kafka', 'RabbitMQ', 'SQS', 'Airflow', 'dbt', 'Tableau', 'Power BI', 'Looker',
  // Mobile
  'React Native', 'Flutter', 'Ionic', 'SwiftUI', 'Jetpack Compose',
  // Salesforce
  'Salesforce', 'Apex', 'LWC', 'Visualforce', 'SOQL', 'SOSL', 'Flow',
  // Misc
  'Git', 'Linux', 'Nginx', 'Apache', 'gRPC', 'REST', 'WebSocket', 'GraphQL',
  'Microservices', 'Serverless', 'CI/CD',
];

// Verbs that signal a project story
const PROJECT_VERB_RE = /\b(built|developed|created|designed|architected|led|launched|shipped|delivered|implemented|migrated|optimized|rebuilt|rewrote|scaled|deployed|integrated|automated|refactored)\b/gi;

export function extractMemoryFromAnswer(text: string): Partial<InterviewMemory> {
  // ── Technologies ──────────────────────────────────────────────
  const techSet = new Set<string>();
  for (const tech of TECH_KEYWORDS) {
    const escaped = tech.replace(/\./g, '\\.').replace(/\+/g, '\\+');
    if (new RegExp(`\\b${escaped}\\b`, 'i').test(text)) {
      techSet.add(tech);
    }
  }

  // ── Project snippets ──────────────────────────────────────────
  const projectSet = new Set<string>();
  const sentences  = text.split(/[.!?]+/);
  for (const sentence of sentences) {
    PROJECT_VERB_RE.lastIndex = 0;
    if (PROJECT_VERB_RE.test(sentence)) {
      const trimmed = sentence.trim();
      if (trimmed.length >= 20 && trimmed.length <= 140) {
        projectSet.add(trimmed);
      }
    }
  }
  PROJECT_VERB_RE.lastIndex = 0;

  return {
    mentionedTechnologies: Array.from(techSet),
    mentionedProjects:     Array.from(projectSet).slice(0, 4),
  };
}

export function mergeMemory(
  existing: InterviewMemory,
  update:   Partial<InterviewMemory>,
): InterviewMemory {
  const merge = <T>(a: T[], b: T[] = [], max: number): T[] =>
    Array.from(new Set([...a, ...b])).slice(0, max);

  return {
    mentionedTechnologies: merge(existing.mentionedTechnologies, update.mentionedTechnologies, 25),
    mentionedProjects:     merge(existing.mentionedProjects,     update.mentionedProjects,     8),
    mentionedSkills:       merge(existing.mentionedSkills,       update.mentionedSkills,       15),
    mentionedCompanies:    merge(existing.mentionedCompanies,    update.mentionedCompanies,    8),
    topicsExplored:        merge(existing.topicsExplored,        update.topicsExplored,        12),
  };
}

export const EMPTY_MEMORY: InterviewMemory = {
  mentionedTechnologies: [],
  mentionedProjects:     [],
  mentionedSkills:       [],
  mentionedCompanies:    [],
  topicsExplored:        [],
};

export function memoryToPromptContext(memory: InterviewMemory): string {
  const parts: string[] = [];
  if (memory.mentionedTechnologies.length > 0) {
    parts.push(`Technologies candidate mentioned: ${memory.mentionedTechnologies.join(', ')}`);
  }
  if (memory.mentionedProjects.length > 0) {
    parts.push(`Project work mentioned: ${memory.mentionedProjects.slice(0, 3).join('; ')}`);
  }
  if (memory.mentionedSkills.length > 0) {
    parts.push(`Skills highlighted: ${memory.mentionedSkills.join(', ')}`);
  }
  if (memory.topicsExplored.length > 0) {
    parts.push(`Topics already explored: ${memory.topicsExplored.join(', ')}`);
  }
  return parts.length > 0 ? parts.join('\n') : '';
}
