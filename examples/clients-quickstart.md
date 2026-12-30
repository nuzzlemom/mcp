# MCP Clients Quickstart

Verified configurations to connect Nuzzle's remote MCP server to Claude, ChatGPT, Gemini CLI, Cursor, VS Code, Windsurf, and Codex.

---

## Shared Endpoint and Prerequisites

| Setting | Value |
| --- | --- |
| Remote MCP Endpoint | `https://mcp.nuzzle.mom/mcp` |
| Transport | Streamable HTTP |
| Authentication | OAuth 2.1 with PKCE (Dynamic Client Registration + Client ID Metadata Documents) |
| Protected Resource Metadata (RFC 9728) | `https://mcp.nuzzle.mom/.well-known/oauth-protected-resource/mcp` |
| Authorization Server Metadata (RFC 8414) | `https://api.nuzzle.mom/.well-known/oauth-authorization-server/api/auth` |
| Dynamic Client Registration (RFC 7591) | `https://api.nuzzle.mom/api/auth/oauth2/register` |
| Manage or Revoke Connections | `https://mcp.nuzzle.mom/connect/account` |

**Before you connect:**

1. Open the Nuzzle app on iPhone or Android and enable **Cloud Sync** on at least one baby profile. Local-only babies are never exposed over MCP. The family owner's AI-read switch for that baby (`Settings -> Privacy -> Nuzzle Chat`) must be on too.
2. Decide whether you want **Read only** (8 core read tools) or **Read and change** (15 core tools: 8 read + 7 write), and which of the 8 grouped data switches to turn on: Feeding and pumping, Sleep, Diapers, Growth and teeth, Solids, Activities and milestones, Reminders, and Family. Each switch covers its whole group, not one tracker. **Read and change** lets the assistant add, edit, or delete permitted records and update reminders, measurement units, or family access within your account role and selected groups. Either mode can also use `render_growth_chart` when MCP Apps UI is enabled and growth is shared.
3. Note on public directories: Nuzzle is live in ChatGPT (https://chatgpt.com/plugins/plugin_asdk_app_6b034b8239f481918cc7f3ea8276b44d) and in the public Claude connector directory (https://claude.ai/directory/nuzzle); the Gemini and Meta Muse listings are awaiting publication. The verified custom-connector and config setups below connect directly to the live OAuth-protected endpoint `https://mcp.nuzzle.mom/mcp`.

---

## Client Matrix

Approved and custom/unlisted clients get the same 15 core tools (8 read + 7 write), plus `render_growth_chart` when MCP Apps UI is enabled (16 tools listed). Pending official directories (Gemini and Meta Muse) expose zero tools to general users until published; isolated Muse reviewers receive the 15 non-widget tools, and Muse never receives `render_growth_chart`. Only the setup differs.

| Client | Setup Surface / File | Remote Key |
| --- | --- | --- |
| Claude Desktop & claude.ai | Custom Connector UI | Remote URL |
| Claude Mobile (iOS & Android) | Synced from Claude account | Remote URL (via web/Desktop) |
| Claude Code CLI | `claude mcp add` | `--transport http` |
| ChatGPT (Web, Desktop, Mobile) | Custom MCP server UI / `mcp.json` | Streamable HTTP + OAuth |
| Gemini CLI | `gemini extensions install` or `gemini mcp add` | `type: "http"` |
| Cursor (Grok Build) | `.cursor/mcp.json` or `~/.cursor/mcp.json` | `url` |
| VS Code (GitHub Copilot) | `.vscode/mcp.json` or user `mcp.json` | `servers` + `"type": "http"` + `url` |
| Windsurf (Devin Desktop) | `~/.codeium/windsurf/mcp_config.json` or `~/.config/devin/mcp_config.json` | `serverUrl` |
| Codex CLI | `~/.codex/config.toml` | `[mcp_servers.nuzzle]` + `url` |
| Meta Muse (awaiting publication) | Muse Connectors UI (public PKCE client `nuzzle-muse`) | Streamable HTTP + OAuth (`openid offline_access`) |

---

## 1. Claude Desktop, claude.ai, Claude Mobile, and Claude Code

### Claude Desktop and claude.ai

Claude Desktop and `claude.ai` connect natively to remote OAuth 2.1 MCP servers without `mcp-remote` or manual JSON edits:

1. Open **Customize -> Connectors** (or **Settings -> Connectors**).
2. Click **+ Add** and choose **Add custom connector**.
3. Name it `Nuzzle` and paste the remote server URL:
   `https://mcp.nuzzle.mom/mcp`
4. Click **Add**, then **Connect**.
5. Sign in with your Nuzzle account and choose which Cloud Synced babies, categories, and read/write permissions to grant, and whether to turn on age-based results (off by default).

### Claude Mobile (iOS and Android)

Claude mobile apps automatically sync custom connectors added to your Claude account (local stdio servers are not supported on mobile):

1. Add Nuzzle once as a custom connector on `claude.ai` or Claude Desktop using the steps above and complete OAuth sign-in.
2. Open the Claude iOS or Android app signed into the same Claude account, enable **Nuzzle** in your chat tools, and ask about feeds, sleep, or diapers on the go.

### Claude Code CLI

```bash
claude mcp add --transport http nuzzle https://mcp.nuzzle.mom/mcp
```

Then run `/mcp` inside Claude Code to launch the OAuth 2.1 browser sign-in flow and confirm the 15 core tools are loaded (16 tools are listed when `render_growth_chart` is enabled).

---

## 2. ChatGPT (Web, Desktop, and Mobile)

1. Open ChatGPT on the web at:

https://chatgpt.com/plugins

   (Or open **Settings -> Apps & Connectors** with Developer Mode enabled if your workspace uses that layout.)
2. Click **+** and choose **Add custom MCP server**.
3. Enter `Nuzzle` as the name, set the remote URL to `https://mcp.nuzzle.mom/mcp`, select **Streamable HTTP** with **OAuth** authentication, and click **Create**.
4. Complete the Nuzzle OAuth sign-in prompt to choose babies, categories, and read/write permissions. Once installed on your ChatGPT account, Nuzzle is available across ChatGPT web, desktop, and mobile chats.

If your client imports a manifest file directly, use [`mcp.json`](../mcp.json) with OpenAI (ChatGPT) Dynamic Client Registration metadata:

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

ChatGPT gets the same tools, animal labels, and privacy limits as every other client.

---

## 3. Gemini CLI

Install the official Nuzzle Gemini CLI extension directly from this repository (`gemini-extension.json` configures Streamable HTTP at `https://mcp.nuzzle.mom/mcp` with automatic OAuth 2.1 discovery):

```bash
gemini extensions install https://github.com/nuzzlemom/mcp
```

Or register the remote server directly without installing the extension:

```bash
gemini mcp add --transport http nuzzle https://mcp.nuzzle.mom/mcp
```

Start Gemini CLI, finish the browser OAuth 2.1 sign-in prompt (or run `/mcp auth nuzzle`), and run `/mcp` to verify that the 15 core Nuzzle tools are connected (16 tools are listed when `render_growth_chart` is enabled).

---

## 4. Cursor (Grok Build)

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

---

## 5. VS Code (GitHub Copilot)

Add Nuzzle to `.vscode/mcp.json` (workspace) or your VS Code user `mcp.json`. VS Code uses the top-level key `servers` (not `mcpServers`) and `"type": "http"`:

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

Click **Start** above the `nuzzle` entry in `mcp.json` and complete the OAuth 2.1 browser sign-in flow when prompted.

---

## 6. Windsurf (Devin Desktop)

Open the Cascade panel, click the `...` menu, and select **Open MCP config file** (typically `~/.codeium/windsurf/mcp_config.json` or `~/.config/devin/mcp_config.json`). Windsurf uses `serverUrl` for remote Streamable HTTP endpoints:

```json
{
  "mcpServers": {
    "nuzzle": {
      "serverUrl": "https://mcp.nuzzle.mom/mcp"
    }
  }
}
```

Save the file, refresh MCP servers in Cascade, and complete the Nuzzle OAuth 2.1 sign-in prompt.

---

## 7. Codex CLI

Add Nuzzle to `~/.codex/config.toml`:

```toml
[mcp_servers.nuzzle]
url = "https://mcp.nuzzle.mom/mcp"
```

Start Codex CLI and complete the browser OAuth 2.1 flow when prompted.

---

## 8. Meta Muse (Awaiting Publication)

Nuzzle's public Meta Muse listing is awaiting publication. While pending, general Muse users receive zero tools; isolated provisioned reviewers receive the 15 non-widget tools (no `render_growth_chart`). Meta Muse uses the same remote endpoint (`https://mcp.nuzzle.mom/mcp`) with public PKCE S256 client `nuzzle-muse`, restricts OAuth scopes to `openid offline_access` only (rejecting `email`, `profile`, and OIDC UserInfo identity claims), and receives no free-text notes. See [`./muse.md`](./muse.md) for setup details, voice examples, and the Charm card prompt.

---

## Verify Your Connection

After signing in, run this safe prompt, which only reads data:

```text
Call list_babies and summarize my connected child labels, time zone, units, the shares and can_log summaries for each child, and if a sleep timer started within the last 16 hours is running (use list_records to check older open timers). Treat shares and can_log as connection-level settings, not proof that I can see every tracker or write every record.
```

Expected behavior:
- Returns only babies selected for this connection that have **Cloud Sync** on, the owner's AI-read switch on, and your family access still in place.
- Labels each child with an animal such as `🐻 Bear` or `🐰 Bunny`, on every client. You can type `🐻` or `Bear`.
- Never returns your child's saved profile name, exact birth date, or sex.
- Shows `shares` for each baby: a connection-level summary of record kinds, not a guarantee of access to every individual tracker. Caregiver permissions still apply per tracker, so `feed` can appear when you can see only some feeding trackers. Reminders, Family, and the `age` setting are not in this list.
- Shows `can_log` for each baby: a connection-level summary of the write setting and your family access, not permission to write every record. It can be `false` on a **Read and change** connection. Family-management or reminder write access alone can make it `true`, even when no baby tracker is writable for you.

---

## Troubleshooting

- **Empty baby list:** Open Nuzzle on iPhone or Android and confirm **Cloud Sync** is enabled for the baby profile. Also check that the family owner's AI-read switch is on for that baby (`Settings -> Privacy -> Nuzzle Chat`; the per-baby switches show while Nuzzle Chat is on), that you still have family access to the baby, and that the baby is selected for this connection.
- **Write tool rejected:** Your connection may be set to **Read only**, the data switch for that group may be off, or your own family access may not allow that change (this can happen even when `can_log` is `true`). Update the connection on the account management page, or ask a family manager to change your access in the Nuzzle app.
- **Milestones or sleep forecast refused:** `list_milestones` and `get_sleep_forecast` need the optional `age` setting, which is off by default. Turn it on for the connection. Sleep forecasts also require Premium. They start at 2 months, use the previous 7 days, and need enough sleep history, so a younger baby or a new log gets no predicted window yet.
- **Need to reset or revoke OAuth tokens:** Remove the connection at:

https://mcp.nuzzle.mom/connect/account

  Or in the Nuzzle app under `Settings -> ChatGPT and Claude`, then reconnect cleanly in your client.
- **Inspect live tool schemas:** View Nuzzle's live connector metadata and tool schemas on Glama:

https://glama.ai/mcp/connectors/io.github.nuzzlemom/mcp
