/**
 * Single source of truth for Library_System git hook policies.
 */

export const BRANCH_TAGS = [
  "feature",
  "bug",
  "fix",
  "chore",
  "devops",
  "docs",
];

/** Long-lived branches explicitly permitted by the repository workflow. */
export const LONG_LIVED_BRANCHES = [
  "master",
  "main",
  "develop",
  "dev",
  "qa",
  "uat",
  "prod",
];

/**
 * Working branch pattern:
 * - <tag>-<id-or-slug>  (e.g. feature-123, chore-1, fix-login)
 * - <tag>/<id-or-slug>  (e.g. feature/123-auth, bug/borrow-modal)
 */
export const BRANCH_PATTERN = new RegExp(
  `^(${BRANCH_TAGS.join("|")})[-/][a-z0-9][a-z0-9._-]*$`,
);

/** Conventional Commits types allowed in commit headers. */
export const COMMIT_TYPES = [
  "feat",
  "fix",
  "chore",
  "docs",
  "refactor",
  "test",
  "build",
  "ci",
  "style",
  "perf",
];

/**
 * Commit header pattern:
 *   type(scope): description
 *   type: description
 */
export const COMMIT_HEADER_PATTERN = new RegExp(
  `^(${COMMIT_TYPES.join("|")})(\\([a-z0-9][a-z0-9._/-]*\\))?:\\s+\\S.*$`,
);

export const COMMIT_HEADER_MAX_LENGTH = 100;

/**
 * Critical engineering and quality-gate files.
 * Staged changes to these paths require a `chore` branch (or a long-lived
 * branch during merges/setup).
 */
export const PROTECTED_PATHS = [
  ".github/",
  ".husky/",
  "scripts/git-hooks/",
  ".lintstagedrc.mjs",
  "eslint.config.js",
  "tsconfig.json",
  "tsconfig.app.json",
  "tsconfig.node.json",
  "vite.config.ts",
  "pnpm-workspace.yaml",
];

export function isChoreBranch(branch) {
  return /^chore[-/][a-z0-9][a-z0-9._-]*$/.test(branch);
}

export function isLongLivedBranch(branch) {
  return LONG_LIVED_BRANCHES.includes(branch);
}
