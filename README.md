# Nuzzle Baby Tracker MCP (`nuzzle-mcp`)

[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-zekby-nuzzle-mcp-14513332/badge.svg)](https://www.tensorblock.co/mcp/servers/github-zekby-nuzzle-mcp-14513332)

Official remote Model Context Protocol (MCP) server documentation, manifest, and local baby-tracker export inspector for **Nuzzle** by **Zekby LLC** (iPhone, Android, and Apple Watch).

- MCP documentation: https://nuzzle.mom/en/mcp
- Website: https://nuzzle.mom
- Apple App Store (ID `6788628231`): https://apps.apple.com/app/id6788628231
- Google Play (`com.zekby.nuzzle`): https://play.google.com/store/apps/details?id=com.zekby.nuzzle
- Wikidata entity: https://www.wikidata.org/wiki/Q142071383
- Remote MCP endpoint: `https://mcp.nuzzle.mom/mcp` (Streamable HTTP with OAuth 2.1)

> Note: Nuzzle is live in ChatGPT (https://chatgpt.com/plugins/plugin_asdk_app_6b034b8239f481918cc7f3ea8276b44d) and in the public Claude connector directory (https://claude.ai/directory/nuzzle). The Gemini listing is awaiting publication. This repository documents the live OAuth-protected MCP endpoint specification and provides a local-only open-source CSV/ZIP inspection CLI for parents migrating exports from other baby trackers.

## Guides and Cookbook

- [`examples/clients-quickstart.md`](./examples/clients-quickstart.md): Verified configs for Claude Desktop, Claude Mobile, Claude Code, ChatGPT, Gemini CLI, Cursor, VS Code, Windsurf, and Codex
- [`examples/parent-workflows.md`](./examples/parent-workflows.md): Copy-paste prompts for night-shift handoffs, twins feeding and sleep summaries, pediatrician prep notes, weekly routine trends, and safe logging confirmations
- [`examples/privacy-and-scopes.md`](./examples/privacy-and-scopes.md): Shared vs. excluded data matrix, standard MCP vs. ChatGPT differences, and revoking access
- [`CONTRIBUTING.md`](./CONTRIBUTING.md): Issue reporting, security disclosure (`support@nuzzle.mom`), and `@zekby/nuzzle-csv-inspector` development

## Remote MCP Endpoint & Authentication

| Property | Value |
| --- | --- |
| Remote MCP Endpoint | `https://mcp.nuzzle.mom/mcp` |
| Transport | Streamable HTTP |
| Protected Resource Metadata (RFC 9728) | `https://mcp.nuzzle.mom/.well-known/oauth-protected-resource/mcp` |
| Authorization Server Metadata (RFC 8414) | `https://api.nuzzle.mom/.well-known/oauth-authorization-server/api/auth` |
| Dynamic Client Registration (RFC 7591) | `https://api.nuzzle.mom/api/auth/oauth2/register` (Client ID Metadata Documents also supported) |
| Cloud Sync Requirement | Only children with Cloud Sync enabled in Nuzzle are accessible; local-only babies stay exclusively on-device |

Example client manifest ([`mcp.json`](./mcp.json)):

```json
{
  "mcpServers": {
    "nuzzle": {
      "type": "streamable-http",
      "url": "https://mcp.nuzzle.mom/mcp",
      "extensions": {
        "com.openai": {
          "auth": {
            "type": "oauth",
            "client": { "mode": "dcr" }
          }
        }
      }
    }
  }
}
```

## Connect Nuzzle to Your AI Client

Remote MCP Endpoint: `https://mcp.nuzzle.mom/mcp` (Streamable HTTP, OAuth 2.1 with PKCE and Dynamic Client Registration).

Only children with **Cloud Sync** enabled in Nuzzle are available via MCP. During OAuth sign-in you choose read-only or read-and-log permissions, allowed routine categories, and profile privacy settings (`list_babies` never shares exact birth dates). You can revoke access anytime at:

https://mcp.nuzzle.mom/connect/account

### Claude Desktop and claude.ai

Claude Desktop and claude.ai connect natively to remote OAuth 2.1 MCP servers without `mcp-remote` or manual config files:

1. Open **Customize -> Connectors** (or **Settings -> Connectors**).
2. Click **+ Add** and choose **Add custom connector**.
3. Name it `Nuzzle` and paste the remote server URL:
   `https://mcp.nuzzle.mom/mcp`
4. Click **Add**, then **Connect**, and sign in with your Nuzzle account to choose which Cloud Synced child profiles and categories to share.

For **Claude Code** CLI users:

```bash
claude mcp add --transport http nuzzle https://mcp.nuzzle.mom/mcp
```

### Claude Mobile (iOS and Android)

Claude mobile apps automatically sync custom connectors added to your Claude account (local stdio servers are not supported on mobile):

1. Add Nuzzle once as a custom connector on `claude.ai` or Claude Desktop using the steps above (`https://mcp.nuzzle.mom/mcp`) and finish OAuth sign-in.
2. Open the Claude iOS or Android app signed into the same account, enable **Nuzzle** in your chat tools, and ask about feeds, sleep, diapers, or log a new entry on the go.

### ChatGPT (Web, Desktop, and Mobile)

1. Open ChatGPT on the web at https://chatgpt.com/plugins (or **Settings -> Apps & Connectors** with Developer Mode enabled if your workspace uses that layout).
2. Click **+** and choose **Add custom MCP server**.
3. Enter `Nuzzle` as the name, set the remote URL to `https://mcp.nuzzle.mom/mcp`, select **Streamable HTTP** with **OAuth** authentication, and click **Create** to install it as a plugin.
4. Complete the Nuzzle OAuth sign-in prompt to grant scoped access. Once installed on your account, it is available in your chats.

For **Codex** CLI users (`~/.codex/config.toml`):

```toml
[mcp_servers.nuzzle]
url = "https://mcp.nuzzle.mom/mcp"
```

### Cursor (Grok Build)

Add Nuzzle to `.cursor/mcp.json` (project) or `~/.cursor/mcp.json` (global). Grok Build (formerly Cursor) continues reading `.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "nuzzle": {
      "url": "https://mcp.nuzzle.mom/mcp"
    }
  }
}
```

Restart or refresh MCP servers in settings, then approve the browser OAuth 2.1 sign-in prompt on first connection.

### VS Code (GitHub Copilot)

Add Nuzzle to `.vscode/mcp.json` (workspace) or your VS Code user `mcp.json`. Note that VS Code uses the top-level key `servers` (not `mcpServers`) and `"type": "http"`:

```json
{
  "servers": {
    "nuzzle": {
      "type": "http",
      "url": "https://mcp.nuzzle.mom/mcp"
    }
  }
}
```

Click **Start** above the server entry in `mcp.json` and complete the OAuth 2.1 browser flow when prompted.

### Windsurf (Devin Desktop)

Open the Cascade panel, click the `...` menu, and select **Open MCP config file** (typically `~/.codeium/windsurf/mcp_config.json` or `~/.config/devin/mcp_config.json`). Note that Windsurf uses `serverUrl` for remote Streamable HTTP endpoints:

```json
{
  "mcpServers": {
    "nuzzle": {
      "serverUrl": "https://mcp.nuzzle.mom/mcp"
    }
  }
}
```

Save the file, refresh MCP servers in Cascade, and finish the Nuzzle OAuth 2.1 sign-in flow.

### Gemini CLI

Install the Nuzzle extension directly from this repository (`gemini-extension.json` configures the remote Streamable HTTP endpoint at `https://mcp.nuzzle.mom/mcp` with automatic OAuth 2.1 discovery):

```bash
gemini extensions install https://github.com/nuzzlemom/mcp
```

Or add the remote server directly without installing the extension:

```bash
gemini mcp add --transport http nuzzle https://mcp.nuzzle.mom/mcp
```

Start Gemini CLI, complete the Nuzzle OAuth 2.1 browser sign-in prompt (or run `/mcp auth nuzzle`), and run `/mcp` to verify the 15 tools are connected. Full setup guide:

https://nuzzle.mom/en/mcp

For a side-by-side client matrix, verification prompts, and troubleshooting, see [`examples/clients-quickstart.md`](./examples/clients-quickstart.md). Once connected, try copy-paste workflows in [`examples/parent-workflows.md`](./examples/parent-workflows.md).

## Directories and Live Inspection

[![Nuzzle Baby Tracker MCP connector](https://glama.ai/mcp/connectors/io.github.nuzzlemom/mcp/badges/score.svg)](https://glama.ai/mcp/connectors/io.github.nuzzlemom/mcp)
[![Listed on mcpservers.org](https://mcpservers.org/badge.svg)](https://mcpservers.org/servers/zekby/nuzzle-mcp)

You can inspect Nuzzle's live connector listing and tool schemas on Glama and mcpservers.org:

https://glama.ai/mcp/connectors/io.github.nuzzlemom/mcp

https://mcpservers.org/servers/zekby/nuzzle-mcp

## Privacy-by-Design Architecture

1. **No exact birth dates via `list_babies`**: `list_babies` never shares exact birth dates. On standard MCP clients, separate switches control your child's name, calculated age (in days or months), and sex; with name off, children appear as Baby 1 and Baby 2. On ChatGPT, age and sex are omitted entirely and each child gets a parent-chosen animal alias (for example `🐻 Bear`).
2. **Excluded sensitive categories**: Dedicated temperature/fever readings, medicine logs, allergic reaction entries, pregnancy trackers (kicks, contractions, blood glucose), doctor summary PDFs, Emergency Info cards, and photos never leave Nuzzle to external MCP clients.
3. **Per-category & read/write controls**: Parents choose whether an assistant is read-only or read-and-log, choose which routine categories (feeding, pumping, sleep, diapers, potty, growth, teeth, solids, activities, milestones, reminders, family) are exposed, and can revoke any grant anytime inside Nuzzle or at `https://mcp.nuzzle.mom/connect/account`.
4. **Routine notes notice**: Free-text notes attached to permitted routine logs travel with those logs, so keep private medical details out of routine notes.

See [`examples/privacy-and-scopes.md`](./examples/privacy-and-scopes.md) for the full shared vs. excluded category matrix, standard MCP vs. ChatGPT comparison, and revocation details.

## Available MCP Tools (15 Tools per Connection)

Each connection exposes **15 tools** (**8 read + 7 write**): standard MCP clients receive `update_baby` as the 7th write tool, while ChatGPT receives `update_units` instead.

| Tool | Kind | Purpose |
| --- | --- | --- |
| `list_babies` | Read | List Cloud Synced children, time zone, units, allowed records, write access, and any running sleep timer (never returns exact birth dates) |
| `list_records` | Read | Retrieve filtered feeding, pumping, sleep, diaper, potty, growth, teeth, solids, or activity entries |
| `get_day_summary` | Read | Compute exact app-matched daily totals and counts |
| `list_milestones` | Read | Read CDC/AAP milestone checklists near the child's age |
| `get_sleep_forecast` | Read | Read next-nap and bedtime windows based on the last 7 days (Premium) |
| `get_insights` | Read | Read calendar week or month summaries for feeds, sleep, and diapers (Premium) |
| `list_reminders` | Read | View active weekly care reminders |
| `list_family` | Read | View family members and caregiver roles (up to 5 members including the owner) |
| `log_records` | Write | Record 1 to 8 feeding, diaper, sleep, growth, activity, milestone, or solid entries |
| `update_record` | Write | Edit an existing entry by ID |
| `delete_record` | Write | Remove an entry by ID |
| `timer` | Write | Start, pause, resume, or stop a running sleep timer |
| `update_reminder` | Write | Create, update, pause, or delete a reminder |
| `update_family` | Write | Manage caregiver invites and permissions |
| `update_baby` | Write (standard MCP only) | Update shared baby name, birth date, or sex (owner only), or display units |
| `update_units` | Write (ChatGPT only) | Switch display units for all babies (mL or oz, kg or lb, cm or in) |

## Nuzzle Free vs. Optional Premium Summary

- **Always free (no ads, offline-first, no account required to start):** Core daily tracking across 16+ trackers (nursing, bottles, pumping, diapers, potty, sleep timers, WHO growth, 159 milestones, 20 teeth, tummy time, temperature/fever, medicine dose-gap countdowns, Emergency Info card, pregnancy kick/contraction/glucose logs), full history, reminders, **7/14/30-day pediatrician PDF export**, **CSV export**, **Nara/Huckleberry/Nighp file import**, **separate twin profiles**, and **free sharing for up to 5 family members including the owner** on iPhone and Android.
- **Optional Nuzzle Premium ($9.99/month or $49.99/year US, covers the whole family):** Personal Sleep Plan and 7-day Sleep Forecasts, Solids & 9 Common Allergens (recipes, taste wall, 2-hour observation timer), weekly/monthly Insights charts, expanded in-app AI Chat, custom per-person caregiver controls (read-only / selected children / specific trackers), Apple Watch, widgets, Siri, and Dynamic Island Live Activities.

## Local Open-Source Tool: `@zekby/nuzzle-csv-inspector`

[`packages/csv-inspector`](./packages/csv-inspector) is a zero-dependency MIT TypeScript/Bun CLI that runs 100% locally on your machine to inspect exported files from **Nara Baby** (CSV), **Huckleberry** (CSV), and **Baby Tracker by Nighp** (ZIP) before importing them into Nuzzle (`Settings -> Import from another app`).

```bash
bun test packages/csv-inspector/test/parser.test.ts
bun run packages/csv-inspector/src/cli.ts /path/to/export.csv
bun run packages/csv-inspector/src/cli.ts --json /path/to/nighp-export.zip
```

## Official Documentation Pages

- MCP server reference: https://nuzzle.mom/en/mcp
- Features & walkthroughs: https://nuzzle.mom/en/app
- Pricing (Free vs. Premium): https://nuzzle.mom/en/pricing
- Shared family care guide: https://nuzzle.mom/en/baby-tracker-for-caregivers
- Doctor PDF samples: https://nuzzle.mom/en/doctor-report
- Import guide: https://nuzzle.mom/en/guides/import-baby-tracker-data
- Export guide & CSV template: https://nuzzle.mom/en/guides/export-baby-tracker-data
- Claude integration overview: https://nuzzle.mom/en/claude
- ChatGPT integration overview: https://nuzzle.mom/en/chatgpt
- Gemini integration overview: https://nuzzle.mom/en/gemini
- Full machine-readable reference: https://nuzzle.mom/llms-full.txt

## Contributing

See [`CONTRIBUTING.md`](./CONTRIBUTING.md) for issue reporting guidelines, private security disclosure (`support@nuzzle.mom`), and local development instructions for `@zekby/nuzzle-csv-inspector`.

## License

MIT. See [`LICENSE`](./LICENSE).
