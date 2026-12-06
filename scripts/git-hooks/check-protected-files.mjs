#!/usr/bin/env node
import { execFileSync } from "node:child_process";
import {
  PROTECTED_PATHS,
  isChoreBranch,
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

function getStagedFiles() {
  const raw = execFileSync(
    "git",
    ["diff", "--cached", "--name-only", "-z", "--no-renames"],
    { encoding: "utf8" },
  );
  return raw.split("\0").filter(Boolean);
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

if (isLongLivedBranch(branch) || isChoreBranch(branch)) {
  process.exit(0);
}

const stagedFiles = getStagedFiles();
const touched = stagedFiles.filter((file) =>
  PROTECTED_PATHS.some((protectedPath) =>
    protectedPath.endsWith("/")
      ? file.startsWith(protectedPath)
      : file === protectedPath,
  ),
);

if (touched.length > 0) {
  console.error(
    [
      "",
      "✖ Commit blocked: staged changes touch protected quality-gate files:",
      ...touched.map((file) => `    ${file}`),
      "",
      `  Current branch: "${branch}"`,
      "  Protected config changes are only permitted on a chore branch",
      "  (e.g. chore-1 or chore/hooks-update).",
      "",
      "  Unstage unrelated files with: git restore --staged <file>",
      "",
    ].join("\n"),
  );
  process.exit(1);
}

process.exit(0);
