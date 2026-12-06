import path from "node:path";

/** Windows CreateProcess / cmd.exe argv limit is ~8191 chars; keep a safe margin. */
const MAX_COMMAND_CHARS = 7000;

function toRelativeQuoted(file) {
  const relative = path.relative(process.cwd(), file).split(path.sep).join("/");
  return `"${relative.replace(/"/g, '\\"')}"`;
}

function chunkQuotedPaths(quotedPaths, commandPrefix) {
  const chunks = [];
  let current = [];
  let currentLength = commandPrefix.length;

  for (const quoted of quotedPaths) {
    const addition = quoted.length + 1;
    if (current.length > 0 && currentLength + addition > MAX_COMMAND_CHARS) {
      chunks.push(current);
      current = [];
      currentLength = commandPrefix.length;
    }
    current.push(quoted);
    currentLength += addition;
  }

  if (current.length > 0) {
    chunks.push(current);
  }

  return chunks;
}

function buildBatchedCommands(commandPrefix, files) {
  const quoted = files.map(toRelativeQuoted);
  return chunkQuotedPaths(quoted, commandPrefix).map(
    (chunk) => `${commandPrefix}${chunk.join(" ")}`,
  );
}

export default {
  "*.{ts,tsx}": (filenames) =>
    buildBatchedCommands("eslint --fix --no-warn-ignored ", filenames),
};
