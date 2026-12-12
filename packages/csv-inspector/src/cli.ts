#!/usr/bin/env bun
import { inspectFile } from "./parser";

const args = process.argv.slice(2);
const asJson = args.includes("--json");
const target = args.find((a) => !a.startsWith("-"));

if (!target || args.includes("--help") || args.includes("-h")) {
  console.log("Usage: nuzzle-inspect [--json] <path-to-export.csv | export.zip>");
  process.exit(target ? 0 : 1);
}

const report = inspectFile(target);
if (asJson) {
  console.log(JSON.stringify(report, null, 2));
} else {
  console.log(`Input: ${report.inputPath} (${report.isZip ? "ZIP archive" : "CSV file"})`);
  console.log(`Total rows: ${report.totalRows}`);
  console.log(`Ready for Nuzzle import: ${report.readyForNuzzleImport ? "yes" : "no"}`);
  for (const file of report.files) {
    console.log(`\n- ${file.fileName} [source: ${file.detectedSource}, rows: ${file.rowCount}]`);
    console.log(`  Range: ${file.dateRange.earliest ?? "n/a"} .. ${file.dateRange.latest ?? "n/a"}`);
    console.log(`  Categories: ${JSON.stringify(file.categories)}`);
    for (const note of file.notes) console.log(`  Note: ${note}`);
  }
}
