# Nuzzle MCP Parent Workflows and Prompt Cookbook

Copy-paste prompts for everyday baby care with Nuzzle's remote MCP server (`https://mcp.nuzzle.mom/mcp`).

- **Child labels:** Every client knows each child by an animal label, not by name. The prompts below use `🐻 Bear` and `🐰 Bunny`; replace them with the labels `list_babies` returns for you. You can type `🐻` or just `Bear`.
- **Permissions:** Read prompts (including viewing reminders with `list_reminders`) work in **Read only** mode. Logging, editing, deleting, timer, reminder-update (`update_reminder`), and unit prompts require **Read and change**, which lets the assistant add, edit, or delete permitted records and update reminders, measurement units, or family access within your account role and selected groups.
- **Data switches:** The consent page has 8 grouped data switches, not one per tracker: Feeding and pumping, Sleep, Diapers, Growth and teeth, Solids, Activities and milestones, Reminders, and Family. Turn on the groups each prompt lists. Caregiver permissions still apply per tracker.
- **Age-based results:** `list_milestones` and `get_sleep_forecast` also need the optional `age` setting, which is off by default. These results can reveal an approximate age. Sleep forecasts start at 2 months, use the previous 7 days, and need enough sleep history.
- **Not medical advice:** Nuzzle stores and counts your care records and does not validate assistant answers. Always consult a pediatrician for medical questions, and call emergency services in an emergency.

See [`examples/privacy-and-scopes.md`](./privacy-and-scopes.md) for what Nuzzle shares vs. excludes, and [`examples/clients-quickstart.md`](./clients-quickstart.md) to connect your AI client.

---

## 1. Night-Shift Handoffs

Use these prompts when parents swap shifts overnight or in the morning, or when a grandparent or babysitter takes over.

### Morning Shift Handoff (Overnight Recap)

**Tools used:** `list_babies`, `list_records`, `get_day_summary`\
**Required mode:** Read only (Feeding and pumping, Sleep, Diapers on)

```text
Give me a quick morning handoff for 🐻 Bear covering everything logged since 8:00 PM last night:
1. Logged sleep blocks since 8:00 PM (start and end times, and whether a sleep timer is running right now), plus yesterday's and today's calendar-day total sleep and night-waking counts from get_day_summary (list_records does not return individual wake-up timestamps or durations).
2. Every feed overnight with its exact time and type: recorded volume for each bottle, and side and duration for each nursing session, plus how long ago the last feed was.
3. All diaper changes overnight and when the last wet diaper happened.
Keep it short and scannable in bullet points, and do not guess a next-feed forecast because no MCP tool predicts feed times.
```

### Evening Handoff Before Night Shift Starts

**Tools used:** `list_babies`, `list_records`, `get_day_summary`, `get_sleep_forecast` (Premium)\
**Required mode:** Read only (Feeding and pumping, Sleep, Diapers, and `age` on)

```text
Summarize today for 🐻 Bear so I can take over the evening shift:
- Today's feed count, recorded bottle volume, nursing duration (listed separately from bottle volume), naps, and wet/dirty diapers.
- Time since the last feed and last nap wake-up.
- Any notes left on today's feed or sleep records.
- The next sleep window and usual sleep times from get_sleep_forecast, noting whether the next state is a nap, bedtime, asleep, or not ready yet.
```

### Caregiver Check-In (Grandparent or Babysitter)

**Tools used:** `list_babies`, `list_records`, `list_reminders`\
**Required mode:** Read only (Feeding and pumping, Sleep, Diapers, Reminders on; respects that caregiver's family permissions in Nuzzle)

```text
I am watching 🐻 Bear this afternoon. Check active care reminders, show the last 3 feeds, last nap, and last diaper change, and tell me if a sleep timer is currently active.
```

---

## 2. Twins and Multi-Child Feeding and Sleep Summaries

Nuzzle supports separate profiles for twins and siblings. Each child has a separate animal label (such as `🐻 Bear` and `🐰 Bunny`). Use it in every request to help keep entries apart.

### Side-by-Side Twins Daily Summary

**Tools used:** `list_babies`, `get_day_summary`\
**Required mode:** Read only (Feeding and pumping, Sleep, Diapers on, plus Solids if you want the solids count)

```text
Compare today's day summaries side by side for 🐻 Bear and 🐰 Bunny in a Markdown table:
- Feed count, with recorded bottle volume and nursing duration in separate rows
- Total sleep (naps and night combined) and nap count
- Wet, dirty, and mixed diaper counts
- Solids count (if shared)
Highlight any notable gap between the two so we do not miss a feed or change.
```

Shorter version:

```text
Compare today's feed count, recorded bottle volume, nursing duration, sleep, and diapers side by side for 🐻 Bear and 🐰 Bunny in a clean table, with bottle volume and nursing duration in separate rows, and check list_babies for any sleep timer started in the last 16 hours.
```

### Who Is Due Next for a Feed or Nap?

**Tools used:** `list_babies`, `list_records`, `get_sleep_forecast` (Premium)\
**Required mode:** Read only (Feeding and pumping, Sleep, and `age` on)

```text
Check both 🐻 Bear and 🐰 Bunny right now:
1. How long ago was each baby's last feed, and what was recorded: volume for a bottle, or side and duration for nursing?
2. Is either baby currently on a running sleep timer (check list_records as well if a timer could be older than 16 hours)?
3. What does get_sleep_forecast return right now for each baby (its next state and window, which may be a nap, bedtime, asleep, or not ready yet, plus usual sleep times when available)?
List whoever had the longest gap since a feed or has the soonest available sleep window first.
```

### Caregiver Roster and Twin Routine Reminders

**Tools used:** `list_babies`, `list_family`, `list_reminders`\
**Required mode:** Read only (Family, Reminders on; Family is off by default)

```text
For 🐻 Bear and 🐰 Bunny, list the people who have access to each child, with their caregiver role. Then show the weekly care reminders visible to me for each child that are currently on, grouped by day of the week.
```

---

## 3. Pediatrician Visit Prep Notes

Turn the last 7 or 14 days of routine records into a clear summary sheet before a well-child appointment.

> **Privacy note:** Dedicated temperature/fever logs, medicine logs, allergic reaction entries, pregnancy trackers, doctor summary PDFs, Emergency Info cards, and photos **never** leave Nuzzle over MCP. To share selected report sections, which can include temperature and medicine logs, export Nuzzle's free 7/14/30-day Doctor Summary PDF directly inside the Nuzzle app on iPhone or Android.

Doctor PDF reference:

https://nuzzle.mom/en/doctor-report

### 7-Day or 14-Day Routine Brief for Your Pediatrician

**Tools used:** `list_babies`, `get_day_summary`, `list_records`, `get_insights` (Premium), `list_milestones`\
**Required mode:** Read only (Feeding and pumping, Sleep, Diapers, Growth and teeth, Activities and milestones, and `age` on)

```text
Prepare a concise 14-day routine summary for 🐻 Bear ahead of our pediatrician checkup:
1. Daily average feed count, recorded bottle volume, nursing duration (listed separately from bottle volume), sleep duration, night wakings, and wet/dirty diapers.
2. Most recent weight, height, and head circumference entries from growth logs, plus any recent teeth entries.
3. Milestones currently marked done near 🐻 Bear's age and any upcoming ones to ask about.
4. Any patterns or sudden dips in daily totals over the last two weeks.
Format this as a printable checklist with 3 neutral questions I might ask our doctor. Do not give medical advice.
```

### Solids and New Foods Recap

**Tools used:** `list_records`\
**Required mode:** Read only (Solids on; free for families using app v1.1.4 or later, while families only on older versions follow their plan's rules)

```text
List all solid foods logged for 🐻 Bear over the past 30 days, grouped by food, with the date and portion of each entry (if a portion was logged). Keep the list factual so I can share it at our checkup.
```

---

## 4. Weekly Routine Trends and Milestones

Track gradual changes in sleep, feeding, and development without scrolling through dozens of individual entries.

### This Week vs. Last Week Routine Comparison

**Tools used:** `get_insights` (Premium), `get_day_summary`, `list_records`\
**Required mode:** Read only (Feeding and pumping, Sleep, Diapers on)

```text
Compare 🐻 Bear's weekly averages for this week against last week across sleep duration, feed frequency, recorded bottle volume, nursing duration (from the day summaries, listed separately from bottle volume), and diaper counts. Note which days were outliers. Then check the individual sleep records from both weeks and tell me whether naps are getting fewer and longer, or starting earlier or later.
```

### Monthly Routine Overview

**Tools used:** `get_insights` (Premium)\
**Required mode:** Read only (Feeding and pumping, Sleep, Diapers on)

```text
Pull the monthly daily averages for 🐻 Bear for this month and last month, and summarize how feeding frequency and total daily sleep changed month over month.
```

### Age-Appropriate Milestone Check-In

**Tools used:** `list_babies`, `list_milestones`\
**Required mode:** Read only (Activities and milestones, and `age` on)

```text
Check the CDC/AAP milestone checklist near 🐻 Bear's age. List what is already marked done and show the remaining items we can watch for during play this week.
```

*(Note: Nuzzle works out the age on its server and never shares the exact birth date, but the checklist can reveal an approximate age.)*

---

## 5. Safe Logging Confirmations (Write Workflows)

When **Read and change** is selected, Nuzzle exposes 7 write tools (`log_records`, `update_record`, `delete_record`, `timer`, `update_reminder`, `update_family`, and `update_units`). They are the same on every client.

Because AI assistants can mishear a time, unit, or twin's label, always ask the assistant to **preview changes and wait for your confirmation** before writing. Saved records appear in the Nuzzle app after it syncs, where you can review, edit, or delete them.

### Preview-Before-Save Batch Logging (1 to 8 Entries)

**Tools used:** `list_babies`, `list_records`, `log_records`\
**Required mode:** Read and change (Feeding and pumping, Sleep, Diapers on)

```text
I want to log a few missed entries for 🐻 Bear from this morning:
- 7:15 AM: 120 ml formula bottle
- 7:35 AM: wet and dirty diaper
- 8:45 AM to 9:50 AM: morning nap

First check 🐻 Bear's units and recent records to make sure none of these are duplicates. Show me the exact records you plan to save (baby, category, start/end time, amount) and wait for me to reply "yes" before calling log_records.
```

### Safe Sleep Timer Control

**Tools used:** `list_babies`, `list_records`, `timer`\
**Required mode:** Read and change (Sleep on)

```text
Check if 🐻 Bear already has a running sleep timer (use list_babies for timers started within the last 16 hours, and check list_records if an older open timer might exist).
- If no timer is running, ask me to confirm the start time and whether this is a nap or night sleep. Wait for my "yes" before calling timer to start it.
- If a timer is already running, tell me how long it has been running and ask whether I want to pause or stop it before making changes.
```

### Fix a Typo or Remove a Duplicate Entry

**Tools used:** `list_records`, `update_record`, `delete_record`\
**Required mode:** Read and change (Feeding and pumping on)

```text
Look at today's feeding logs for 🐻 Bear. I think I logged the 2:30 PM bottle twice, or entered 150 ml instead of 120 ml. Show me the matching record handles with their exact timestamps and amounts, and ask me which record handle to update or delete before changing anything.
```

### Create or Mute a Weekly Care Reminder

**Tools used:** `list_reminders`, `update_reminder`\
**Required mode:** Read and change (Reminders on)

```text
Show 🐻 Bear's current weekly reminders first. Then draft a new reminder that rings for me at 8:00 AM every day for "Vitamin D drops" (or mute the existing evening reminder for me), and wait for my "yes" before saving with update_reminder.
```

- A new reminder rings only for you, the person who connected the assistant.
- Muting a family reminder silences it only for you and does not mute it for other family members.
- Editing or deleting a family reminder changes it for the whole family, and your family access must allow it.

### Switch Display Units

**Tools used:** `list_babies`, `update_units`\
**Required mode:** Read and change

```text
Check our current display units via list_babies. Before changing anything, confirm what units you will set (for example: oz for milk, lb for weight, in for length) and wait for my confirmation.
```

- `update_units` changes your own display units (`mL` or `oz`, `kg` or `lb`, `cm` or `in`) for all your babies, including babies you did not share. It does not share those babies' logs.
- No MCP tool can change a baby's name, birth date, or sex. Do that in the Nuzzle app.

---

## Related Documentation

- Privacy matrix and access revocation: [`examples/privacy-and-scopes.md`](./privacy-and-scopes.md)
- Verified configs for 7 AI clients: [`examples/clients-quickstart.md`](./clients-quickstart.md)
- Official Nuzzle MCP reference:

https://nuzzle.mom/en/mcp
