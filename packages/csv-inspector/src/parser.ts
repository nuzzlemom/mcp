import { readFileSync } from "node:fs";
import { basename } from "node:path";
import { inflateRawSync } from "node:zlib";

export type DetectedSource = "nara" | "huckleberry" | "nighp" | "nuzzle" | "unknown";

export interface FileInspection {
  fileName: string;
  detectedSource: DetectedSource;
  headers: string[];
  rowCount: number;
  dateRange: { earliest: string | null; latest: string | null };
  categories: Record<string, number>;
  notes: string[];
}

export interface ArchiveInspection {
  inputPath: string;
  isZip: boolean;
  files: FileInspection[];
  totalRows: number;
  readyForNuzzleImport: boolean;
}

/** Parse RFC-4180 CSV text into rows of trimmed fields, stripping UTF-8 BOM. */
export function parseCsv(text: string): string[][] {
  const clean = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i]!;
    if (inQuotes) {
      if (ch === '"') {
        if (clean[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
      continue;
    }
    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(field.trim());
      field = "";
    } else if (ch === "\n") {
      row.push(field.trim());
      if (row.some((cell) => cell !== "")) rows.push(row);
      row = [];
      field = "";
    } else if (ch !== "\r") {
      field += ch;
    }
  }
  row.push(field.trim());
  if (row.some((cell) => cell !== "")) rows.push(row);
  return rows;
}

/** Extract uncompressed or deflate-compressed CSV entries from a ZIP buffer without external deps. */
export function extractZipCsvEntries(buffer: Uint8Array): { name: string; content: string }[] {
  const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  const decoder = new TextDecoder("utf-8");
  const entries: { name: string; content: string }[] = [];

  // Find End of Central Directory (0x06054b50)
  let eocdOffset = -1;
  for (let i = buffer.length - 22; i >= Math.max(0, buffer.length - 65557); i--) {
    if (view.getUint32(i, true) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset === -1) throw new Error("Invalid ZIP archive: EOCD signature missing");

  const cdCount = view.getUint16(eocdOffset + 10, true);
  let cdOffset = view.getUint32(eocdOffset + 16, true);

  for (let n = 0; n < cdCount; n++) {
    if (view.getUint32(cdOffset, true) !== 0x02014b50) {
      throw new Error("Invalid ZIP central directory header");
    }
    const method = view.getUint16(cdOffset + 10, true);
    const compressedSize = view.getUint32(cdOffset + 20, true);
    const nameLen = view.getUint16(cdOffset + 28, true);
    const extraLen = view.getUint16(cdOffset + 30, true);
    const commentLen = view.getUint16(cdOffset + 32, true);
    const localOffset = view.getUint32(cdOffset + 42, true);
    const name = decoder.decode(buffer.subarray(cdOffset + 46, cdOffset + 46 + nameLen));
    cdOffset += 46 + nameLen + extraLen + commentLen;

    if (!name.toLowerCase().endsWith(".csv") || name.startsWith("__MACOSX/")) continue;
    if (view.getUint32(localOffset, true) !== 0x04034b50) continue;

    const lNameLen = view.getUint16(localOffset + 26, true);
    const lExtraLen = view.getUint16(localOffset + 28, true);
    const dataStart = localOffset + 30 + lNameLen + lExtraLen;
    const rawSlice = buffer.subarray(dataStart, dataStart + compressedSize);

    let data: Uint8Array;
    if (method === 0) {
      data = rawSlice;
    } else if (method === 8) {
      data = new Uint8Array(inflateRawSync(rawSlice));
    } else {
      throw new Error(`Unsupported ZIP compression method ${method} on ${name}`);
    }
    entries.push({ name, content: decoder.decode(data) });
  }
  return entries;
}

export function detectSource(fileName: string, headers: string[]): DetectedSource {
  const lowerHeaders = headers.map((h) => h.toLowerCase());
  const joined = lowerHeaders.join("|");
  const lowerName = fileName.toLowerCase();

  if (joined.includes("start condition") || (lowerHeaders.includes("type") && lowerHeaders.includes("start") && lowerHeaders.includes("duration"))) {
    return "huckleberry";
  }
  if (joined.includes("baby name") || (lowerHeaders.includes("type") && joined.includes("start date"))) {
    return "nara";
  }
  if (/nursing|bottle|formula|pumping|diaper|sleep|growth/.test(lowerName) && lowerHeaders.some((h) => h.includes("time"))) {
    return "nighp";
  }
  if (lowerHeaders.includes("category") && lowerHeaders.includes("recorded_at")) {
    return "nuzzle";
  }
  return "unknown";
}

function tryIsoDate(value: string): string | null {
  if (!value || !/\d{4}[-/]\d{1,2}[-/]\d{1,2}/.test(value)) return null;
  const parsed = Date.parse(value);
  return Number.isNaN(parsed) ? null : new Date(parsed).toISOString();
}

export function inspectCsvContent(fileName: string, content: string): FileInspection {
  const rows = parseCsv(content);
  if (rows.length === 0) {
    return {
      fileName,
      detectedSource: "unknown",
      headers: [],
      rowCount: 0,
      dateRange: { earliest: null, latest: null },
      categories: {},
      notes: ["File is empty."],
    };
  }

  const headers = rows[0]!;
  const dataRows = rows.slice(1);
  const detectedSource = detectSource(fileName, headers);
  const categories: Record<string, number> = {};

  const typeCol = headers.findIndex((h) => /^(type|category|event|activity)$/i.test(h));
  const dateCols = headers
    .map((h, i) => (/date|time|start|recorded/i.test(h) ? i : -1))
    .filter((i) => i >= 0);

  let earliest: string | null = null;
  let latest: string | null = null;

  for (const row of dataRows) {
    const typeVal = typeCol >= 0 ? row[typeCol] || "Unspecified" : basename(fileName, ".csv");
    categories[typeVal] = (categories[typeVal] ?? 0) + 1;

    for (const col of dateCols) {
      const iso = tryIsoDate(row[col] ?? "");
      if (!iso) continue;
      if (!earliest || iso < earliest) earliest = iso;
      if (!latest || iso > latest) latest = iso;
    }
  }

  const notes: string[] = [];
  if (detectedSource === "nighp") {
    notes.push("Keep this CSV inside the original ZIP archive when importing into Nuzzle.");
  }
  if (detectedSource === "nara" || detectedSource === "huckleberry") {
    notes.push("Supported directly via Nuzzle: Settings -> Import from another app -> Choose file.");
  }
  if (dataRows.length > 4000) {
    notes.push("Exceeds 4,000 rows: Nuzzle imports up to 4,000 database rows per pass, newest first; run another pass with the same file if older records remain.");
  }

  return {
    fileName,
    detectedSource,
    headers,
    rowCount: dataRows.length,
    dateRange: { earliest, latest },
    categories,
    notes,
  };
}

export function inspectFile(filePath: string): ArchiveInspection {
  const raw = readFileSync(filePath);
  const isZip = filePath.toLowerCase().endsWith(".zip") || (raw[0] === 0x50 && raw[1] === 0x4b);

  if (isZip) {
    const entries = extractZipCsvEntries(new Uint8Array(raw));
    const files = entries.map((entry) => inspectCsvContent(entry.name, entry.content));
    const totalRows = files.reduce((sum, f) => sum + f.rowCount, 0);
    return {
      inputPath: filePath,
      isZip: true,
      files,
      totalRows,
      readyForNuzzleImport: files.length > 0 && totalRows > 0,
    };
  }

  const inspected = inspectCsvContent(basename(filePath), raw.toString("utf8"));
  return {
    inputPath: filePath,
    isZip: false,
    files: [inspected],
    totalRows: inspected.rowCount,
    readyForNuzzleImport: inspected.rowCount > 0,
  };
}
