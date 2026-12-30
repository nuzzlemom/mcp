# Nuzzle MCP tools

Written by `bun scripts/connector-tool-docs.ts` from the schemas the server lists. Do not edit by hand.

- Server: `https://mcp.nuzzle.mom/mcp` (Streamable HTTP)
- Sign-in: OAuth with PKCE S256. A call without a valid token answers HTTP 401.
- Rate limit: 200 requests in 10 seconds for each IP address.
- Refusals and status handling: invalid arguments, missing permissions, or disallowed scopes answer `isError: true` with one plain sentence saying why and what to do. Write tools can also return structured non-error outcomes (`not_saved`, `not_deleted`, `already_saved`, or mixed per-record results in `log_records`) with a `reason` string.
- Babies: every tool except `list_babies` takes the animal label from `list_babies`, such as 🐻 Bear. Child names, birth dates and sex stay in Nuzzle.
- Muse: 15 tools are submitted. Every tool except `render_growth_chart`. Meta (Muse) receives no notes.

## Read

They change nothing.

### list_babies

List animal labels such as 🐻 Bear for readable babies, the caregiver's time zone, units, allowed categories, write access and any running sleep timer. Use when starting a Nuzzle conversation or before calling any other baby tracker tool. If the choice is unclear, ask the caregiver to choose a returned animal.

No input.

- Output: `time_zone`, `babies`
- Side effect: None. It only reads.
- Errors: None of its own. With no shared baby, the list is empty.
- Limits: Animal labels only: no name, birth date or sex.

### list_records

List saved baby care records newest first, filtered by category, date range, or words in notes and food names. Use when a parent asks for individual entries, the last feed (breastfeeding, bottle, formula, or pumping), last nap or bedtime, last wet or dirty diaper (pee or poop), potty sit, solid baby food tried, tummy time or play activity, tooth, growth measurement, or milestone, or before updating or deleting a record.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `baby` | string, up to 80 characters | yes | The exact animal label returned by list_babies, such as 🐻 Bear. |
| `query` | string | no | Words in notes and food names; every record when left out. |
| `kinds` | list: feed, sleep, diaper, potty, growth, teeth, solid, activity, milestone | no | Record kinds; every shared kind when left out. |
| `days` | integer, from 1 to 1100 | no | The last this many days, today included; 7 when left out. |
| `date` | string | no | One day, YYYY-MM-DD, instead of days; left out, days is used. |
| `limit` | integer, from 1 to 200 | no | At most this many records; 50 when left out. |

- Output: `baby`, `time_zone`, `from`, `to`, `records`, `more`
- Side effect: None. It only reads.
- Errors: The connection does not share this kind of data. Both date and days were given.
- Limits: Up to 200 records and 1,100 days in one call. Meta (Muse) gets no notes, and query does not search notes for it.

### get_day_summary

Get Nuzzle's daily counts and totals for one day or a multi-day span, optionally compared with the preceding period: feed count, total bottle milk (breast milk and formula), nursing duration, pumped volume, total sleep, longest sleep stretch, nap count, night wakings, wet/dirty/mixed diapers, and solid baby food entries. Use when a parent asks how much their baby ate or slept today, how many wet or poop diapers they had, or how today compares with yesterday.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `baby` | string, up to 80 characters | yes | The exact animal label returned by list_babies, such as 🐻 Bear. |
| `date` | string | no | One day, YYYY-MM-DD; today when left out. |
| `days` | integer, from 1 to 31 | no | Instead of date: the last this many days, day by day. |
| `compare` | boolean | no | True adds the same number of days just before, and the difference; false when left out. |

- Output: `baby`, `time_zone`, `period`, `before`, `difference`, `not_shared`
- Side effect: None. It only reads.
- Errors: The connection shares none of feeds, sleep, diapers or solids. Both date and days were given.
- Limits: Up to 31 days in one call.

### list_milestones

List age-matched developmental milestone checklists near the baby's age (movement, language, learning, and social skills) along with which milestones are already marked done. Use when a parent asks what milestones to watch for, what their baby has achieved, or needs a milestone ID before saving one with log_records.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `baby` | string, up to 80 characters | yes | The exact animal label returned by list_babies, such as 🐻 Bear. |

- Output: `baby`, `lists`
- Side effect: None. It only reads.
- Errors: Age-based results are off for the connection. The baby's profile has no usable birth date.
- Limits: Only checklists near the baby's age. It can show an approximate age.

### get_sleep_forecast

Estimate the baby's likely next nap or bedtime window and usual daily nap and night sleep schedule from their own last seven days of logged sleep. Use when a parent asks when their baby will likely nap next, asks about their wake window or bedtime, or wants their usual sleep rhythm (always share as a likely range, never a guarantee).

| Input | Type | Required | Meaning |
|---|---|---|---|
| `baby` | string, up to 80 characters | yes | The exact animal label returned by list_babies, such as 🐻 Bear. |

- Output: `baby`, `time_zone`, `next`, `usual`
- Side effect: None. It only reads.
- Errors: Age-based results are off. The family does not have Nuzzle Premium.
- Limits: Uses the last 7 days of sleep. A likely range, never a promise.

### get_insights

Get Nuzzle Insights daily averages for a calendar week or month across sleep (naps, night sleep, night wakings, longest stretch), feeds (nursing, formula or breast milk bottles, usual gap between feeds), and wet/dirty/mixed diapers, compared with the previous period when both have enough days. Use when a parent asks for weekly or monthly trends or whether sleep, feeding, or diaper patterns changed.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `baby` | string, up to 80 characters | yes | The exact animal label returned by list_babies, such as 🐻 Bear. |
| `period` | week, month | no | A calendar week (Monday to Sunday) or month, as Nuzzle Insights shows; week when left out. |
| `ago` | integer, from 0 to 52 | no | 0 the week or month holding today (default), 1 the one before. |

- Output: `baby`, `time_zone`, `period`, `previous_period`, `sleep`, `feeds`, `diapers`, `not_shared`
- Side effect: None. It only reads.
- Errors: The connection shares none of sleep, feeds or diapers. The family does not have Nuzzle Premium.
- Limits: One calendar week or month in one call, up to 52 periods back.

### list_reminders

List the baby's recurring weekly care reminders (time, weekdays, label, audience, and whether each reminder is on or muted for this person). Use when a parent asks what reminders or schedules are set in Nuzzle.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `baby` | string, up to 80 characters | yes | The exact animal label returned by list_babies, such as 🐻 Bear. |

- Output: `baby`, `reminders`
- Side effect: None. It only reads.
- Errors: The connection does not share this kind of data.
- Limits: Weekly reminders only.

### list_family

List the parents, partners, and caregivers who have access to the baby in Nuzzle, along with each person's role and per-tracker permissions. Use when a parent asks who shares the baby's log or needs a person handle before updating family access.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `baby` | string, up to 80 characters | yes | The exact animal label returned by list_babies, such as 🐻 Bear. |

- Output: `baby`, `people`
- Side effect: None. It only reads.
- Errors: The connection does not share this kind of data.
- Limits: Names and roles of adults with access. No email address.

### render_growth_chart

Read the baby's stored weight, length, and head circumference records from Nuzzle and render an inline raw growth chart over time (raw measurements only, no percentiles). Use when a parent asks to see, chart, graph, or visualize their baby's weight, height, length, or head growth trend.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `baby` | string, up to 80 characters | yes | The exact animal label returned by list_babies, such as 🐻 Bear. |
| `days` | integer, from 1 to 1100 | no | How many days of raw growth measurements to plot; 365 when left out. |

- Output: `baby`, `weight_unit`, `length_unit`, `measurements`
- Side effect: None. It only reads.
- Errors: The connection does not share this kind of data.
- Limits: Raw measurements, no percentiles. Listed only for assistants that show MCP Apps cards. Muse does not list it.

## Write

They work only when the parent allows logging on the connection page.

### log_records

Save 1 to 8 new baby care records at once: breastfeeding, bottle feeding (breast milk or formula), pumping, finished naps or night sleep, wet/dirty/mixed diapers (pee or poop), potty sits, weight/length/head growth measurements, teeth, solid baby foods, activities such as tummy time or reading, and developmental milestones. Use when a parent says something happened and wants it tracked in Nuzzle; for an ongoing sleep, use timer instead.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `baby` | string, up to 80 characters | yes | The exact animal label returned by list_babies, such as 🐻 Bear. |
| `records` | list of 1 to 8: object | yes | 1 to 8 records. |

Kinds (`?` marks an optional field):

- `feed`: `type` (nursing, bottle, pump); `side`? (left, right, both); `duration_min`? (number, to 1440); `amount`? (number); `unit`? (ml, oz); `milk`? (breast, formula); `at`? (date-time); `note`? (string, up to 140 characters)
- `diaper`: `type` (wet, dirty, mixed); `at`? (date-time)
- `sleep`: `type`? (nap, night); `started_at` (date-time); `ended_at` (date-time); `note`? (string, up to 140 characters)
- `potty`: `result` (pee, poop, mixed, nothing, accident); `place`? (potty, toilet); `at`? (date-time); `note`? (string, up to 140 characters)
- `growth`: `metric` (weight, height, head); `value` (number); `unit`? (g, kg, lb, oz, cm, mm, in); `date`? (string)
- `teeth`: `tooth` (A, B, C, D, E, F, G, H, I, J, K, L, M, N, O, P, Q, R, S, T); `date`? (string)
- `solid`: `food` (string, up to 60 characters); `portion`? (taste, spoons, meal); `at`? (date-time)
- `activity`: `activity` (tummy, book, bath, screen, skin, outdoor, music, massage); `duration_min`? (number, to 1440); `at`? (date-time)
- `milestone`: `milestone` (string, up to 20 characters); `answer`? (yes, unsure, not_yet); `date`? (string); `note`? (string, up to 140 characters)

- Output: `baby`, `time_zone`, `results`
- Side effect: Adds records. The same event logged within one minute of a saved one becomes one record and answers already_saved. Growth keeps one value for each measure and day: a new value for that day replaces the old one.
- Errors: The connection may read but not log. A time in the future, a value out of range or a kind that is not shared answers not_saved with a reason, and the other records in the call are still saved. Solids need a plan that includes them.
- Limits: 1 to 8 records in one call.

### update_record

Edit specific fields on one previously saved Nuzzle record (from list_records), such as correcting a bottle amount, nursing duration, diaper type, solid food portion, or nap start/end time, or ending a running sleep with ended_at. Use when a parent wants to fix or adjust an existing logged entry.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `baby` | string, up to 80 characters | yes | The exact animal label returned by list_babies, such as 🐻 Bear. |
| `record` | string | yes | A record from list_records. |
| `at` | date-time | no | Corrected time; unchanged when left out. |
| `started_at` | date-time | no | A sleep's corrected start; unchanged when left out. |
| `ended_at` | date-time | no | A sleep's corrected end; a running sleep ends here. Unchanged when left out. |
| `type` | nap, night, wet, dirty, mixed | no | A sleep's or a diaper's type; unchanged when left out. |
| `side` | left, right, both | no | Unchanged when left out. |
| `duration_min` | number, to 1440 | no | Unchanged when left out. |
| `amount` | number | no | Unchanged when left out. |
| `unit` | ml, oz, g, kg, lb, cm, mm, in | no | The unit of amount or value; the baby's own unit when left out. |
| `milk` | breast, formula | no | Unchanged when left out. |
| `result` | pee, poop, mixed, nothing, accident | no | Unchanged when left out. |
| `place` | potty, toilet | no | Unchanged when left out. |
| `value` | number | no | A growth value; unchanged when left out. |
| `date` | string | no | A growth, tooth or milestone day; unchanged when left out. |
| `portion` | taste, spoons, meal | no | Unchanged when left out. |
| `answer` | yes, unsure, not_yet | no | Unchanged when left out. |
| `note` | string, up to 140 characters | no | Unchanged when left out. |

- Output: `baby`, `time_zone`, `result`
- Side effect: Overwrites the given fields of one record.
- Errors: The connection may read but not log. The record handle is unknown. The field does not belong to that kind of record. Another growth value already stands on the new day.
- Limits: One record in one call. The kind of a record cannot change.

### timer

Start, pause, resume, or stop a live baby sleep timer for a daytime nap or bedtime night sleep; stopping saves the completed sleep record. Use when a parent says their baby just fell asleep, woke briefly during sleep, went back to sleep, or woke up from a nap or night sleep.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `baby` | string, up to 80 characters | yes | The exact animal label returned by list_babies, such as 🐻 Bear. |
| `kind` | sleep | no | sleep when left out. |
| `action` | start, pause, resume, stop | yes | start: fell asleep. pause: woke for a while. resume: back asleep. stop: woke up; saves the sleep. |
| `type` | nap, night | no | A started sleep's type; the baby's night hours decide when left out. |
| `at` | date-time | no | When it happened; now when left out. |

- Output: `baby`, `time_zone`, `status`, `running`, `paused`, `reason`, `record`, `type`, `started_at`, `ended_at`, `awake_since`
- Side effect: Starts, pauses, resumes or stops one live sleep. Stop saves the sleep as a record.
- Errors: The connection may read but not log. Sleep is not shared. No sleep is running, or one already is.
- Limits: Sleep only, one running sleep for each baby.

### update_reminder

Create, edit, mute, unmute, or delete a recurring weekly reminder for the baby (such as a feeding, pumping, or bedtime routine reminder). Use when a parent asks to add, change, silence, or remove a weekly Nuzzle reminder.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `baby` | string, up to 80 characters | yes | The exact animal label returned by list_babies, such as 🐻 Bear. |
| `reminder` | string | no | A reminder from list_reminders; a new one is made when left out. |
| `time` | string | no | HH:MM, 24 h. Needed for a new reminder; kept when left out. |
| `days` | list of 1 to 7: sun, mon, tue, wed, thu, fri, sat | no | The weekdays it rings on: every day for a new reminder when left out, kept on a change. |
| `label` | string, up to 100 characters | no | What the notification says. Needed for a new reminder; kept when left out. |
| `on` | boolean | no | false silences it for this person, true makes it ring for them again; given alone with reminder. |
| `delete` | boolean | no | true deletes the reminder; given alone with reminder. |

- Output: `baby`, `status`, `reminder`, `reason`
- Side effect: Creates, changes, mutes or deletes one weekly reminder. A newly created reminder uses audience: "me" and rings only on the connected caregiver's devices; editing an existing shared reminder keeps its existing audience.
- Errors: The connection may read but not log. The reminder handle is unknown. The label is empty or longer than 100 characters.
- Limits: One reminder in one call.

### update_units

Change this caregiver's measurement units for all babies. Use when switching milk volume, weight or length between metric and imperial units.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `baby` | string, up to 80 characters | yes | The exact animal label returned by list_babies, such as 🐻 Bear. |
| `volume` | ml, oz | no | This person's unit for milk, for every baby. |
| `weight` | kg, lb | no | This person's unit for weight, for every baby. |
| `length` | cm, in | no | This person's unit for length, for every baby. |

- Output: `baby`, `status`, `units`, `reason`
- Side effect: Changes the caller's own units for all of their babies, shared or not. Saved values do not change.
- Errors: The connection may read but not log. No unit was given.
- Limits: Volume, weight and length only.

## Sensitive write

They delete data or change who has access. They are classified as sensitive writes under Nuzzle policy, require logging to be allowed, and the assistant should confirm with the caregiver first. On the wire, update_record, update_reminder, update_units, delete_record, and update_family all carry destructiveHint: true.

### delete_record

Delete one previously saved Nuzzle record (from list_records) such as a duplicate or mistaken feed, nap, diaper, potty, solid food, growth, tooth, activity, or milestone entry. Use when a parent asks to remove a logged record.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `baby` | string, up to 80 characters | yes | The exact animal label returned by list_babies, such as 🐻 Bear. |
| `record` | string | yes | A record from list_records. |

- Output: `baby`, `time_zone`, `kind`, `status`, `reason`
- Side effect: Deletes one record for the whole family. It cannot be undone.
- Errors: The connection may read but not log. The record handle is unknown.
- Limits: One record in one call.

### update_family

Create a family invite link and code for a partner or caregiver, switch a caregiver between editor and viewer access, or remove a person from the family (owner only). Use when a parent asks to share Nuzzle with a co-parent, grandparent, or babysitter, change their permissions, or revoke access.

| Input | Type | Required | Meaning |
|---|---|---|---|
| `baby` | string, up to 80 characters | yes | The exact animal label returned by list_babies, such as 🐻 Bear. |
| `invite` | object: `access` (editor, viewer); `name`? (string, up to 40 characters) | no | Makes an invite code and link; given alone with baby. |
| `person` | string | no | A person from list_family, for access or remove. |
| `access` | editor, viewer | no | With person: their new access. |
| `remove` | boolean | no | true, with person: they leave the family and every child in it. Owner only. |

- Output: `baby`, `status`, `invite`, `person`, `removed`, `reason`
- Side effect: Creates a family invite link and code covering every shared, readable child in that baby's family (confirm the affected children with the caregiver first), changes one person's access, or removes one person from the family.
- Errors: The connection may read but not log. Only an owner, or a person the owner lets manage the family, may do this. The connected parent cannot change their own access. Viewer access needs Nuzzle Premium.
- Limits: One invite or one person in one call. Up to 10 new invites per family per hour. An editor invite, access change, or removal requires the connection to see every non-archived child in that family.
