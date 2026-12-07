// Developer tool, not used by the Netlify build. Splits a release into upload ZIPs of at most 80 files.
//   node tools/package-release.mjs <baseline-ref> <output-dir> <release-name>
// Lists files added or changed since the baseline, skips .DS_Store and build output, keeps the repository-relative
// paths with no wrapper folder, and prints the deletions, per-package counts and SHA-256 values.
import { execFileSync } from "node:child_process"; import fs from "node:fs"; import crypto from "node:crypto";
const [base, out, name] = process.argv.slice(2); if (!base || !out || !name) { console.error("usage: package-release.mjs <baseline-ref> <output-dir> <release-name>"); process.exit(1); }
const git = (...a) => execFileSync("git", a, { encoding: "utf8", maxBuffer: 1 << 28 }).split("\n").filter(Boolean);
const skip = (f) => /(^|\/)\.DS_Store$/.test(f) || /^(public|public-preview|node_modules)\//.test(f);
const add = git("diff", "--name-only", "--diff-filter=AM", base, "HEAD").filter((f) => !skip(f)).sort(), del = git("diff", "--name-only", "--diff-filter=D", base, "HEAD");
const MAX = 80, n = Math.ceil(add.length / MAX); fs.mkdirSync(out, { recursive: true });
for (let i = 0; i < n; i++) {
  const part = add.slice(i * MAX, (i + 1) * MAX), z = `${out}/${name}-upload-${i + 1}-of-${n}.zip`; fs.rmSync(z, { force: true });
  execFileSync("zip", ["-q", z, "-@"], { input: part.join("\n") });
  console.log(`${z}: ${part.length} files, sha256 ${crypto.createHash("sha256").update(fs.readFileSync(z)).digest("hex")}`);
}
console.log(`${add.length} files in ${n} packages. Deletions by hand (${del.length}):\n` + del.map((d) => "  " + d).join("\n"));
