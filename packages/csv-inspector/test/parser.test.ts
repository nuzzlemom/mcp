import { describe, expect, it } from "bun:test";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { deflateRawSync } from "node:zlib";
import { detectSource, extractZipCsvEntries, inspectCsvContent, inspectFile, parseCsv } from "../src/parser";

function crc32(buf: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc ^= buf[i]!;
    for (let j = 0; j < 8; j++) {
      crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function makeZip(entries: { name: string; text: string }[]): Uint8Array {
  const encoder = new TextEncoder();
  const localParts: Uint8Array[] = [];
  const cdParts: Uint8Array[] = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBytes = encoder.encode(entry.name);
    const raw = encoder.encode(entry.text);
    const compressed = new Uint8Array(deflateRawSync(raw));
    const crc = crc32(raw);

    const local = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(local.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(8, 8, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, compressed.length, true);
    lv.setUint32(22, raw.length, true);
    lv.setUint16(26, nameBytes.length, true);
    local.set(nameBytes, 30);

    localParts.push(local, compressed);

    const cd = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(cd.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(10, 8, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, compressed.length, true);
    cv.setUint32(24, raw.length, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint32(42, offset, true);
    cd.set(nameBytes, 46);
    cdParts.push(cd);

    offset += local.length + compressed.length;
  }

  const cdSize = cdParts.reduce((s, b) => s + b.length, 0);
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(8, entries.length, true);
  ev.setUint16(10, entries.length, true);
  ev.setUint32(12, cdSize, true);
  ev.setUint32(16, offset, true);

  const total = offset + cdSize + 22;
  const out = new Uint8Array(total);
  let pos = 0;
  for (const part of [...localParts, ...cdParts, eocd]) {
    out.set(part, pos);
    pos += part.length;
  }
  return out;
}

describe("nuzzle csv-inspector", () => {
  it("parses quoted CSV fields with BOM", () => {
    const csv = '\uFEFFType,Start,"Notes"\r\nFeed,2026-12-01T08:00:00Z,"Left, then ""burped"""\r\n';
    const rows = parseCsv(csv);
    expect(rows).toHaveLength(2);
    expect(rows[1]?.[2]).toBe('Left, then "burped"');
  });

  it("detects Nara Baby and Huckleberry CSVs", () => {
    const nara = "Baby Name,Type,Start Date/Time,End Date/Time,Note\nAda,Bottle Feed,2026-12-01 02:00,2026-12-01 02:15,90 ml\n";
    const naraReport = inspectCsvContent("nara-export.csv", nara);
    expect(naraReport.detectedSource).toBe("nara");
    expect(naraReport.rowCount).toBe(1);
    expect(naraReport.categories["Bottle Feed"]).toBe(1);

    const huck = "Type,Start,End,Duration,Start Condition,End Condition,Notes\nSleep,2026-12-01 13:00,2026-12-01 14:10,70m,,,\n";
    expect(detectSource("huckleberry.csv", parseCsv(huck)[0]!)).toBe("huckleberry");
  });

  it("inspects a Baby Tracker Nighp ZIP archive with multiple CSVs", () => {
    const zip = makeZip([
      { name: "Nursing.csv", text: "Time,Duration(min),Note\n2026-12-01 03:10,12,Left\n" },
      { name: "Diaper.csv", text: "Time,Status,Note\n2026-12-01 04:00,Wet,\n2026-12-01 06:30,Dirty,\n" },
    ]);
    const dir = mkdtempSync(join(tmpdir(), "nuzzle-inspect-"));
    try {
      const zipPath = join(dir, "nighp-export.zip");
      writeFileSync(zipPath, zip);
      const report = inspectFile(zipPath);
      expect(report.isZip).toBe(true);
      expect(report.files).toHaveLength(2);
      expect(report.totalRows).toBe(3);
      expect(report.readyForNuzzleImport).toBe(true);
      expect(report.files[0]?.detectedSource).toBe("nighp");
      expect(extractZipCsvEntries(zip)).toHaveLength(2);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
