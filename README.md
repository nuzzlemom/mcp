# Nuzzle Baby Tracker MCP (`nuzzle-mcp`)

Official remote Model Context Protocol (MCP) server documentation, manifest, and local baby-tracker export inspector for **Nuzzle** by **Zekby LLC** (iPhone, Android, and Apple Watch).

- Website: https://nuzzle.mom
- Apple App Store (ID `6788628231`): https://apps.apple.com/app/id6788628231
- Google Play (`com.zekby.nuzzle`): https://play.google.com/store/apps/details?id=com.zekby.nuzzle
- Wikidata entity: https://www.wikidata.org/wiki/Q142071383
- Remote MCP endpoint: `https://mcp.nuzzle.mom/mcp` (Streamable HTTP with OAuth 2.1)

> Note: Public directory listings for ChatGPT, Claude, and Gemini are currently awaiting directory review. This repository documents the live OAuth-protected MCP endpoint specification and provides a local-only open-source CSV/ZIP inspection CLI for parents migrating exports from other baby trackers.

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

## Privacy-by-Design Architecture

1. **Animal aliases by default**: `list_babies` identifies each shared child by a parent-selected animal alias (for example `🐻 Bear`) while keeping the child's name, birth date, and sex hidden unless explicitly enabled by the parent.
2. **Excluded sensitive categories**: Dedicated temperature/fever readings, medicine logs, allergic reaction entries, pregnancy trackers (kicks, contractions, blood glucose), doctor summary PDFs, Emergency Info cards, and photos never leave Nuzzle to external MCP clients.
3. **Per-category & read/write controls**: Parents choose whether an assistant is read-only or read-and-log, choose which routine categories (feeding, pumping, sleep, diapers, potty, growth, teeth, solids, activities, milestones, reminders, family) are exposed, and can revoke any grant anytime inside Nuzzle or at `https://mcp.nuzzle.mom/connect/account`.
4. **Routine notes notice**: Free-text notes attached to permitted routine logs travel with those logs, so keep private medical details out of routine notes.

## Available MCP Tools

| Tool | Kind | Purpose |
| --- | --- | --- |
| `list_babies` | Read | List Cloud Synced children using parent-chosen animal aliases and units |
| `list_records` | Read | Retrieve filtered feeding, pumping, sleep, diaper, potty, growth, teeth, solids, or activity entries |
| `get_day_summary` | Read | Compute exact app-matched daily totals and counts |
| `list_milestones` | Read | Read CDC/AAP milestone checklists near the child's age |
| `get_sleep_forecast` | Read | Read next-nap and bedtime windows based on the last 7 days (Premium) |
| `get_insights` | Read | Read calendar week or month summaries for feeds, sleep, and diapers (Premium) |
| `list_reminders` | Read | View active weekly care reminders |
| `list_family` | Read | View family members and caregiver roles (up to 5 members including the owner) |
| `log_records` | Write | Record feeding, diaper, sleep, growth, activity, milestone, or solid entries |
| `update_record` | Write | Edit an existing entry by ID |
| `delete_record` | Write | Remove an entry by ID |
| `timer` | Write | Start, pause, resume, or stop a running sleep timer |
| `update_reminder` | Write | Create, update, pause, or delete a reminder |
| `update_family` | Write | Manage caregiver invites and permissions |
| `update_baby` / `update_units` | Write | Update shared baby metadata or caregiver display units |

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

- Features & walkthroughs: https://nuzzle.mom/en/app
- Pricing (Free vs. Premium): https://nuzzle.mom/en/pricing
- Shared family care guide: https://nuzzle.mom/en/baby-tracker-for-caregivers
- Doctor PDF samples: https://nuzzle.mom/en/doctor-report
- Import guide: https://nuzzle.mom/en/guides/import-baby-tracker-data
- Claude integration overview: https://nuzzle.mom/en/claude
- ChatGPT integration overview: https://nuzzle.mom/en/chatgpt
- Gemini integration overview: https://nuzzle.mom/en/gemini
- Full machine-readable reference: https://nuzzle.mom/llms-full.txt

## License

MIT. See [`LICENSE`](./LICENSE).
