#!/usr/bin/env node
import { execFileSync } from "node:child_process";
import {
  BRANCH_PATTERN,
  BRANCH_TAGS,
  LONG_LIVED_BRANCHES,
  isLongLivedBranch,
} from "./hookConfig.mjs";

function getCurrentBranch() {
  try {
    return execFileSync("git", ["symbolic-ref", "--short", "HEAD"], {
      encoding: "utf8",
    }).trim();
  } catch {
    try {
      return execFileSync("git", ["rev-parse", "--abbrev-ref", "HEAD"], {
        encoding: "utf8",
      }).trim();
    } catch {
      return "";
    }
  }
}

const branch = getCurrentBranch();
if (!branch) {
  console.error("✖ Commit blocked: unable to determine current Git branch.");
  process.exit(1);
}

// Allow detached HEAD (rebase, cherry-pick, bisect).
if (branch === "HEAD") {
  process.exit(0);
}

if (isLongLivedBranch(branch) || BRANCH_PATTERN.test(branch)) {
  process.exit(0);
}

console.error(
  [
    "",
    `✖ Commit blocked: branch name "${branch}" does not follow repository naming rules.`,
    "",
    `  Long-lived branches: ${LONG_LIVED_BRANCHES.join(", ")}`,
    `  Working branches:    <tag>-<name> or <tag>/<name>`,
    `  Allowed tags:        ${BRANCH_TAGS.join(" | ")}`,
    "  Examples:            feature-123, feature/books-filter, fix-login, chore/hooks",
    "",
    "  Rename your branch:  git branch -m <new-branch-name>",
    "",
  ].join("\n"),
);
process.exit(1);
