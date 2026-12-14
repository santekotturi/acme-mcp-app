# Company integration worksheet

Copy this into your private project. Fill in one row for each repeated question and give your agent the paths to existing service definitions. Use synthetic examples only.

| Question | Existing source and owner | Allowed roles and scope | Presentation | Verification |
|---|---|---|---|---|
| Which region leads Q3? | Finance reporting service, net revenue endpoint | Sales, own organization | Ranked USD report → city details | Test org A, West $482,000. Org B must see none of A. |
| How many tickets are open? | Support service, count method | Support, assigned queues | Plain read | Empty queue returns zero |
| Close this ticket | Support service, close workflow | Support lead, assigned queue | Preview and confirm | Stale ticket rejected. Duplicate approval has no effect. |

For each row record the following.

- **Definition** — how the team already calculates this, units, rounding, timezone, date boundaries and exclusions.
- **Inputs** — allowed filters, required fields, defaults, row and time limits.
- **Access** — identity provider claim, resource authorization, approved fields for the model and for the card, escalation owner.
- **Failure behavior** — empty, delayed, partial and unavailable data. For writes include approval, audit, retry and rollback policy.
- **Acceptance** — the exact prompt, independent expected answer, two different permissions and a staging test account.

## Copy into your coding agent

> Read AGENTS.md and this worksheet. Trace the first question to the existing business function and permission check. Show the relevant paths. Build a single read-only vertical slice using the generator and fake test records. Keep the real connector unpublished while we verify the answer. Run the tests and give me the preview link, remaining configuration names and a short pilot checklist. Ask for missing business decisions only. Never request a secret in chat.
