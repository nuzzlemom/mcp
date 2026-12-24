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

1. Open the Nuzzle app on iPhone or Android and enable **Cloud Sync** on at least one baby profile. Local-only babies are never exposed over MCP.
2. Decide whether you want **Read-only** (8 read tools) or **Read & log** (15 tools: 8 read + 7 write) and which routine categories to enable.
3. Note on public directories: Nuzzle is live in ChatGPT (https://chatgpt.com/plugins/plugin_asdk_app_6b034b8239f481918cc7f3ea8276b44d) and in the public Claude connector directory (https://claude.ai/directory/nuzzle); the Gemini listing is awaiting publication. The verified custom-connector and config setups below connect directly to the live OAuth-protected endpoint `https://mcp.nuzzle.mom/mcp`.

---

## Client Matrix

| Client | Setup Surface / File | Remote Key | 7th Write Tool |
| --- | --- | --- | --- |
| Claude Desktop & claude.ai | Custom Connector UI | Remote URL | `update_baby` |
| Claude Mobile (iOS & Android) | Synced from Claude account | Remote URL (via web/Desktop) | `update_baby` |
| Claude Code CLI | `claude mcp add` | `--transport http` | `update_baby` |
| ChatGPT (Web, Desktop, Mobile) | Custom MCP server UI / `mcp.json` | Streamable HTTP + OAuth | `update_units` |
| Gemini CLI | `gemini extensions install` or `gemini mcp add` | `type: "http"` | `update_baby` |
| Cursor (Grok Build) | `.cursor/mcp.json` or `~/.cursor/mcp.json` | `url` | `update_baby` |
| VS Code (GitHub Copilot) | `.vscode/mcp.json` or user `mcp.json` | `servers` + `"type": "http"` + `url` | `update_baby` |
| Windsurf (Devin Desktop) | `~/.codeium/windsurf/mcp_config.json` or `~/.config/devin/mcp_config.json` | `serverUrl` | `update_baby` |
| Codex CLI | `~/.codex/config.toml` | `[mcp_servers.nuzzle]` + `url` | `update_baby` |

---

## 1. Claude Desktop, claude.ai, Claude Mobile, and Claude Code

### Claude Desktop and claude.ai

Claude Desktop and `claude.ai` connect natively to remote OAuth 2.1 MCP servers without `mcp-remote` or manual JSON edits:

1. Open **Customize -> Connectors** (or **Settings -> Connectors**).
2. Click **+ Add** and choose **Add custom connector**.
3. Name it `Nuzzle` and paste the remote server URL:
   `https://mcp.nuzzle.mom/mcp`
4. Click **Add**, then **Connect**.
5. Sign in with your Nuzzle account and choose which Cloud Synced babies, categories, profile visibility switches, and read/write permissions to grant.

### Claude Mobile (iOS and Android)

Claude mobile apps automatically sync custom connectors added to your Claude account (local stdio servers are not supported on mobile):

1. Add Nuzzle once as a custom connector on `claude.ai` or Claude Desktop using the steps above and complete OAuth sign-in.
2. Open the Claude iOS or Android app signed into the same Claude account, enable **Nuzzle** in your chat tools, and ask about feeds, sleep, or diapers on the go.

### Claude Code CLI

```bash
claude mcp add --transport http nuzzle https://mcp.nuzzle.mom/mcp
```

Then run `/mcp` inside Claude Code to launch the OAuth 2.1 browser sign-in flow and confirm the 15 tools are loaded.

---

## 2. ChatGPT (Web, Desktop, and Mobile)

1. Open ChatGPT on the web at:

https://chatgpt.com/plugins

   (Or open **Settings -> Apps & Connectors** with Developer Mode enabled if your workspace uses that layout.)
2. Click **+** and choose **Add custom MCP server**.
3. Enter `Nuzzle` as the name, set the remote URL to `https://mcp.nuzzle.mom/mcp`, select **Streamable HTTP** with **OAuth** authentication, and click **Create**.
4. Complete the Nuzzle OAuth sign-in prompt to choose babies, categories, and read/write permissions. Once installed on your ChatGPT account, Nuzzle is available across ChatGPT web, desktop, and mobile chats.

If your client imports a manifest file directly, use [`mcp.json`](../mcp.json) with OpenAI Dynamic Client Registration metadata:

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

**ChatGPT-specific behavior:**

- Child name, age, and sex are omitted from profile fields. Each child uses a parent-chosen animal alias (for example `🐻 Bear`, `🐰 Bunny`, `🐼 Panda`, `🐨 Koala`), so you can refer to your child as `🐻` or `Bear`.
- ChatGPT receives `update_units` as its 7th write tool instead of `update_baby`.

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

Start Gemini CLI, finish the browser OAuth 2.1 sign-in prompt (or run `/mcp auth nuzzle`), and run `/mcp` to verify that all 15 Nuzzle tools are connected.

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

## Verify Your Connection

After signing in, run this safe read-only prompt in your client:

```text
Call list_babies and summarize my connected child labels, time zone, units, allowed categories, whether write access is enabled, and if a sleep timer is running.
```

Expected behavior:
- Returns only babies with **Cloud Sync** enabled that you selected during OAuth sign-in.
- Never returns an exact birth date.
- Shows your exact allowed categories and read-only vs. read-and-log status.

---

## Troubleshooting

- **Empty baby list:** Open Nuzzle on iPhone or Android and confirm **Cloud Sync** is enabled for the baby profile, then reconnect or update your grant.
- **Write tool rejected:** Your connection is currently set to **Read-only**, or the target routine category is toggled off. Update permissions or reconnect via the account management page.
- **Need to reset or revoke OAuth tokens:** Remove the connection at:

https://mcp.nuzzle.mom/connect/account

  Or in the Nuzzle app under `Baby Profile -> Account -> Privacy -> Connected assistants`, then reconnect cleanly in your client.
- **Inspect live tool schemas:** View Nuzzle's live connector metadata and tool schemas on Glama:

https://glama.ai/mcp/connectors/io.github.nuzzlemom/mcp
