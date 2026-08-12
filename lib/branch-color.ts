/**
 * Branch-name → category/color mapping for the session list's branch chips.
 *
 * Matching is case-insensitive and considers only the part of the branch name
 * before the first "/" (or the whole name when there is no "/"). Version tags
 * like `v1.2.3` intentionally fall through to the "other" category.
 *
 * Colors are Catppuccin Frappe accents, chosen to read well on both the dark
 * sidebar surfaces and light themes.
 */

export interface BranchCategory {
  /** Stable machine key for the category. */
  key: string;
  /** Human-readable English label (the UI keeps its own i18n strings). */
  label: string;
}

interface BranchRule {
  key: string;
  label: string;
  color: string;
  prefixes: readonly string[];
}

/** Priority order matters — earlier rules win (e.g. hotfix before fix). */
const BRANCH_RULES: readonly BranchRule[] = [
  {
    key: "mainline",
    label: "mainline",
    color: "#ca9ee6", // mauve
    prefixes: ["main", "master", "develop", "dev", "release", "rc", "trunk", "prod"],
  },
  {
    key: "hotfix",
    label: "hotfix",
    color: "#b53d5d", // deep red
    prefixes: ["hotfix", "urgent", "emergency"],
  },
  {
    key: "fix",
    label: "fix",
    color: "#e78284", // red
    prefixes: ["fix", "bugfix", "patch", "quickfix"],
  },
  {
    key: "feat",
    label: "feature",
    color: "#a6d189", // green
    prefixes: ["feat", "feature", "enhancement", "enh"],
  },
  {
    key: "refactor",
    label: "refactor / perf",
    color: "#8caaee", // blue
    prefixes: ["refactor", "perf", "cleanup", "style", "optimize", "lint"],
  },
  {
    key: "docs",
    label: "docs / test",
    color: "#81c8be", // teal
    prefixes: ["docs", "doc", "test", "tests", "a11y"],
  },
  {
    key: "chore",
    label: "chore / build",
    color: "#e5c890", // yellow
    prefixes: ["chore", "build", "ci", "deps", "upgrade", "bump", "i18n"],
  },
];

const OTHER_CATEGORY: BranchCategory = { key: "other", label: "other" };
const OTHER_COLOR = "#a5adce"; // subtext gray

/** First "/"-separated segment of the branch name, trimmed and lowercased. */
function segmentOf(branch: string): string {
  const slash = branch.indexOf("/");
  return (slash === -1 ? branch : branch.slice(0, slash)).trim().toLowerCase();
}

/** Categorize a branch name (see rules above for precedence). */
export function branchCategory(branch: string): BranchCategory {
  const seg = segmentOf(branch);
  if (!seg) return OTHER_CATEGORY;
  for (const rule of BRANCH_RULES) {
    if (rule.prefixes.includes(seg)) return { key: rule.key, label: rule.label };
  }
  return OTHER_CATEGORY;
}

/** Chip color for a branch name (category color, or gray for "other"). */
export function branchColor(branch: string): string {
  const seg = segmentOf(branch);
  if (!seg) return OTHER_COLOR;
  for (const rule of BRANCH_RULES) {
    if (rule.prefixes.includes(seg)) return rule.color;
  }
  return OTHER_COLOR;
}
