// Re-exports from ai.ts for backwards compatibility.
// All new code should import from '@/lib/ai' directly.
export {
  callAI as callClaude,
  callAIStream as callClaudeStream,
  generateResumeHTML,
  analyzeATS,
  matchJobDescription,
  enhanceSummary,
  enhanceBullets,
  enhanceProject,
  suggestSkills,
} from '@/lib/ai';
