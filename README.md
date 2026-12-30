# Nuzzle Baby Tracker MCP (`nuzzle-mcp`)

[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-zekby-nuzzle-mcp-14513332/badge.svg)](https://www.tensorblock.co/mcp/servers/github-zekby-nuzzle-mcp-14513332)

Official remote Model Context Protocol (MCP) server documentation, manifest, and local baby-tracker export inspector for **Nuzzle** by **Zekby LLC** (iPhone, Android, and Apple Watch).

- MCP documentation: https://nuzzle.mom/en/mcp
- Website: https://nuzzle.mom
- Apple App Store (ID `6788628231`): https://apps.apple.com/app/id6788628231
- Google Play (`com.zekby.nuzzle`): https://play.google.com/store/apps/details?id=com.zekby.nuzzle
- Wikidata entity: https://www.wikidata.org/wiki/Q142071383
- Remote MCP endpoint: `https://mcp.nuzzle.mom/mcp` (Streamable HTTP with OAuth 2.1)

> Note: Nuzzle is live in ChatGPT (https://chatgpt.com/plugins/plugin_asdk_app_6b034b8239f481918cc7f3ea8276b44d) and in the public Claude connector directory (https://claude.ai/directory/nuzzle). The Gemini and Meta Muse listings are awaiting publication. This repository documents the live OAuth-protected MCP endpoint specification and provides a local-only open-source CSV/ZIP inspection CLI for parents migrating exports from other baby trackers.

## Guides and Cookbook

- [`TOOLS.md`](./TOOLS.md): Generated schema reference for every MCP tool (inputs, outputs, side effects, errors, and limits)
- [`examples/clients-quickstart.md`](./examples/clients-quickstart.md): Verified configs for Claude Desktop, Claude Mobile, Claude Code, ChatGPT, Gemini CLI, Cursor, VS Code, Windsurf, and Codex
- [`examples/muse.md`](./examples/muse.md): Meta Muse OAuth details, privacy limits, voice examples, and Charm card prompt (listing awaiting publication)
- [`examples/parent-workflows.md`](./examples/parent-workflows.md): Copy-paste prompts for night-shift handoffs, twins feeding and sleep summaries, pediatrician prep notes, weekly routine trends, and safe logging confirmations
- [`examples/privacy-and-scopes.md`](./examples/privacy-and-scopes.md): Shared vs. excluded data matrix, animal labels, the optional `age` setting, consent defaults, and revoking access
- [`CONTRIBUTING.md`](./CONTRIBUTING.md): Issue reporting, security disclosure (`support@nuzzle.mom`), and `@zekby/nuzzle-csv-inspector` development

## Remote MCP Endpoint & Authentication

| Property | Value |
| --- | --- |
| Remote MCP Endpoint | `https://mcp.nuzzle.mom/mcp` |
| Transport | Streamable HTTP |
| Protected Resource Metadata (RFC 9728) | `https://mcp.nuzzle.mom/.well-known/oauth-protected-resource/mcp` |
| Authorization Server Metadata (RFC 8414) | `https://api.nuzzle.mom/.well-known/oauth-authorization-server/api/auth` |
| Dynamic Client Registration (RFC 7591) | `https://api.nuzzle.mom/api/auth/oauth2/register` (Client ID Metadata Documents also supported) |
| Which Children Are Accessible | Children you select who have Cloud Sync on and the owner's per-baby AI-read switch on, within your own family access; local-only babies are never shared over MCP |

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

A child is available via MCP only when **Cloud Sync** is on for that child, the owner's per-baby AI-read switch is on (`Settings -> Privacy -> Nuzzle Chat`), and your own family access in Nuzzle still covers that child. The assistant never sees more than you can. During OAuth sign-in you choose **Read only** or **Read and change**, which of the 8 grouped data switches are on, and whether age-based results are on (off by default). **Read and change** lets the assistant add, edit, or delete permitted records and update reminders, measurement units, or family access within your account role and selected groups. Every client sees an animal label such as `🐻 Bear` instead of your child's saved name, exact birth date, or sex. While connected, the assistant has ongoing access to the records you allow, including new entries, until you remove it. You can change or revoke access anytime in the app under `Settings -> ChatGPT and Claude` or at:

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

Start Gemini CLI, complete the Nuzzle OAuth 2.1 browser sign-in prompt (or run `/mcp auth nuzzle`), and run `/mcp` to verify the 15 core tools are connected (16 tools are listed when `render_growth_chart` is enabled). Full setup guide:

https://nuzzle.mom/en/mcp

For a side-by-side client matrix, verification prompts, and troubleshooting, see [`examples/clients-quickstart.md`](./examples/clients-quickstart.md). Once connected, try copy-paste workflows in [`examples/parent-workflows.md`](./examples/parent-workflows.md).

## Directories and Live Inspection

[![Nuzzle Baby Tracker MCP connector](https://glama.ai/mcp/connectors/io.github.nuzzlemom/mcp/badges/score.svg)](https://glama.ai/mcp/connectors/io.github.nuzzlemom/mcp)
[![Listed on mcpservers.org](https://mcpservers.org/badge.svg)](https://mcpservers.org/servers/zekby/nuzzle-mcp)

You can inspect Nuzzle's live connector listing and tool schemas on Glama and mcpservers.org:

https://glama.ai/mcp/connectors/io.github.nuzzlemom/mcp

https://mcpservers.org/servers/zekby/nuzzle-mcp

## Privacy-by-Design Architecture

1. **Animal labels on every client**: Each child appears under a stable animal label for your account (for example `🐻 Bear` or `🐰 Bunny`). The saved profile name, exact birth date, and sex are never shared as profile fields, and no setting turns them on. The one optional profile setting, `age`, is off by default and only allows `list_milestones` and `get_sleep_forecast`. Age-based results can reveal an approximate age.
2. **Excluded sensitive categories**: Dedicated temperature/fever readings, medicine logs, allergic reaction entries, pregnancy trackers (kicks, contractions, blood glucose), doctor summary PDFs, Emergency Info cards, and photos never leave Nuzzle to external MCP clients.
3. **Grouped data & read/write controls**: Parents choose **Read only** or **Read and change** and set 8 grouped data switches: Feeding and pumping, Sleep, Diapers (includes potty logs), Growth and teeth, Solids, Activities and milestones, Reminders, and Family. Each switch covers its whole group; the consent page has no separate per-tracker switches. **Read and change** lets the assistant add, edit, or delete permitted records and update reminders, measurement units, or family access within your account role and selected groups. Parents can revoke any grant anytime in the app or at `https://mcp.nuzzle.mom/connect/account`. Family is off by default because it can expose caregiver names and invite details.
4. **Routine notes notice**: Free-text notes on shared feeding, pumping, sleep, potty, and milestone records travel with those records for most clients, so keep private medical details out of them. Meta (Muse) is stricter: it receives no free-text notes at all, `list_records` does not search notes for it, its OAuth scopes are limited to `openid offline_access` only, and it exposes zero tools to general users while awaiting publication (15 non-widget tools to isolated provisioned reviewers, never `render_growth_chart`).
5. **Cloud Sync boundary**: Turning off Cloud Sync for one baby erases that baby's cloud copy and stops sharing that baby. The connection and your other synced babies stay active until you remove them. Erasing the cloud copy of your whole account revokes every connected assistant.

See [`examples/privacy-and-scopes.md`](./examples/privacy-and-scopes.md) for the full shared vs. excluded category matrix, consent defaults, and revocation details.

## Available MCP Tools (15 Core Tools plus a Growth Chart)

Approved and custom/unlisted clients get the same **15 core tools** (**8 read + 7 write**). When MCP Apps UI is enabled on the server, eligible connections also list the read tool `render_growth_chart`, for 16 tools in total. Pending official directories (Gemini and Meta Muse) expose zero tools to general users until published (15 non-widget tools to isolated Muse reviewers, and Muse never receives `render_growth_chart`). No tool can change a baby's name, birth date, or sex; do that in the Nuzzle app.

| Tool | Kind | Purpose |
| --- | --- | --- |
| `list_babies` | Read | List the children this connection can read by animal label, with your time zone, units, connection-level `shares` and `can_log` summaries for each child, and any running sleep timer started within the last 16 hours (use `list_records` to check older open timers). These summaries do not guarantee access to every tracker or permission to write every record; caregiver permissions still apply per tracker |
| `list_records` | Read | Retrieve filtered feeding, pumping, sleep, diaper, potty, growth, teeth, solids, activity, or milestone entries |
| `get_day_summary` | Read | Compute exact app-matched daily totals and counts |
| `list_milestones` | Read | Read CDC/AAP milestone checklists near the child's age (needs the `age` setting) |
| `get_sleep_forecast` | Read | Read the likely next nap or bedtime window and usual sleep times from the previous 7 days (Premium; needs the `age` setting, a baby at least 2 months old, and enough sleep history) |
| `get_insights` | Read | Read calendar week or month summaries for feeds, sleep, and diapers (Premium) |
| `list_reminders` | Read | View weekly care reminders with time, days, label, who each one rings for, and whether it is on or off for you (a family reminder you muted shows as off) |
| `list_family` | Read | View family members, caregiver roles, and permissions (up to 5 members including the owner; Family is off by default) |
| `render_growth_chart` | Read (when MCP Apps UI is enabled) | Show raw weight, length, and head measurements in a chart (no percentiles) |
| `log_records` | Write | Record 1 to 8 feeding, pumping, sleep, diaper, potty, growth, teeth, solids, activity, or milestone entries |
| `update_record` | Write | Edit an existing entry by its record handle from `list_records` |
| `delete_record` | Write | Remove an entry by its record handle from `list_records` |
| `timer` | Write | Start, pause, resume, or stop a running sleep timer |
| `update_reminder` | Write | Create, edit, mute, unmute, or delete a weekly reminder; new reminders ring only for you, and muting a family reminder mutes it only for you |
| `update_family` | Write | Invite a caregiver as editor or viewer (covering every shared, readable child in that family; up to 10 new invites/family/hour), switch a person between those two presets, or remove a person (owner only), if your own family role allows it. Editor invites, access changes, and removals work only when the connection covers every active child in the family; viewer access needs Premium |
| `update_units` | Write | Switch your own display units for all your babies, including babies you did not share (mL or oz, kg or lb, cm or in); it does not share those babies' logs |

## Nuzzle Free vs. Optional Premium Summary

- **Always free (no ads, offline-first, no account required to start):** Core daily tracking across 16+ trackers (nursing, bottles, pumping, diapers, potty, sleep timers, WHO growth, 159 milestones, 20 teeth, tummy time, temperature/fever, medicine dose-gap countdowns, Emergency Info card, pregnancy kick/contraction/glucose logs), full history, reminders, **on-device 7/14/30-day PDF doctor reports on iPhone and Android**, **CSV export of supported logs on iPhone** (not a full restore backup), **Nara/Huckleberry/Nighp file import**, **separate twin profiles**, and **free full-access sharing for up to 5 family members including the owner** on iPhone and Android.
- **Also free in app v1.1.4 and later:** Solids logging, Taste Wall, 9-allergen tracking (a log for reported reactions and a 2-hour observation timer for eligible allergen entries; these tools do not diagnose allergies), nutrition and food safety notes, "How to serve" guides for the first 3 foods you open, and your first 3 daily Academy lessons (1 per day, yours to keep once opened).
- **Optional Nuzzle Premium ($12.99/month or $79.99/year in the US, about $6.67/month on the yearly plan):** Personal Sleep Plan, Sleep Forecasts (from 2 months of age, based on the previous 7 days, once there is enough sleep history), full "How to serve" guides after the first 3 foods, Nuzzle recipes, the remaining Academy lessons, weekly/monthly Insights, a higher weekly allowance for in-app Nuzzle Chat, custom per-person caregiver controls (view-only / selected children / specific trackers), Apple Watch, widgets, Siri, Live Activities, and rich notification cards. One paying family owner covers the invited family on iPhone and Android. A lifetime plan is not offered for new purchases.
- **Solids over MCP:** Synced solids records are free for families using app v1.1.4 or later. Families only on older versions follow their plan's rules.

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
- Meta Muse integration overview: https://nuzzle.mom/en/muse
- Full machine-readable reference: https://nuzzle.mom/llms-full.txt

## Contributing

See [`CONTRIBUTING.md`](./CONTRIBUTING.md) for issue reporting guidelines, private security disclosure (`support@nuzzle.mom`), and local development instructions for `@zekby/nuzzle-csv-inspector`.

## License

MIT. See [`LICENSE`](./LICENSE).
