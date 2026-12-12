# Privacy, Data Scopes, and Access Controls

Nuzzle's remote MCP server (`https://mcp.nuzzle.mom/mcp`) is built so parents stay in full control of which children, which routine categories, and whether write permissions are exposed to an AI assistant.

---

## 1. Core Privacy Guarantees

1. **Cloud Sync boundary:** Only babies backed up with **Cloud Sync** in Nuzzle can be shared over MCP. Local-only babies stay exclusively on your phone. Turning off Cloud Sync removes every connected assistant automatically.
2. **Family role enforcement:** Each family member's existing permissions in Nuzzle apply automatically. An AI assistant signed in as a caregiver never sees or changes more than that person can access in the Nuzzle app.
3. **No exact birth dates via `list_babies`:** `list_babies` never returns exact birth dates on any client.
4. **Scoped OAuth 2.1 consent:** Every connection uses OAuth 2.1 with PKCE. During sign-in, you select specific Cloud Synced babies, pick **Read-only** or **Read & log**, toggle individual routine categories, and configure identity visibility.
5. **Instant token revocation:** Removing a connection in Nuzzle immediately deletes the grant and its OAuth tokens.

---

## 2. What Is Shared vs. Never Shared

### Opt-In Routine Categories (Shared Only When Enabled)

During OAuth sign-in, you toggle each category group on or off. If a group is off, the assistant cannot read or log entries in that group.

| Category Group | Included Trackers / Data | Read Tools | Write Tools (Read & Log Only) | Plan Parity |
| --- | --- | --- | --- | --- |
| Feeding and pumping | Nursing, bottles, pumping sessions | `list_records`, `get_day_summary`, `get_insights` | `log_records`, `update_record`, `delete_record` | Free (`get_insights` requires Premium) |
| Sleep | Naps, night sleep, night wakings, running sleep timer | `list_babies`, `list_records`, `get_day_summary`, `get_sleep_forecast`, `get_insights` | `log_records`, `update_record`, `delete_record`, `timer` | Free (`get_sleep_forecast` and `get_insights` require Premium) |
| Diapers and potty | Wet, dirty, mixed diapers, potty logs | `list_records`, `get_day_summary`, `get_insights` | `log_records`, `update_record`, `delete_record` | Free (`get_insights` requires Premium) |
| Growth and teeth | Weight, length/height, head circumference, teeth entries | `list_records` | `log_records`, `update_record`, `delete_record` | Free |
| Solids | Solid food logs and tasting entries | `list_records`, `get_day_summary` | `log_records`, `update_record`, `delete_record` | Follows your Nuzzle plan (Premium) |
| Activities and milestones | Tummy time, play activities, CDC/AAP milestone checklists | `list_records`, `list_milestones` | `log_records`, `update_record`, `delete_record` | Free |
| Reminders | Active weekly care reminders, schedules, on/off status | `list_reminders` | `update_reminder` | Free |
| Family | Family members, caregiver roles, and permissions (up to 5 members including owner) | `list_family` | `update_family` | Full-access sharing free; custom per-person caregiver controls follow Nuzzle Premium |

### 7 Excluded Sensitive Categories (Never Shared Over MCP)

The following 7 categories are permanently excluded at the MCP server layer. They **never** leave Nuzzle to external MCP clients, regardless of OAuth settings:

| # | Excluded Category | What Stays Strictly Inside Nuzzle |
| --- | --- | --- |
| 1 | **Temperatures** | Dedicated temperature and fever readings |
| 2 | **Medicines** | Dedicated medicine logs and dose-gap countdowns |
| 3 | **Allergic reactions** | Dedicated allergic reaction entries |
| 4 | **Pregnancy records** | Kick counters, contraction logs, and blood glucose/sugar records |
| 5 | **Doctor summary** | 7/14/30-day pediatrician summary PDF exports |
| 6 | **Emergency card** | Emergency Info cards |
| 7 | **Photos** | All photos stored in Nuzzle |

> **Important warning about free-text routine notes:** Any note you type onto a **shared** routine record (such as a feed, nap, diaper, or solids entry) travels with that record when an assistant reads it. Keep private medical details, fever numbers, medication names, or personal identifiers out of routine notes if you do not want connected assistants to read them.

---

## 3. Standard MCP Clients vs. ChatGPT Differences

Every connection exposes exactly **15 tools** (**8 read + 7 write**), but Nuzzle applies stricter profile minimization on ChatGPT and swaps the 7th write tool accordingly.

| Capability | Standard MCP Clients (Claude, Gemini CLI, Cursor, VS Code, Windsurf, Codex) | ChatGPT |
| --- | --- | --- |
| Total tools per connection | **15** (8 read + 7 write) | **15** (8 read + 7 write) |
| Exact birth dates in `list_babies` | **Never shared** | **Never shared** |
| Child name visibility | Separate OAuth switch; when off, children appear as `Baby 1`, `Baby 2` | Omitted; each child receives a parent-chosen animal alias (for example `🐻 Bear`, `🐰 Bunny`, `🐼 Panda`, `🐨 Koala`) |
| Calculated age visibility | Separate OAuth switch (in days or months, never exact birth date) | Omitted from profile fields (note: age-based results such as milestones or sleep forecasts can still reflect an approximate age) |
| Child sex visibility | Separate OAuth switch | Omitted completely |
| 7th write tool | `update_baby` (update shared baby name, birth date, or sex for owners only, or display units) | `update_units` (switch display units across all babies: `mL` or `oz`, `kg` or `lb`, `cm` or `in`) |

---

## 4. Tool Access Matrix (15 Tools per Connection)

| Access Mode | Tools Permitted | Notes |
| --- | --- | --- |
| **Read-only** | 8 read tools: `list_babies`, `list_records`, `get_day_summary`, `list_milestones`, `get_sleep_forecast`, `get_insights`, `list_reminders`, `list_family` | All write calls are rejected by the server. Recommended if you only want summaries, handoffs, and trends. |
| **Read & log** | All 8 read tools + 7 write tools: `log_records`, `update_record`, `delete_record`, `timer`, `update_reminder`, `update_family`, plus `update_baby` (standard MCP) or `update_units` (ChatGPT) | Every saved or edited record shows immediately in the Nuzzle app, where you can review, edit, or delete it. |

---

## 5. Changing Permissions or Revoking Access

You can adjust categories, switch between Read-only and Read & log, or revoke a connection at any time.

### Revoke or Manage on the Web

https://mcp.nuzzle.mom/connect/account

### Revoke or Manage in the Nuzzle App

Open Nuzzle on iPhone or Android and go to:

`Baby Profile -> Account -> Privacy -> Connected assistants`

### What Happens When You Revoke Access

- **Removing a connection in Nuzzle (app or web):** Immediately deletes the connection and invalidates its OAuth sign-in tokens in Nuzzle. The assistant can no longer read records or log new entries.
- **Disconnecting only inside your AI client:** Stops requests on the assistant's side, while the connection remains listed in Nuzzle until you remove it in Nuzzle.
- **Turning off Cloud Sync:** Automatically removes every connected assistant because MCP only accesses Cloud Synced babies.
- **Data already received by the assistant:** Records the assistant already read during past chats stay in your assistant account under that provider's terms and privacy policy until you delete those chats in that provider's app.

---

## 6. Medical Disclaimer and Policies

Nuzzle stores and counts your care records. Nuzzle does not provide medical advice and does not check or verify answers generated by AI assistants. Always consult a doctor about your baby's health, and call emergency services in an emergency.

- Nuzzle MCP Documentation:

https://nuzzle.mom/en/mcp

- Nuzzle Privacy Policy:

https://nuzzle.mom/privacy

- Nuzzle Consumer Health Data Privacy Policy:

https://nuzzle.mom/consumer-health-data
