# Nuzzle MCP Parent Workflows and Prompt Cookbook

Copy-paste prompts for everyday baby care with Nuzzle's remote MCP server (`https://mcp.nuzzle.mom/mcp`).

- **Child labels:** On standard MCP clients (Claude, Gemini CLI, Cursor, VS Code, Windsurf, Codex), use your baby's name if name sharing is enabled, or `Baby 1` and `Baby 2` if name sharing is off. On ChatGPT, use the parent-chosen animal alias (such as `🐻 Bear` or `🐰 Bunny`, or just `Bear`).
- **Permissions:** Read prompts work in **Read-only** mode. Logging, editing, deleting, timer, and reminder prompts require **Read & log** mode and the matching routine categories enabled.
- **Not medical advice:** Nuzzle stores and counts your care records and does not validate assistant answers. Always consult a pediatrician for medical questions, and call emergency services in an emergency.

See [`examples/privacy-and-scopes.md`](./privacy-and-scopes.md) for what Nuzzle shares vs. excludes, and [`examples/clients-quickstart.md`](./clients-quickstart.md) to connect your AI client.

---

## 1. Night-Shift Handoffs

Use these prompts when parents swap shifts overnight or in the morning, or when a grandparent or babysitter takes over.

### Morning Shift Handoff (Overnight Recap)

**Tools used:** `list_babies`, `list_records`, `get_day_summary`  
**Required mode:** Read-only (Feeding, Sleep, Diapers enabled)

```text
Give me a quick morning handoff for Baby 1 covering everything since 8:00 PM last night:
1. Total night sleep, wake-ups, and whether a sleep timer is running right now.
2. Every feed overnight with exact times, types (nursing/bottle), and amounts.
3. All diaper changes overnight and when the last wet diaper happened.
4. When the next feed is likely coming up based on the last feed time.
Keep it short and scannable in bullet points.
```

### Evening Handoff Before Night Shift Starts

**Tools used:** `list_babies`, `get_day_summary`, `get_sleep_forecast` (Premium)  
**Required mode:** Read-only (Feeding, Sleep, Diapers enabled)

```text
Summarize today for Baby 1 so I can take over the evening shift:
- Today's total feeds, milk volume, naps, and wet/dirty diapers.
- Time since the last feed and last nap wake-up.
- Any notes left on today's feed or sleep records.
- Tonight's likely bedtime window from the sleep forecast.
```

### Caregiver Check-In (Grandparent or Babysitter)

**Tools used:** `list_babies`, `list_records`, `list_reminders`  
**Required mode:** Read-only (respects that caregiver's family permissions in Nuzzle)

```text
I am watching Baby 1 this afternoon. Check active care reminders, show the last 3 feeds, last nap, and last diaper change, and tell me if a sleep timer is currently active.
```

---

## 2. Twins and Multi-Child Feeding and Sleep Summaries

Nuzzle supports separate profiles for twins and siblings. Use standard labels (`Baby 1` and `Baby 2`) or ChatGPT animal aliases (`🐻 Bear` and `🐰 Bunny`) so entries never get mixed up.

### Side-by-Side Twins Daily Summary

**Tools used:** `list_babies`, `get_day_summary`  
**Required mode:** Read-only (Feeding, Sleep, Diapers enabled)

```text
Compare today's day summaries side by side for Baby 1 and Baby 2 in a Markdown table:
- Feed count and total milk volume
- Total daytime sleep and nap count
- Wet, dirty, and mixed diaper counts
- Solids count (if logged)
Highlight any notable gap between the two so we do not miss a feed or change.
```

ChatGPT version using animal aliases:

```text
Compare today's feeds, milk totals, sleep, and diapers side by side for 🐻 Bear and 🐰 Bunny in a clean table, and check if either has a sleep timer running right now.
```

### Who Is Due Next for a Feed or Nap?

**Tools used:** `list_babies`, `list_records`, `get_sleep_forecast` (Premium)  
**Required mode:** Read-only (Feeding, Sleep enabled)

```text
Check both Baby 1 and Baby 2 right now:
1. How long ago was each baby's last feed, and how much did they take?
2. Is either baby currently on a running sleep timer?
3. What is each baby's next predicted nap window?
List whoever is due soonest first.
```

### Caregiver Roster and Twin Routine Reminders

**Tools used:** `list_family`, `list_reminders`  
**Required mode:** Read-only (Family, Reminders enabled)

```text
List everyone on our Nuzzle family account with their caregiver role, and show all active weekly care reminders for our twins grouped by day of the week.
```

---

## 3. Pediatrician Visit Prep Notes

Turn the last 7 or 14 days of routine records into a clear summary sheet before a well-child appointment.

> **Privacy note:** Dedicated temperature/fever logs, medicine logs, allergic reaction entries, pregnancy trackers, doctor summary PDFs, Emergency Info cards, and photos **never** leave Nuzzle over MCP. For the complete clinical handout including temperature and medicine logs, export Nuzzle's free 7/14/30-day Doctor Summary PDF directly inside the Nuzzle app.

Doctor PDF reference:

https://nuzzle.mom/en/doctor-report

### 7-Day or 14-Day Routine Brief for Your Pediatrician

**Tools used:** `list_babies`, `get_day_summary`, `list_records`, `get_insights` (Premium), `list_milestones`  
**Required mode:** Read-only (Feeding, Sleep, Diapers, Growth, Activities/Milestones enabled)

```text
Prepare a concise 14-day routine summary for Baby 1 ahead of our pediatrician checkup:
1. Daily average feed count, milk intake, sleep duration, night wakings, and wet/dirty diapers.
2. Most recent weight, height, and head circumference entries from growth logs, plus any recent teeth entries.
3. Milestones currently marked done near Baby 1's age and any upcoming ones to ask about.
4. Any patterns or sudden dips in daily totals over the last two weeks.
Format this as a printable checklist with 3 neutral questions I might ask our doctor. Do not give medical advice.
```

### Solids and New Foods Recap

**Tools used:** `list_records`  
**Required mode:** Read-only (Solids enabled; follows your Nuzzle plan)

```text
List all solid foods logged for Baby 1 over the past 30 days, grouped by food with dates and any notes we wrote on those entries. Keep the list factual so I can share it at our checkup.
```

---

## 4. Weekly Routine Trends and Milestones

Track gradual changes in sleep, feeding, and development without scrolling through dozens of individual entries.

### This Week vs. Last Week Routine Comparison

**Tools used:** `get_insights` (Premium), `get_day_summary`  
**Required mode:** Read-only (Feeding, Sleep, Diapers enabled)

```text
Compare Baby 1's weekly averages for this week against last week across sleep duration, feed frequency, milk volume, and diaper counts. Note which days were outliers and whether naps are consolidating or shifting earlier/later.
```

### Monthly Routine Overview

**Tools used:** `get_insights` (Premium)  
**Required mode:** Read-only (Feeding, Sleep, Diapers enabled)

```text
Pull the monthly daily averages for Baby 1 for this month and last month, and summarize how feeding frequency and total daily sleep changed month over month.
```

### Age-Appropriate Milestone Check-In

**Tools used:** `list_babies`, `list_milestones`  
**Required mode:** Read-only (Activities and milestones enabled)

```text
Check the CDC/AAP milestone checklist near Baby 1's age. List what is already marked done and show the remaining items we can watch for during play this week.
```

*(Note: `list_babies` never exposes your child's exact birth date. Milestone checklists use Nuzzle's server-side age calculation.)*

---

## 5. Safe Logging Confirmations (Write Workflows)

When **Read & log** mode is enabled, Nuzzle exposes 7 write tools (`log_records`, `update_record`, `delete_record`, `timer`, `update_reminder`, `update_family`, and `update_baby` on standard MCP or `update_units` on ChatGPT).

Because AI assistants can mishear a time, unit, or twin's label, always ask the assistant to **preview changes and wait for your confirmation** before writing. Every saved record appears immediately in the Nuzzle app, where you can review, edit, or delete it.

### Preview-Before-Save Batch Logging (1 to 8 Entries)

**Tools used:** `list_babies`, `log_records`  
**Required mode:** Read & log

```text
I want to log a few missed entries for Baby 1 from this morning:
- 7:15 AM: 120 ml formula bottle
- 7:35 AM: wet and dirty diaper
- 8:45 AM to 9:50 AM: morning nap

First check Baby 1's units and recent records to make sure none of these are duplicates. Show me the exact records you plan to save (baby, category, start/end time, amount) and wait for me to reply "yes" before calling log_records.
```

### Safe Sleep Timer Control

**Tools used:** `list_babies`, `timer`  
**Required mode:** Read & log (Sleep enabled)

```text
Check if Baby 1 already has a running sleep timer.
- If no timer is running, start a sleep timer now and confirm the start time.
- If a timer is already running, tell me how long it has been running and ask whether I want to pause or stop it before making changes.
```

### Fix a Typo or Remove a Duplicate Entry

**Tools used:** `list_records`, `update_record`, `delete_record`  
**Required mode:** Read & log

```text
Look at today's feeding logs for Baby 1. I think I logged the 2:30 PM bottle twice, or entered 150 ml instead of 120 ml. Show me the matching record IDs with their exact timestamps and amounts, and ask me which record ID to update or delete before changing anything.
```

### Create or Pause a Weekly Care Reminder

**Tools used:** `list_reminders`, `update_reminder`  
**Required mode:** Read & log (Reminders enabled)

```text
Show our current weekly reminders first. Then draft a new reminder for Baby 1 at 8:00 AM every day for "Vitamin D drops" (or pause our existing evening reminder), and wait for my "yes" before saving with update_reminder.
```

### Switch Display Units

**Tools used:** `update_baby` (standard MCP clients) or `update_units` (ChatGPT)  
**Required mode:** Read & log

```text
Check our current display units via list_babies. Before changing anything, confirm what units you will set (for example: oz for milk, lb for weight, in for length) and wait for my confirmation.
```

- On standard MCP clients, `update_baby` updates display units (and owners can also update shared baby name, birth date, or sex).
- On ChatGPT, `update_units` switches display units across all shared babies (`mL` or `oz`, `kg` or `lb`, `cm` or `in`) and cannot change baby name, birth date, or sex.

---

## Related Documentation

- Privacy matrix and access revocation: [`examples/privacy-and-scopes.md`](./privacy-and-scopes.md)
- Verified configs for 7 AI clients: [`examples/clients-quickstart.md`](./clients-quickstart.md)
- Official Nuzzle MCP reference:

https://nuzzle.mom/en/mcp
