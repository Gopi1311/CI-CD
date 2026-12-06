#!/usr/bin/env node
import { readFileSync } from "node:fs";
import {
  COMMIT_HEADER_MAX_LENGTH,
  COMMIT_HEADER_PATTERN,
  COMMIT_TYPES,
} from "./hookConfig.mjs";

const filePath = process.argv[2];
if (!filePath) {
  console.error("check-commit-message.mjs: missing commit message file path");
  process.exit(1);
}

const raw = readFileSync(filePath, "utf8");
const message = raw
  .split(/\r?\n/)
  .filter((line) => !line.startsWith("#"))
  .join("\n")
  .trim();

if (/^(Merge|Revert)\b/.test(message)) {
  process.exit(0);
}

if (message.length === 0) {
  console.error("✖ Commit blocked: empty commit message.");
  process.exit(1);
}

const header = message.split(/\r?\n/)[0].trim();
const problems = [];

if (header.length > COMMIT_HEADER_MAX_LENGTH) {
  problems.push(
    `Header is ${header.length} characters (maximum is ${COMMIT_HEADER_MAX_LENGTH}).`,
  );
}

if (!COMMIT_HEADER_PATTERN.test(header)) {
  problems.push(
    `Header "${header}" must match "type(scope): description" or "type: description".`,
  );
}

if (problems.length > 0) {
  console.error(
    [
      "",
      "✖ Commit blocked: commit message does not follow Conventional Commits.",
      ...problems.map((problem) => `    ${problem}`),
      "",
      `  Allowed types: ${COMMIT_TYPES.join(" | ")}`,
      "  Examples:      feat(auth): add refresh token support",
      "                 fix(books): handle missing ISBN field",
      "                 chore(hooks): add husky pre-commit gate",
      "",
    ].join("\n"),
  );
  process.exit(1);
}

process.exit(0);
