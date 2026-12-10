# Connecting clients

| Client | Draws cards | Server it can use |
|---|---|---|
| claude.ai (web), Claude Desktop chat, Claude mobile | yes | a remote connector (https + OAuth) |
| Claude Desktop, local process | yes | `claude_desktop_config.json` (stdio, or a remote URL through `mcp-remote`) |
| Claude Code in a terminal | no, tools only | `claude mcp add` (http with a token, or local) |
| ChatGPT (developer mode connectors) | yes | a remote connector (https + OAuth) |
| Other MCP Apps hosts | yes | see their docs; the server is standard Streamable HTTP + MCP Apps |

Name the local and deployed servers differently (`acme-local`, `acme`) and turn one off while testing. They have the same
tool names, and a model with both picks one at random.

## Claude Code

```bash
# local server (pnpm dev), no sign-in
claude mcp add --transport http acme-local http://127.0.0.1:3950/mcp

# deployed, token mode
claude mcp add --transport http acme https://mcp.acme.example/mcp --header "Authorization: Bearer <token>"

# deployed, oidc mode: then run /mcp in Claude Code, pick acme, Authenticate
claude mcp add --transport http acme https://mcp.acme.example/mcp
```

Claude Code in a terminal calls the tools but draws no cards: you'll see the short note. Use `run_capability` style asks
there, or the CLI.

## Claude Desktop, local

Runs the server as a local process over stdio, as `ACME_USER` with `ACME_ROLES`. Edit
`~/Library/Application Support/Claude/claude_desktop_config.json` (macOS):

```json
{
  "mcpServers": {
    "acme-local": {
      "command": "pnpm",
      "args": ["--dir", "/path/to/acme-mcp-app/packages/mcp-server", "--silent", "stdio"],
      "env": { "ACME_USER": "you@acme.example", "ACME_ROLES": "admin" }
    }
  }
}
```

Run `pnpm build` first so the card HTML exists, then restart Claude Desktop.

To reach your HTTP dev server instead: `{"command": "npx", "args": ["-y", "mcp-remote", "http://127.0.0.1:3950/mcp", "--allow-http"]}`.

## claude.ai, Claude Desktop and mobile, as a connector

Needs the deployed server in `oidc` mode on public https ([deploy.md](deploy.md)).

1. **Settings → Connectors → Add custom connector.**
2. Name: `Acme`. URL: `https://mcp.acme.example/mcp`.
3. **Connect**, and sign in with your company account.

On Team and Enterprise plans an owner can add it once for the whole organization; people then switch it on. A connector
added on the web is also on Desktop and the phone.

## ChatGPT

In ChatGPT, turn on developer mode (Settings → Apps & Connectors → Advanced), then create a connector with the same URL
and OAuth. Workspace admins may need to allow custom connectors.

## Checking it works

Ask "which orders are late?" in a **new chat**. You should see the card, and Claude's reply should be one sentence, not a
table. If Claude answers in text instead:

- Make sure the connector is switched on for this chat (the tools menu in the composer).
- Start a new chat after any deploy that changes tools: clients keep the tool list they loaded.
- Check that the tool's first description line and `INSTRUCTIONS` name the words you typed.
