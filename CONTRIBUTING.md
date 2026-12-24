# Contributing to Nuzzle MCP (`nuzzle-mcp`)

Thank you for helping improve Nuzzle's public MCP documentation, client manifests, and local baby-tracker export inspector.

## Repository Scope

This repository contains two public MIT-licensed components:

1. **MCP documentation, manifests, and examples:** `README.md`, `server.json`, `mcp.json`, `gemini-extension.json`, `glama.json`, and `examples/`.
2. **Local export inspector CLI (`@zekby/nuzzle-csv-inspector`):** `packages/csv-inspector`, a zero-dependency TypeScript/Bun CLI that inspects Nara Baby CSV, Huckleberry CSV, Baby Tracker (Nighp) ZIP, and Nuzzle CSV exports locally on your machine before importing into Nuzzle.

The hosted remote MCP backend (`https://mcp.nuzzle.mom/mcp`) and the Nuzzle mobile apps are maintained privately by Zekby LLC. Public issues, client setup fixes, documentation improvements, and CSV inspector enhancements live here.

---

## Reporting Issues

Open bugs, client setup corrections, and feature requests on GitHub Issues:

https://github.com/nuzzlemom/mcp/issues

### For MCP Client or Documentation Issues

Please include:
- Client name and version (for example Claude Desktop, ChatGPT, Gemini CLI, Cursor, VS Code, Windsurf, or Codex).
- Exact error message or HTTP status code.
- Whether **Cloud Sync** is enabled on the baby profile and whether **Read only** or **Read and change** was selected.
- **Never** paste OAuth access tokens, refresh tokens, authorization codes, session cookies, or personal family records into a public issue.

### For CSV or ZIP Inspector Issues

Please include:
- Source baby-tracker app and export format (Nara Baby CSV, Huckleberry CSV, Baby Tracker by Nighp ZIP, or Nuzzle CSV).
- An anonymized header row and 1 to 2 synthetic sample rows reproducing the issue.
- **Never** upload real baby exports, child names, birth dates, or personal notes to GitHub Issues.

---

## Security and Privacy Disclosure

Do **not** open a public GitHub issue for security or privacy vulnerabilities, including issues affecting OAuth 2.1 flows, token revocation, permission scopes, or data isolation on `https://mcp.nuzzle.mom/mcp`.

Send security reports privately by email to:

`support@nuzzle.mom`

Please include `[Security]` in the subject line along with:
- A clear description of the vulnerability and potential impact.
- Minimal reproduction steps, affected endpoint or file path, and client details.
- Any suggested fix if you have one.

We will acknowledge receipt and work with you on remediation before public disclosure.

---

## Developing `@zekby/nuzzle-csv-inspector`

The local export inspector lives in [`packages/csv-inspector`](./packages/csv-inspector) and runs on [Bun](https://bun.sh).

### Design Rules

- **Zero runtime dependencies:** Use only built-in runtime APIs (`node:fs`, `node:path`, `node:zlib`).
- **100% local-only:** Never add network calls, telemetry, or external uploads.
- **Preserve core parsing behavior:** Keep RFC-4180 quoted CSV parsing, UTF-8 BOM stripping, uncompressed/deflate ZIP extraction, source detection (`nara`, `huckleberry`, `nighp`, `nuzzle`, `unknown`), and the 4,000-row Nuzzle import pass notice.

### Local Commands

Run the unit test suite:

```bash
bun test packages/csv-inspector/test/parser.test.ts
```

Run the CLI against a local CSV or ZIP file:

```bash
bun run packages/csv-inspector/src/cli.ts /path/to/export.csv
bun run packages/csv-inspector/src/cli.ts --json /path/to/nighp-export.zip
```

Add tests in [`packages/csv-inspector/test/parser.test.ts`](./packages/csv-inspector/test/parser.test.ts) using synthetic fixtures for any new parser rule, header detection change, or ZIP edge case.

---

## Validating Manifests and Docs Before a Pull Request

Before opening a pull request, run these checks locally from the repository root:

1. Run CSV inspector tests:

```bash
bun test packages/csv-inspector/test/parser.test.ts
```

2. Validate the Gemini CLI extension manifest (must pass with 0 errors and 0 warnings):

```bash
bunx @google/gemini-cli extensions validate .
```

3. Verify documentation accuracy against the live specification:
   - Endpoint: `https://mcp.nuzzle.mom/mcp` (Streamable HTTP, OAuth 2.1 + PKCE).
   - Tool count: the same 15 core tools on every client (8 read + 7 write), plus `render_growth_chart` when MCP Apps UI is enabled (16 tools listed).
   - Privacy invariants: every client uses animal labels and never gets saved profile names, exact birth dates, or sex; the optional `age` setting is off by default; all 7 excluded health/private categories (temperatures, medicines, allergic reactions, pregnancy records, doctor summary, emergency card, photos) stay inside Nuzzle.
   - Style: clear, natural English, zero em dashes, and cleanly formatted standalone URLs.

---

## License

By contributing to this repository, you agree that your contributions will be licensed under the MIT License in [`LICENSE`](./LICENSE).
