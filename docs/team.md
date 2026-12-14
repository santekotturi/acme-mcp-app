# Use Acme in your AI app

Your team’s connector is **Acme**. Its address is `https://mcp.acme.example/mcp`. You only need your work account. Your team’s admin publishes the connection once. You sign in with your own permissions.

## Claude

1. Open **Customize → Connectors**. Find **Acme**, click **Connect** and sign in with your work account.
2. In a new chat, open **+ → Connectors** and enable **Acme**.
3. If you manage your own connectors and your organization permits it, choose **+ Add → Add custom connector** in Connectors. Paste the address above and choose OAuth. On a managed workspace, ask the owner if the connector is missing.

## ChatGPT on the web

1. Switch to your work workspace. Look for **Acme** under **Plugins** or **Apps**, depending on your workspace. Select the published connection and complete sign-in.
2. In a new chat, choose the plugin or app from the tools menu. If you only see an option to create a server, ask the workspace admin to publish or assign the existing one.

## On your iPhone

- **Claude** — Connect on the web first. Open Claude on iOS with the same work account and workspace. Enable **Acme** in a new chat and ask a question. Look for the interactive card in the conversation.
- **T3 Code with Codex** — If your team uses T3 Code, have the environment owner add **Acme** in **Settings → Tools**. Pair the iOS app with that environment, open a new Codex thread and sign in if prompted. Keep the agent session running while you use the card.

For the custom ChatGPT connection, use ChatGPT on the web. Individual tools and views depend on your workspace permissions.

## Other MCP clients

Choose **Remote MCP → Streamable HTTP**, paste `https://mcp.acme.example/mcp` and choose OAuth. If your client supports tools without interactive cards, ask for a short answer. You can also use the terminal.

**Claude Code**

```sh
claude mcp add --transport http acme-tools https://mcp.acme.example/mcp
```

Run `/mcp`, select the server and authenticate.

**Codex**

```sh
codex mcp add acme-tools --url https://mcp.acme.example/mcp
codex mcp login acme-tools
```

## Try it

> Use Acme’s whoami tool to check my work account. Then search for the operations I’m allowed to use and suggest three read-only questions. Don’t make any changes.

Check your account and roles. Try one of the suggested questions and compare the result with your normal report. Check the date range and currency. If your account is wrong, disconnect immediately and sign in again.

**Need help?** Send the app name, time, connector name and a description of the problem to your internal tools owner. Leave out credentials, customer data and screenshots of private records. If a tool disappears after a release, reconnect and start a new chat. Review any proposed change before approving it.
