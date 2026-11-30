#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import {
  normalizeFilingStatus,
  normalizeResidencyStatus,
  normalizeWorkspaceInput,
  runFullAnalysis,
} from "../src/engine.mjs";
import {
  formatFbarCsv,
  formatFbarMarkdown,
  formatFeieVsFtcCsv,
  formatFeieVsFtcMarkdown,
  formatForm8938Csv,
  formatForm8938Markdown,
  formatFullReportMarkdown,
  formatFullSummaryCsv,
  formatPptCsv,
  formatPptMarkdown,
} from "../src/formatters.mjs";
import { FOREIGN_TAX_PRESETS, getPresetById } from "../src/presets.mjs";

const VERSION = "1.0.0";
const COMMANDS = new Set(["analyze", "fbar", "fatca", "ppt", "feie-ftc", "sample"]);

function printHelp() {
  console.log(`fbar8938 / fbar114-form8938-feie2555 v${VERSION}
Zero-dependency, 100% offline Node.js CLI & ESM library for 2026 U.S. expat &
cross-border tax compliance — FinCEN Form 114 (FBAR >$10K peak balance, 17
Treasury FX rates, Box 14a 25+ accounts, Bittner $16,536 penalty), IRS Form 8938
(FATCA 4-tier matrix), 2026 Form 2555 ($132,900 FEIE 330-day PPT sliding-window
optimizer & Foreign Housing Exclusion), and IRC §911(f) FEIE Stacking vs.
Form 1116 Foreign Tax Credit (IRC §904 General/Passive basket separation & ACTC).

Companion CLI for ForeignTaxSheet: https://fbar8938.hanzilla.co
Full offline B2B finance toolkit:  https://tools.hanzilla.co

USAGE:
  fbar8938 [command] [--demo | --input <file.json>] [options]

COMMANDS (optional — defaults to 'analyze'):
  analyze                Run all 4 modules: FBAR + Form 8938 + 330-Day PPT + FEIE vs FTC
  fbar                   FinCEN Form 114 (FBAR) multi-currency peak balance, Box 14a & penalties
  fatca                  IRS Form 8938 (FATCA) 4-tier threshold matrix & scope filter
  ppt                    2026 Form 2555 330-full-day PPT sliding window & Foreign Housing Exclusion
  feie-ftc               IRC §911(f) FEIE Stacking Rule vs. Form 1116 FTC & ACTC optimizer
  sample                 Emit a built-in synthetic 2026 scenario JSON starter file

INPUT OPTIONS:
  --demo                 Run with built-in synthetic demo scenario (default: london-europe-expat)
  --preset <id>          Select built-in synthetic preset:
                         london-europe-expat (default), dubai-zero-tax-nomad,
                         us-resident-fatca-50k, cpa-25-plus-accounts
  -i, --input <path>     Load taxpayer profile, accounts & US trips from JSON file (or '-' for stdin)

OUTPUT OPTIONS:
  --json                 Output structured JSON (exact integer cents + flags)
  --csv                  Output RFC-4180 CSV table
  --format <fmt>         Output format: markdown (default), json, csv
  -o, --output <path>    Write output to file instead of stdout

PROFILE OVERRIDES:
  --filing-status <st>   Override filing status: single, mfj, mfs, hoh
  --residency <res>      Override residency status: abroad, us
  --housing-city <code>  Override housing city (STANDARD, LONDON, DUBAI, ZURICH, TOKYO, CUSTOM, etc.)
  --custom-housing-cap <usd>  Custom annual housing cap in USD (with --housing-city CUSTOM)

CI / COMPLIANCE GUARDRAILS (exit code 2 on trigger):
  --fail-on-fbar         Exit 2 if FinCEN Form 114 (FBAR) filing is required (>$10,000 peak)
  --fail-on-8938         Exit 2 if IRS Form 8938 (FATCA) filing is required
  --fail-on-ppt-miss     Exit 2 if taxpayer does not qualify for Form 2555 FEIE

GENERAL OPTIONS:
  -h, --help             Show this help message
  -v, --version          Show version

EXAMPLES:
  fbar8938 --demo
  fbar8938 --demo --json
  fbar8938 --demo --csv
  fbar8938 --input samples/london-europe-expat.json
  fbar8938 --input samples/us-resident-fatca-50k.json --fail-on-fbar --fail-on-8938
  fbar8938 fbar --preset cpa-25-plus-accounts --csv -o out/fbar-accounts.csv
  fbar8938 fatca --preset us-resident-fatca-50k --json
  fbar8938 ppt --preset london-europe-expat
  fbar8938 feie-ftc --preset dubai-zero-tax-nomad --json
  fbar8938 sample --preset london-europe-expat > my-2026-foreign-tax.json

DISCLAIMER: Mathematical calculation & preparation reference only — NOT CPA, tax, or legal advice.`);
}

function parseArgs(argv) {
  const flags = {};
  const positionals = [];
  const booleanKeys = new Set([
    "help",
    "version",
    "demo",
    "json",
    "csv",
    "fail-on-fbar",
    "fail-on-8938",
    "fail-on-ppt-miss",
  ]);

  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token === "-h" || token === "--help") {
      flags.help = true;
    } else if (token === "-v" || token === "--version") {
      flags.version = true;
    } else if (token === "-i" || token === "--input") {
      flags.input = argv[++i];
    } else if (token === "-o" || token === "--output") {
      flags.output = argv[++i];
    } else if (token === "-") {
      positionals.push("-");
    } else if (token.startsWith("--")) {
      const eqIdx = token.indexOf("=");
      if (eqIdx !== -1) {
        const key = token.slice(2, eqIdx);
        const rawVal = token.slice(eqIdx + 1);
        flags[key] = booleanKeys.has(key)
          ? ["true", "1", "yes"].includes(rawVal.toLowerCase())
          : rawVal;
      } else {
        const key = token.slice(2);
        const next = argv[i + 1];
        if (booleanKeys.has(key)) {
          if (
            next !== undefined &&
            ["true", "false", "1", "0", "yes", "no"].includes(next.toLowerCase())
          ) {
            flags[key] = ["true", "1", "yes"].includes(next.toLowerCase());
            i += 1;
          } else {
            flags[key] = true;
          }
        } else if (next === undefined || next.startsWith("-")) {
          flags[key] = true;
        } else {
          flags[key] = next;
          i += 1;
        }
      }
    } else {
      positionals.push(token);
    }
  }
  return { flags, positionals };
}

function resolveFormat(flags) {
  if (flags.json) return "json";
  if (flags.csv) return "csv";
  const fmt = String(flags.format || "markdown").toLowerCase();
  if (fmt === "md") return "markdown";
  if (!["markdown", "json", "csv"].includes(fmt)) {
    throw new Error(`Unsupported --format "${flags.format}". Expected markdown, json, or csv.`);
  }
  return fmt;
}

function loadRawInput(fileArg, flags) {
  const inputTarget = flags.input || fileArg;
  if (inputTarget) {
    if (inputTarget === "-") {
      const stdinText = fs.readFileSync(0, "utf8");
      return JSON.parse(stdinText);
    }
    const abs = path.resolve(process.cwd(), inputTarget);
    if (!fs.existsSync(abs)) {
      throw new Error(`Input file not found: ${abs}`);
    }
    return JSON.parse(fs.readFileSync(abs, "utf8"));
  }

  if (flags.demo || flags.preset) {
    return getPresetById(flags.preset || "london-europe-expat");
  }

  throw new Error(
    `No input provided. Pass --demo, --preset <id>, or --input <file.json> (run with --help for examples).`
  );
}

function applyOverrides(workspace, flags) {
  if (flags["filing-status"]) {
    workspace.profile.filingStatus = normalizeFilingStatus(flags["filing-status"]);
  }
  if (flags.residency) {
    workspace.profile.residencyStatus = normalizeResidencyStatus(flags.residency);
  }
  if (flags["housing-city"]) {
    workspace.profile.housingCityCode = String(flags["housing-city"]).trim().toUpperCase();
  }
  if (flags["custom-housing-cap"] !== undefined) {
    const cap = Number(flags["custom-housing-cap"]);
    if (!Number.isFinite(cap) || cap <= 0) {
      throw new Error(`Invalid --custom-housing-cap value: "${flags["custom-housing-cap"]}"`);
    }
    workspace.profile.customHousingCapUsd = cap;
  }
  return workspace;
}

function emitOutput(text, outputPath) {
  if (outputPath) {
    const abs = path.resolve(process.cwd(), outputPath);
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    fs.writeFileSync(abs, text, "utf8");
    console.error(`Wrote ${abs}`);
  } else {
    process.stdout.write(text.endsWith("\n") ? text : `${text}\n`);
  }
}

function main() {
  const { flags, positionals } = parseArgs(process.argv.slice(2));

  if (flags.version) {
    console.log(VERSION);
    return;
  }

  if (flags.help || (positionals.length === 0 && Object.keys(flags).length === 0)) {
    printHelp();
    return;
  }

  let command = "analyze";
  let fileArg;
  if (positionals.length > 0 && COMMANDS.has(positionals[0])) {
    command = positionals[0];
    fileArg = positionals[1];
  } else if (positionals.length > 0) {
    fileArg = positionals[0];
  }

  if (command === "sample") {
    const presetId = flags.preset || fileArg || "london-europe-expat";
    const payload =
      presetId === "all"
        ? FOREIGN_TAX_PRESETS
        : getPresetById(presetId);
    emitOutput(JSON.stringify(payload, null, 2), flags.output);
    return;
  }

  const format = resolveFormat(flags);
  const raw = loadRawInput(fileArg, flags);
  const normalized = applyOverrides(normalizeWorkspaceInput(raw), flags);
  const analysis = runFullAnalysis(normalized);

  let rendered;
  if (command === "fbar") {
    if (format === "json") rendered = JSON.stringify({ profile: analysis.profile, fbar: analysis.fbar }, null, 2);
    else if (format === "csv") rendered = formatFbarCsv(analysis.fbar);
    else rendered = formatFbarMarkdown(analysis.profile, analysis.fbar);
  } else if (command === "fatca") {
    if (format === "json") rendered = JSON.stringify({ profile: analysis.profile, form8938: analysis.form8938 }, null, 2);
    else if (format === "csv") rendered = formatForm8938Csv(analysis.form8938);
    else rendered = formatForm8938Markdown(analysis.profile, analysis.form8938);
  } else if (command === "ppt") {
    if (format === "json") rendered = JSON.stringify({ profile: analysis.profile, ppt: analysis.ppt }, null, 2);
    else if (format === "csv") rendered = formatPptCsv(analysis.ppt);
    else rendered = formatPptMarkdown(analysis.profile, analysis.ppt);
  } else if (command === "feie-ftc") {
    if (format === "json") rendered = JSON.stringify({ profile: analysis.profile, ppt: analysis.ppt, feieVsFtc: analysis.feieVsFtc }, null, 2);
    else if (format === "csv") rendered = formatFeieVsFtcCsv(analysis.feieVsFtc);
    else rendered = formatFeieVsFtcMarkdown(analysis.profile, analysis.feieVsFtc);
  } else {
    if (format === "json") rendered = JSON.stringify(analysis, null, 2);
    else if (format === "csv") rendered = formatFullSummaryCsv(analysis);
    else rendered = formatFullReportMarkdown(analysis);
  }

  emitOutput(rendered, flags.output);

  if (flags["fail-on-fbar"] && analysis.fbar.requiresFbarFiling) {
    process.exitCode = 2;
  } else if (flags["fail-on-8938"] && analysis.form8938.requiresForm8938Filing) {
    process.exitCode = 2;
  } else if (flags["fail-on-ppt-miss"] && !analysis.ppt.qualifiesForFeie) {
    process.exitCode = 2;
  }
}

try {
  main();
} catch (err) {
  console.error(`Error: ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
}
