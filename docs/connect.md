# Connect your workspace

First complete the [deployment checklist](deploy.md). The GitHub link gets a coding agent the source. **The connector URL is the deployed HTTPS address ending in `/mcp`.** Give teammates [this handout](team.md) after replacing its example values, or generate a copy.

```sh
pnpm company team https://tools.example.org/mcp
```

Review `.data/team.md` and paste it into your internal wiki. It contains your company name, endpoint, sign-in steps, terminal commands and a read-only first prompt. Add your help channel and one question from your pilot.

## Admin setup

Use a test workspace and a low-privilege account first. A remote client must be able to reach your HTTPS endpoint and your identity provider. A laptop's localhost address only works with local clients. Ask security to review which business fields your AI provider may receive, including UI data. Only give the pilot group access.

### Claude

1. A workspace owner opens **Organization settings → Connectors → Add → Custom → Web**. Enter your endpoint, including `/mcp`, on standard HTTPS port 443. Allow access from Claude's network if you restrict ingress.
2. Check the name, select OAuth, and choose the registration method supported by your provider. For a pre-registered client, follow the redirect instructions in [Claude's remote connector guide](https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp).
3. Add the connector, allow the pilot group and have each teammate connect their own account. Avoid a shared credential for per-person access. For an individual account with custom connectors, use **Customize → Connectors → + Add → Add custom connector**.

### ChatGPT

1. On ChatGPT web, an authorized creator opens **Plugins → + → Add custom MCP server**. Supply the company name and HTTPS endpoint, choose OAuth, review the risk notice and create the plugin. If your workspace uses the earlier interface, open **Settings → Apps → Create**, configure OAuth, scan the tools and create the draft.
2. Review the discovered tools and permissions. Test the draft with a read-only account and check that it can retrieve the expected card and answer. Have an admin or owner publish it internally to the intended workspace or group. Review and refresh tools whenever registrations change.
3. Availability and creator permissions vary by plan and policy. See [OpenAI's workspace guide](https://help.openai.com/en/articles/12584461-connecting-custom-mcp-servers-in-chatgpt).

### Coding clients

The [team guide](team.md) contains copyable commands for [Claude Code](https://code.claude.com/docs/en/mcp) and [Codex](https://developers.openai.com/codex/mcp/). A terminal may show only text. Other clients need Streamable HTTP and a compatible OAuth flow. Card layout and interactive support depend on the client.

## Local development only

Run `pnpm dev` with the default settings. For Claude Code use `claude mcp add --transport http acme-local http://127.0.0.1:3950/mcp`. For Claude Desktop, build with `pnpm build` and merge this entry into `claude_desktop_config.json` (on macOS in `~/Library/Application Support/Claude/`). Use absolute paths, then restart the app.

```json
{
  "mcpServers": {
    "acme-local": {
      "command": "/absolute/path/to/pnpm",
      "args": ["--dir", "/absolute/path/to/acme-mcp-app/packages/mcp-server", "--silent", "stdio"],
      "env": { "ACME_ROLES": "sales" }
    }
  }
}
```

Ask “Which region led Q3 sales?” Expect West at $482,000 on sample data. Turn off local connections before trying the deployed one.

## Acceptance and recovery

- Ask `whoami` with two test users. Check their identities and roles. Confirm the authorized user sees the pilot tool, the other cannot discover or invoke it, and both can only see their own permitted records.
- If sign-in loops, compare the public URL, issuer (including trailing slash), redirect URI, access token audience and sign-in method with [auth.md](auth.md). A 401 usually means authentication failed. A tool denial after sign-in calls for checking roles and row access.
- Missing card? Verify the role and selected connection first. Open a new chat after refreshing the tools. Try the card in `pnpm preview`. A text-only host can still use the summary.
- To withdraw access, unpublish or unassign the app and revoke the user's access at your identity provider and business service. Existing JWTs may remain valid until expiry. For immediate restrictions, enforce live membership checks at your service.
