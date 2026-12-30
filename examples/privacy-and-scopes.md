# Privacy, Data Scopes, and Access Controls

Nuzzle's remote MCP server (`https://mcp.nuzzle.mom/mcp`) is built so parents stay in full control of which children, which routine categories, and whether write permissions are exposed to an AI assistant.

---

## 1. Core Privacy Guarantees

1. **Cloud Sync and the AI-read switch:** A baby can be read over MCP only when **Cloud Sync** is on for that baby and the family owner's per-baby AI-read switch is on (`Settings -> Privacy -> Nuzzle Chat`). If an owner turns that switch off, connected assistants can no longer read or log for that baby, for anyone in the family. Local-only babies are never shared over MCP. Turning off Cloud Sync for one baby stops sharing that baby, while the connection and your other synced babies stay active until you remove them.
2. **Family access checks:** Each family member's existing permissions in Nuzzle still apply, on top of the choices made at sign-in. An AI assistant signed in as a caregiver never sees or changes more than that person can access in the Nuzzle app.
3. **Animal labels on every client:** Each child appears under a stable animal label for your account, such as `🐻 Bear` or `🐰 Bunny`. The saved profile name, exact birth date, and sex are never shared as profile fields, and no setting turns them on.
4. **Scoped OAuth 2.1 consent:** Every connection uses OAuth 2.1 with PKCE. During sign-in, you select specific Cloud Synced babies, pick **Read only** or **Read and change**, set 8 grouped data switches, and decide whether to allow age-based results.
5. **Instant token revocation:** Removing a connection in Nuzzle immediately deletes the grant, the consent, and its OAuth access and refresh tokens.

---

## 2. What Is Shared vs. Never Shared

### Routine Categories (Shared Only When Enabled)

During OAuth sign-in, you set 8 grouped data switches: Feeding and pumping, Sleep, Diapers, Growth and teeth, Solids, Activities and milestones, Reminders, and Family. Each switch covers its whole group; the consent page has no separate per-tracker switches. On a first connection, every group except Family starts on, so turn off anything you do not want to share before you approve. If a group is off, the assistant cannot read or log entries in that group.

| Category Group | Included Trackers / Data | Read Tools | Write Tools (**Read and change** only) | Plan Parity |
| --- | --- | --- | --- | --- |
| Feeding and pumping | Nursing, bottles, pumping sessions | `list_records`, `get_day_summary`, `get_insights` | `log_records`, `update_record`, `delete_record` | Free (`get_insights` requires Premium) |
| Sleep | Naps, night sleep, night wakings, running sleep timer | `list_babies`, `list_records`, `get_day_summary`, `get_sleep_forecast`, `get_insights` | `log_records`, `update_record`, `delete_record`, `timer` | Free (`get_sleep_forecast` and `get_insights` require Premium) |
| Diapers | Wet, dirty, mixed diapers, potty logs | `list_records`, `get_day_summary`, `get_insights` | `log_records`, `update_record`, `delete_record` | Free (`get_insights` requires Premium) |
| Growth and teeth | Weight, length/height, head circumference, teeth entries | `list_records`, `render_growth_chart` (when MCP Apps UI is enabled) | `log_records`, `update_record`, `delete_record` | Free |
| Solids | Solid food logs and tasting entries | `list_records`, `get_day_summary` | `log_records`, `update_record`, `delete_record` | Free for families using app v1.1.4 or later; families only on older versions follow their plan's rules |
| Activities and milestones | Tummy time, play activities, CDC/AAP milestone checklists | `list_records`, `list_milestones` | `log_records`, `update_record`, `delete_record` | Free |
| Reminders | Weekly care reminders, schedules, who each one rings for, and whether it is on or off for you | `list_reminders` | `update_reminder` | Free |
| Family (off by default) | Caregiver names, roles, permissions, and invite details (up to 5 members including owner) | `list_family` | `update_family` | Full-access (editor) sharing free; viewer access requires Premium. Tracker-by-tracker permissions are set in the Nuzzle app, not over MCP |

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

> **Important warning about free-text routine notes:** Notes on **shared** feeding, pumping, sleep, potty, and milestone records travel with those records when most assistants read them. Diaper, growth, teeth, solids, and activity records are returned without notes, though a custom food name you typed is included with a solids record. Keep private medical details, fever numbers, medication names, or personal identifiers out of routine notes if you do not want connected assistants to read them. **Meta (Muse) exception:** Meta (Muse) receives no free-text notes at all, and `list_records` does not search notes for Muse.

---

## 3. Profile Privacy and Consent Defaults

These rules are the same for Claude, ChatGPT, Gemini CLI, Cursor, VS Code, Windsurf, and Codex. Meta (Muse) applies stricter defaults: it is restricted to `openid offline_access` OAuth scopes only (rejecting `email`, `profile`, and OIDC UserInfo identity claims), receives no free-text notes, lists the 15 non-widget tools for isolated provisioned reviewers while awaiting publication (zero tools for general users, and never `render_growth_chart`), and is strictly for adult parents and caregivers aged 18 or over (or the local age of majority, if higher).

### Profile Details

| Profile Detail | What an Assistant Gets |
| --- | --- |
| Saved profile name | Never shared. Each child has a stable animal label (for example `🐻 Bear`, `🐰 Bunny`, `🐼 Panda`, `🐨 Koala`). |
| Exact birth date | Never shared |
| Sex | Never shared |
| Age | No age field is shared. The optional `age` setting (off by default) allows the age-based tools `list_milestones` and `get_sleep_forecast`. |

Two limits to know about:

- Age-based results can reveal an approximate age. Sleep forecasts start at 2 months, use the previous 7 days, and need enough sleep history: a usual nap or bedtime needs sleep logged on at least 4 of those days.
- `get_insights` works with `age` off. Nuzzle uses the birth date internally to work out its averages and does not return it.

A name or birth date you type into a note, or tell the assistant in chat, is not covered by these profile limits.

### What the Consent Page Starts With

| Situation | Starting Choices |
| --- | --- |
| The assistant already has an active connection | Your previous choices are filled in |
| First connection, or reconnecting after you removed it | Defaults: Family off, `age` off, all other category groups on. Write access starts on if you can log for at least one baby you can reach in Nuzzle. |

You can switch to **Read only** and change any other choice before you approve.

---

## 4. Tool Access Matrix (15 Core Tools plus a Growth Chart)

Approved and custom/unlisted clients get the same 15 core tools. When MCP Apps UI is enabled, eligible connections also list `render_growth_chart`, for 16 tools in total. Pending official directories (Gemini and Meta Muse) expose zero tools to general users until published; isolated Muse reviewers receive the 15 non-widget tools, and Muse never receives `render_growth_chart`. The chart shows raw weight, length, and head measurements only, with no percentiles.

| Access Mode | Tools Permitted | Notes |
| --- | --- | --- |
| **Read only** | 8 core read tools: `list_babies`, `list_records`, `get_day_summary`, `list_milestones`, `get_sleep_forecast`, `get_insights`, `list_reminders`, `list_family`, plus `render_growth_chart` when enabled | All write calls are rejected by the server. Recommended if you only want summaries, handoffs, and trends. |
| **Read and change** | All read tools above + 7 write tools: `log_records`, `update_record`, `delete_record`, `timer`, `update_reminder`, `update_family`, `update_units` | Lets the assistant add, edit, or delete permitted records and update reminders, measurement units, or family access within your account role and selected groups. Saved and edited records show in the Nuzzle app after it syncs, where you can review, edit, or delete them. |

Two write tools reach beyond a single baby's records:

- `update_units` changes your own display units for all your babies, including babies you did not share. It does not share those babies' logs.
- `update_family` works only when Family is shared and your own role lets you manage the family. It offers two presets: editor (full access, free) and viewer (sets baby trackers to view-only, Premium). Pumping and other mother-record permissions are separate, so a viewer with full pumping access can log pumping. Other caregivers' private ("Only me") reminders also follow their own rules and stay visible only to the person who made them. Tracker-by-tracker permissions stay in the Nuzzle app. Editor invites, access changes, and removals affect the whole family, so the connection must cover every active child in it: each one shared, with AI reading on, and still visible to you. Only owners can remove a person.

---

## 5. Changing Permissions or Revoking Access

You can change the 8 grouped data switches, switch between **Read only** and **Read and change**, or revoke a connection at any time. Edits to an existing connection apply from the assistant's next call, with no need to sign in again.

### Revoke or Manage on the Web

https://mcp.nuzzle.mom/connect/account

### Revoke or Manage in the Nuzzle App

Open Nuzzle on iPhone or Android and go to:

`Settings -> ChatGPT and Claude`

### What Happens When You Revoke Access

- **Ongoing access while connected:** While a connection stays active, the assistant can access the records you allow, including new entries, until you remove it.
- **Removing a connection in Nuzzle (app or web):** Immediately deletes the connection, its consent, and its OAuth access and refresh tokens. The assistant can no longer read records or log new entries, and a token issued before the removal gets a `401` response. Your permission history stays in Nuzzle until you delete your account.
- **Disconnecting inside your AI client:** A valid OAuth revocation request from the client ends the matching grant and clears its consent and tokens immediately. Otherwise, disconnecting only inside the client may leave the connection listed in Nuzzle until you remove it there.
- **Turning off Cloud Sync for one baby:** Erases that baby's cloud copy and stops sharing that baby. The connection and your other synced babies stay active until you remove them.
- **Erasing the cloud copy of your whole account:** Revokes every connected assistant, so tokens issued before the erasure get a `401` response. A `403` response applies only when a connection that is still valid reaches the server while the account's cloud copy is off.
- **Data already received by the assistant:** Records the assistant already received stay in your assistant account under that provider's own terms and privacy policy. Removing the connection in Nuzzle does not delete them.

---

## 6. Medical Disclaimer and Policies

Nuzzle stores and counts your care records. Nuzzle does not provide medical advice and does not check or verify answers generated by AI assistants. Always consult a doctor about your baby's health, and call emergency services in an emergency.

- Nuzzle MCP Documentation:

https://nuzzle.mom/en/mcp

- Nuzzle Privacy Policy:

https://nuzzle.mom/privacy

- Nuzzle Consumer Health Data Privacy Policy:

https://nuzzle.mom/consumer-health-data
