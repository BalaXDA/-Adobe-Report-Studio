// Client-side Excel template generation + parsing for bulk import.
// Uses SheetJS (xlsx), loaded dynamically so it stays out of the SSR bundle.

import type { BugInput, DeviceInput, TestResultInput } from "@/lib/validators";

export type ImportKind = "bugs" | "tests" | "devices";

export type ParseResult<T> = {
  rows: T[];
  warnings: string[];
};

const PLATFORM_HEADER = "Platform (Mac Intel / Mac ARM / Windows)";
const OUTCOME_HINT = "Pass / Fail / NA / Untested";
const YES_NO = "Yes / No";

// Header label -> sample value used for the downloadable template.
const TEMPLATES: Record<ImportKind, { sheetName: string; example: Record<string, string> }> = {
  bugs: {
    sheetName: "Bugs",
    example: {
      "Jira ID": "CCD-1234",
      Title: "App crashes when exporting large PSD on Windows",
      Status: "Open",
      "Priority (P0-P4)": "P2",
      [PLATFORM_HEADER]: "Windows",
      [`EPV (${YES_NO})`]: "No",
      [`New today (${YES_NO})`]: "Yes",
      Owner: "Priya R.",
    },
  },
  tests: {
    sheetName: "Test results",
    example: {
      "Testcase ID": "TC-001",
      Title: "Launch app and verify splash screen",
      "Suite / Label": "Smoke",
      [`Mac Intel (${OUTCOME_HINT})`]: "Pass",
      [`Mac ARM (${OUTCOME_HINT})`]: "Pass",
      [`Windows (${OUTCOME_HINT})`]: "Fail",
    },
  },
  devices: {
    sheetName: "Device configs",
    example: {
      [PLATFORM_HEADER]: "Mac ARM",
      "OS Version": "macOS 15.4",
      Processor: "Apple M3 Pro",
      RAM: "18 GB",
      Notes: "Primary smoke machine",
    },
  },
};

function normalizeKey(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]/g, "");
}

// Build a lookup of normalized-header -> original value for a row.
function rowLookup(row: Record<string, unknown>): Map<string, string> {
  const map = new Map<string, string>();
  for (const [k, v] of Object.entries(row)) {
    map.set(normalizeKey(k), v == null ? "" : String(v).trim());
  }
  return map;
}

// Match the first normalized key that *starts with* one of the given prefixes.
function pick(lookup: Map<string, string>, ...candidates: string[]): string {
  for (const cand of candidates) {
    const n = normalizeKey(cand);
    if (lookup.has(n)) return lookup.get(n) ?? "";
  }
  // Fallback: prefix match (handles headers with parenthetical hints).
  for (const cand of candidates) {
    const n = normalizeKey(cand);
    for (const [key, val] of lookup) {
      if (key.startsWith(n)) return val;
    }
  }
  return "";
}

function parsePlatform(value: string): "MAC_INTEL" | "MAC_ARM" | "WINDOWS" | null {
  const n = normalizeKey(value);
  if (!n) return null;
  if (n.includes("macarm") || n.includes("arm") || n.includes("apple") || n === "macm1" || n.includes("silicon"))
    return "MAC_ARM";
  if (n.includes("macintel") || n.includes("intel")) return "MAC_INTEL";
  if (n.includes("mac")) return "MAC_INTEL";
  if (n.includes("win")) return "WINDOWS";
  return null;
}

function parseOutcome(value: string): "PASS" | "FAIL" | "NA" | "UNTESTED" {
  const n = normalizeKey(value);
  if (!n) return "UNTESTED";
  if (n.startsWith("pass") || n === "p" || n === "ok") return "PASS";
  if (n.startsWith("fail") || n === "f") return "FAIL";
  if (n === "na" || n === "notapplicable" || n === "n/a".replace(/[^a-z0-9]/g, "")) return "NA";
  return "UNTESTED";
}

function parsePriority(value: string): "P0" | "P1" | "P2" | "P3" | "P4" {
  const n = normalizeKey(value).replace(/^p/, "");
  switch (n) {
    case "0":
      return "P0";
    case "1":
      return "P1";
    case "2":
      return "P2";
    case "4":
      return "P4";
    default:
      return "P3";
  }
}

function parseBool(value: string): boolean {
  const n = normalizeKey(value);
  return n === "yes" || n === "y" || n === "true" || n === "1" || n === "x";
}

export async function downloadTemplate(kind: ImportKind): Promise<void> {
  const XLSX = await import("xlsx");
  const { sheetName, example } = TEMPLATES[kind];
  const headers = Object.keys(example);
  // Header row + one example row so the user sees the expected format.
  const ws = XLSX.utils.json_to_sheet([example], { header: headers });
  ws["!cols"] = headers.map((h) => ({ wch: Math.max(14, h.length + 2) }));
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, sheetName);
  XLSX.writeFile(wb, `${kind}-import-template.xlsx`);
}

async function readRows(file: File): Promise<Record<string, unknown>[]> {
  const XLSX = await import("xlsx");
  const buf = await file.arrayBuffer();
  const wb = XLSX.read(buf, { type: "array" });
  const first = wb.SheetNames[0];
  if (!first) return [];
  const ws = wb.Sheets[first];
  return XLSX.utils.sheet_to_json<Record<string, unknown>>(ws, { defval: "" });
}

function isBlank(lookup: Map<string, string>): boolean {
  for (const v of lookup.values()) {
    if (v && v.trim()) return false;
  }
  return true;
}

export async function parseBugs(file: File): Promise<ParseResult<BugInput>> {
  const raw = await readRows(file);
  const rows: BugInput[] = [];
  const warnings: string[] = [];
  raw.forEach((r, i) => {
    const lk = rowLookup(r);
    if (isBlank(lk)) return;
    const line = i + 2; // +1 header, +1 for 1-based
    const jiraId = pick(lk, "Jira ID", "jiraid", "bug id", "id");
    const title = pick(lk, "Title", "summary");
    if (!jiraId) warnings.push(`Row ${line}: missing Jira ID`);
    if (!title) warnings.push(`Row ${line}: missing Title`);
    rows.push({
      jiraId,
      title,
      status: pick(lk, "Status") || "Open",
      priority: parsePriority(pick(lk, "Priority", "Priority (P0-P4)", "priority p0 p4")),
      platform: parsePlatform(pick(lk, "Platform", PLATFORM_HEADER)),
      epvFlag: parseBool(pick(lk, "EPV", "epv yes no")),
      isNewToday: parseBool(pick(lk, "New today", "New", "isnewtoday", "new today yes no")),
      owner: pick(lk, "Owner") || "",
    });
  });
  return { rows, warnings };
}

export async function parseTests(file: File): Promise<ParseResult<TestResultInput>> {
  const raw = await readRows(file);
  const rows: TestResultInput[] = [];
  const warnings: string[] = [];
  raw.forEach((r, i) => {
    const lk = rowLookup(r);
    if (isBlank(lk)) return;
    const line = i + 2;
    const testcaseId = pick(lk, "Testcase ID", "test case id", "tc id", "id");
    const testcaseTitle = pick(lk, "Title", "Testcase Title", "test case title");
    const testsuiteLabel = pick(lk, "Suite / Label", "Suite", "Label", "Test suite");
    if (!testcaseId) warnings.push(`Row ${line}: missing Testcase ID`);
    if (!testcaseTitle) warnings.push(`Row ${line}: missing Title`);
    if (!testsuiteLabel) warnings.push(`Row ${line}: missing Suite / Label`);
    rows.push({
      testcaseId,
      testcaseTitle,
      testsuiteLabel,
      macIntelResult: parseOutcome(pick(lk, "Mac Intel", "macintel")),
      macArmResult: parseOutcome(pick(lk, "Mac ARM", "macarm")),
      windowsResult: parseOutcome(pick(lk, "Windows", "win")),
    });
  });
  return { rows, warnings };
}

export async function parseDevices(file: File): Promise<ParseResult<DeviceInput>> {
  const raw = await readRows(file);
  const rows: DeviceInput[] = [];
  const warnings: string[] = [];
  raw.forEach((r, i) => {
    const lk = rowLookup(r);
    if (isBlank(lk)) return;
    const line = i + 2;
    const platform = parsePlatform(pick(lk, "Platform", PLATFORM_HEADER));
    if (!platform) warnings.push(`Row ${line}: unrecognized platform, defaulted to Mac Intel`);
    rows.push({
      platform: platform ?? "MAC_INTEL",
      osVersion: pick(lk, "OS Version", "os", "osversion"),
      processor: pick(lk, "Processor", "cpu", "chip"),
      ram: pick(lk, "RAM", "memory"),
      notes: pick(lk, "Notes", "comment") || "",
    });
  });
  return { rows, warnings };
}

export async function parseFile(kind: ImportKind, file: File): Promise<ParseResult<BugInput | TestResultInput | DeviceInput>> {
  if (kind === "bugs") return parseBugs(file);
  if (kind === "tests") return parseTests(file);
  return parseDevices(file);
}
