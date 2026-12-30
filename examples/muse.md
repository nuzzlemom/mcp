# Meta Muse Setup Guide

Nuzzle's public Meta Muse listing is awaiting publication. This guide documents how Nuzzle connects to Meta Muse over the live OAuth 2.1 MCP server and how to ask for a summary card for Charm.

## Connection Summary

| Setting | Value |
| --- | --- |
| Remote MCP Endpoint | `https://mcp.nuzzle.mom/mcp` |
| Transport | Streamable HTTP |
| Authentication | OAuth 2.1 authorization code with PKCE S256 |
| Public Client ID | `nuzzle-muse` (no client secret) |
| Protected Resource Metadata | `https://mcp.nuzzle.mom/.well-known/oauth-protected-resource/mcp` |
| Authorization Server Metadata | `https://api.nuzzle.mom/.well-known/oauth-authorization-server/api/auth` |
| Allowed OAuth Scopes | `openid offline_access` only (`email`, `profile`, and OIDC UserInfo identity claims are rejected for Muse) |
| Tools Exposed to Muse | 0 tools to general users while awaiting publication; 15 tools to isolated provisioned reviewers (all core tools except `render_growth_chart`) |
| Free-text Notes | Never shared with Meta (Muse), and `list_records` does not search notes |
| Audience | Parents and caregivers aged 18 or over (or the local age of majority, if higher) |

See [`TOOLS.md`](../TOOLS.md) for the complete generated schema reference of every tool.

## Prerequisites

1. Install Nuzzle on iPhone or Android and sign in.
2. Turn on **Cloud Sync** for each baby you want to share and wait for the initial upload to finish. Local-only babies are never shared over MCP.
3. Confirm the family owner's per-baby AI-read switch is on (`Settings -> Privacy -> Nuzzle Chat`).

## Connect Nuzzle in Muse

1. Once Nuzzle's Muse listing is published, open **Connectors** in Muse, find Nuzzle, and start connecting.
2. Sign in with your Nuzzle account.
3. Pick which Cloud Synced babies to share, choose **Read only** or **Read and change** (first consent preselects **Read and change** when you can log for a reachable baby, and still requires explicit approval), choose which of the 8 grouped data switches to enable (Family starts off), and decide whether to enable age-based results (off by default).

## Privacy and Identity Limits

- **Animal code names:** Muse identifies each child with a stable animal label such as `🐻 Bear` or `🐰 Bunny`. You can type `🐻` or `Bear` in chat or voice. Saved profile names, exact birth dates, and sex stay in Nuzzle.
- **No parent email or profile claims:** Muse connections are restricted to `openid offline_access`. Requests for `email`, `profile`, or OIDC UserInfo identity claims are rejected.
- **No notes:** Unlike assistants that receive routine notes on shared records, Meta (Muse) receives no free-text notes at all, and `list_records` does not search notes for Muse.
- **Excluded categories:** Temperatures, medicines, allergic reactions, pregnancy records (kicks, contractions, blood sugar), doctor summary PDFs, emergency cards, and photos stay in Nuzzle.
- **Adults only:** Nuzzle in Muse is for parents and caregivers aged 18 or over (or the local age of majority, if higher). It is not made for children to use.
- **Availability and tool scope:** While Nuzzle's Muse listing awaits publication, general Muse users receive zero tools, isolated provisioned reviewers receive the 15 submitted tools, and Muse never receives `render_growth_chart`.
- **Plan parity for solids:** Solids records are free for families using app v1.1.4 or later; families only on older versions follow their stored plan rule.
- **Invites, reminders, and safety hints:**
  - `update_family` invitations cover every shared, readable child in that baby's family (confirm the affected children first; up to 10 new invites per family per hour).
  - Newly created reminders in `update_reminder` use `audience: "me"` and ring only on the connected caregiver's devices (use `"Remind me..."`).
  - `delete_record` and `update_family` are Nuzzle's two policy-classified sensitive writes. On the wire, `update_record`, `update_reminder`, `update_units`, `delete_record`, and `update_family` all carry `destructiveHint: true`.

## Voice Examples

- "Log a 120 ml bottle for 🐻 Bear at 3:10."
- "How many wet diapers today, and when was the last feed?"
- "Start a sleep timer."
- "How did she sleep this week compared with last week?"

When a choice between babies is unclear, ask the assistant to confirm which animal label to use.

## Charm Card Prompt

Charm uses your existing Muse connection; it does not need a separate listing or tool. Once Nuzzle is connected to Muse, send Muse this prompt to build a small summary card:

> Use Nuzzle to make a small HTML card for my Charm. Read list_babies, today's get_day_summary, and recent list_records for feeds and sleep. Show the animal, the last feed and its time, sleep (asleep since, or awake since) and today's diapers. Leave out anything Nuzzle did not return. At most 225 px tall, large text, your own theme colors, no buttons, and "As of" with the time at the bottom. Put the same facts in fallback_text as one short sentence I can hear. Give no advice about my baby's health.

## Manage or Revoke Access

You can change permissions or remove the connection anytime in the Nuzzle app under `Settings -> ChatGPT and Claude`, or on the web at:

https://mcp.nuzzle.mom/connect/account

While connected, Muse has ongoing access to the records you allow, including new entries, until you remove it. Removing the connection in Nuzzle deletes the grant, consent, and sign-in tokens immediately, so any subsequent call from Muse returns `401`. A valid OAuth revocation request from Muse also ends the matching grant and clears consent and tokens; disconnecting in Muse's settings may leave the connection listed in Nuzzle if Muse does not send an OAuth revocation request.

## Policies and Reference

- Muse overview:

https://nuzzle.mom/en/muse

- Privacy Policy:

https://nuzzle.mom/privacy

- Consumer Health Data Privacy Policy:

https://nuzzle.mom/consumer-health-data
