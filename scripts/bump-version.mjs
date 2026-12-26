#!/usr/bin/env node
/**
 * Automatic Semantic Versioning helper for OccuMed Analytics.
 * Keeps package.json, src-tauri/tauri.conf.json, and src-tauri/Cargo.toml in sync.
 *
 * Usage:
 *   node scripts/bump-version.mjs auto       # Detect bump type from latest git commit / diff
 *   node scripts/bump-version.mjs patch      # 1.0.0 -> 1.0.1
 *   node scripts/bump-version.mjs minor      # 1.0.0 -> 1.1.0
 *   node scripts/bump-version.mjs major      # 1.0.0 -> 2.0.0
 *   node scripts/bump-version.mjs check      # Print detected bump type without editing files
 */

import { execSync } from "child_process";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, "..");

const FILES = {
  pkg: path.join(ROOT, "package.json"),
  tauri: path.join(ROOT, "src-tauri", "tauri.conf.json"),
  cargo: path.join(ROOT, "src-tauri", "Cargo.toml"),
};

function runGit(cmd) {
  try {
    return execSync(cmd, { cwd: ROOT, stdio: ["ignore", "pipe", "ignore"] })
      .toString("utf8")
      .trim();
  } catch {
    return "";
  }
}

function detectBumpLevel() {
  const commitMsg = runGit("git log -1 --pretty=%B") || "";
  const lower = commitMsg.toLowerCase();

  // 1. Explicit breaking / major markers
  if (
    /breaking\s+change/i.test(commitMsg) ||
    /^[a-z]+(\([^)]+\))?!:/m.test(commitMsg) ||
    /\b(major|breaking|تغییر\s*اساسی|بازنویسی\s*کامل)\b/i.test(lower)
  ) {
    return "major";
  }

  // 2. Feature / minor markers
  if (
    /^(feat|feature)(\([^)]+\))?:/m.test(commitMsg) ||
    /\b(minor|new\s+feature|add(ed|ing)?|feature|افزودن|اضافه|قابلیت\s*جدید|امکانات\s*جدید)\b/i.test(lower)
  ) {
    return "minor";
  }

  // 3. Diff-size heuristic when commit message is generic (e.g. "update")
  const shortStat = runGit("git show --stat --format= HEAD");
  const filesMatch = shortStat.match(/(\d+)\s+files?\s+changed/);
  const insMatch = shortStat.match(/(\d+)\s+insertions?\(\+\)/);
  const delMatch = shortStat.match(/(\d+)\s+deletions?\(-\)/);
  const filesChanged = filesMatch ? Number(filesMatch[1]) : 0;
  const linesChanged = (insMatch ? Number(insMatch[1]) : 0) + (delMatch ? Number(delMatch[1]) : 0);

  if (filesChanged >= 12 || linesChanged >= 800) {
    return "major";
  }
  if (filesChanged >= 4 || linesChanged >= 150) {
    return "minor";
  }

  return "patch";
}

function bumpSemver(current, level) {
  const match = String(current).match(/^(\d+)\.(\d+)\.(\d+)/);
  if (!match) {
    throw new Error(`Invalid SemVer string: "${current}"`);
  }
  let major = Number(match[1]);
  let minor = Number(match[2]);
  let patch = Number(match[3]);

  if (level === "major") {
    major += 1;
    minor = 0;
    patch = 0;
  } else if (level === "minor") {
    minor += 1;
    patch = 0;
  } else {
    patch += 1;
  }
  return `${major}.${minor}.${patch}`;
}

function updatePackageJson(newVersion) {
  const raw = fs.readFileSync(FILES.pkg, "utf8");
  const data = JSON.parse(raw);
  const oldVersion = data.version || "1.0.0";
  data.version = newVersion;
  fs.writeFileSync(FILES.pkg, JSON.stringify(data, null, 2) + "\n", "utf8");
  return oldVersion;
}

function updateTauriConf(newVersion) {
  if (!fs.existsSync(FILES.tauri)) return;
  const raw = fs.readFileSync(FILES.tauri, "utf8");
  const data = JSON.parse(raw);
  data.version = newVersion;
  fs.writeFileSync(FILES.tauri, JSON.stringify(data, null, 2) + "\n", "utf8");
}

function updateCargoToml(newVersion) {
  if (!fs.existsSync(FILES.cargo)) return;
  const raw = fs.readFileSync(FILES.cargo, "utf8");
  // Update only the first version field inside [package]
  const updated = raw.replace(/^version\s*=\s*"[^"]+"/m, `version = "${newVersion}"`);
  fs.writeFileSync(FILES.cargo, updated, "utf8");
}

function main() {
  const arg = (process.argv[2] || "auto").toLowerCase();
  const pkgData = JSON.parse(fs.readFileSync(FILES.pkg, "utf8"));
  const currentVersion = pkgData.version || "1.0.0";

  if (arg === "check") {
    const level = detectBumpLevel();
    console.log(level);
    return;
  }

  let level = arg;
  if (arg === "auto") {
    level = detectBumpLevel();
  }
  if (!["patch", "minor", "major"].includes(level)) {
    throw new Error(`Invalid bump type "${arg}". Use: auto | patch | minor | major | check`);
  }

  const nextVersion = bumpSemver(currentVersion, level);
  updatePackageJson(nextVersion);
  updateTauriConf(nextVersion);
  updateCargoToml(nextVersion);

  console.log(`Bumped version (${level}): ${currentVersion} -> ${nextVersion}`);

  // Expose outputs cleanly for GitHub Actions if running in CI
  if (process.env.GITHUB_OUTPUT) {
    fs.appendFileSync(
      process.env.GITHUB_OUTPUT,
      `version=${nextVersion}\nold_version=${currentVersion}\nbump_level=${level}\n`,
      "utf8"
    );
  }
}

main();
