# Connect your workspace

First complete the [deployment checklist](deploy.md). The GitHub link gets a coding agent the source. **The connector URL is the deployed HTTPS address ending in `/mcp`.** Give teammates [this handout](team.md) after replacing its example values, or generate a copy.

```sh
pnpm company team https://tools.example.org/mcp
```

Review `.data/team.md` and paste it into your internal wiki. It contains your company name, endpoint, sign-in steps, terminal commands and a read-only first prompt. Add your help channel and one question from your pilot.

## Where interactive cards work

The video shows a single remote server with several possible clients. Add it separately in the clients your team uses. The example URL is a placeholder. Use the HTTPS endpoint from your deployment. Each host controls presentation, and each workspace controls access.

| Client | Interactive support and setup |
| --- | --- |
| Claude | [Interactive connectors](https://support.claude.com/en/articles/13454812-use-interactive-connectors-in-claude) work on web, desktop, iOS and Android. Set up the [remote connector](https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp) on the web first. Use an inline card on the phone. The desktop side panel is a separate feature. |
| ChatGPT | [ChatGPT renders MCP Apps](https://developers.openai.com/plugins/build/chatgpt-ui). OpenAI documents [custom MCP server connections](https://help.openai.com/en/articles/12584461-connecting-custom-mcp-servers-in-chatgpt) on the web for eligible workspaces. Use ChatGPT web for this setup. |
| T3 Code with Codex | [T3 Code renders the card](https://github.com/pingdotgg/t3code/blob/main/docs/user/html-renders.md) on web, desktop and [mobile, including iOS](https://github.com/pingdotgg/t3code/blob/main/docs/user/README.md). Use an up-to-date T3 server and keep the agent session active. Codex runs the tools in this example. A standalone Codex client may provide only a text result. |
| VS Code with Copilot | [MCP Apps support is experimental](https://code.visualstudio.com/api/extension-guides/ai/mcp). [Add the server](https://code.visualstudio.com/docs/agent-customization/mcp-servers) in VS Code and try it in Copilot Chat. |

### Try the iPhone workflows

1. **Claude** — After connecting on the web, sign in on iOS with the same account and workspace. Enable the connector in a new conversation. On the sample catalog, ask “Use the sales tool to model West sales if San Francisco growth were zero.” Move the slider and check that the total changes. At 0% it should read $436k.
2. **T3 Code** — On the host, use [Settings → Tools](https://github.com/pingdotgg/t3code/blob/main/docs/user/tools.md) to add the MCP endpoint. Start a new Codex session, complete sign-in and [pair the iOS client to that environment](https://github.com/pingdotgg/t3code/blob/main/docs/user/remote-access.md). In the active thread, ask “Which Portland accounts haven’t reordered in Q3? Show the sales app.” Select accounts in the inline result. The sample only prepares drafts.

These checks use the demo catalog with a sales role. For a company deployment, substitute an authorized report and known answer. The video uses simulated phone screens. To verify your particular app and workspace, run the checks on the target device. Local preview at phone width checks layout only.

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
