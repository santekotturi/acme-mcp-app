---
name: sales-brief
description: Explore the MCP App starter’s sample Q3 2026 sales, West growth scenarios and Portland follow-ups. Use for the Acme demo only, never for real company figures or sending messages.
---

# Sales brief

Use the connected demo server’s `sales_regions` tool with `quarter` set to `2026-Q3`. If the host prefixes tool names, pick the matching tool on that server. If unavailable, say the demo connector or sales access is missing. Do not invent figures or bypass the sales role.

Match the question to a `focus` value. Keep the default components unless the user wants a particular combination.

| Question | focus | What opens |
| --- | --- | --- |
| How are sales looking this quarter? | regions | Summary with Explore, then regional ranking |
| How fast did the West grow? | growth | Metrics and trend |
| What drove West growth? | cities | Map, mix, table and insight |
| What if San Francisco stops growing? | scenario | Growth simulator |
| Which cities need attention? | attention | Heatmap |
| Which Portland accounts haven't reordered? | accounts | Customer list |
| Draft follow-ups for the top five | drafts | Local draft editor |

For a scenario with context, call `sales_regions` with `{"quarter":"2026-Q3","focus":"scenario","blocks":["insight","simulator"]}`. Use only block names from the tool schema. A request for a different period or territory may exceed this sample’s coverage.

Identify the numbers as sample data. Answer from the returned summary and distinguish scenarios from actual sales. The host handles the interactive view. Do not open the UI resource as a link or generate replacement HTML. If the host only shows text, provide the summary and explain how to try the card in the starter’s local preview. Drafts and approvals are local to the demo. No email is sent.
