# The story video

Two editable [Remotion](https://www.remotion.dev) cuts share this project. Both use animated React components.

## README tutorial

`Tutorial` is a 138-second concept walkthrough. The dashboards, Claude Code session, Claude side panel, connector setup and iPhone views are animations with illustrative Q3 sales data. The starter includes the sales ranking, city drill-down, scenario model and draft review alongside the late-orders card.
The conflicting artifact totals are intentional. The tutorial then uses a single dataset throughout.

```bash
cd video
pnpm install --ignore-workspace
pnpm render:readme     # builds the score, renders Tutorial and refreshes both README assets
```

The README uses [the 138-second MP4](../docs/media/internal-tools.mp4?raw=1) and a [65-second preview](../docs/media/internal-tools.gif) of the workflows and client examples. The export needs FFmpeg and ffprobe. Commit both files together after updating the video.

To export only the master, run `pnpm render:tutorial`. To regenerate the README files from an existing master, run `bash scripts/readme-media.sh out/internal-tools.mp4` from this directory. Adjust the frame count and preview timestamps in the script if the tutorial timing changes.

For Studio, run `pnpm score` once before `pnpm studio`, then select `Tutorial`. The score script synthesizes
the stereo music and sound effects locally in `public/tutorial.wav`. Regenerate the track after changing cues.

- Edit scene order and durations in `src/tutorial/Tutorial.tsx` and matching sound cues in `scripts/score.mjs`.
- Adjust type, colors, camera helpers and the animated wireframe in `src/tutorial/Design.tsx`.
- Edit the opening in `src/tutorial/Opening.tsx` and `src/tutorial/Dashboard.tsx` and step 1 in `src/tutorial/McpBuild.tsx`.
- At 0:38 the example SQL illustrates a company metric. The starter uses fixtures. The tool definition links the UI bundle, the [sales brief skill](../skills/sales-brief/SKILL.md) guides the choice of arguments and the host passes the result into the app. The skill and tool excerpts are condensed for the animation.
- Steps 2–3 in `src/tutorial/ClaudeDemo.tsx` run from 0:58 to 1:48. The CEO opens an inline card, inspects the West, models flat San Francisco sales and saves a board summary. At 1:22 Sales Ops investigates Portland and reviews five sample drafts. At 1:40 the components come together in two layouts.
  The side panel illustrates one host layout. The host controls card placement.
  The charts in `src/tutorial/SalesBlocks.tsx`, the mobile scene and the working starter share [one monthly sample](../packages/core/src/capabilities/salesData.ts) through `src/tutorial/sales.ts`. Keep the repository structure when rendering.
- At 1:48, `src/tutorial/Tokens.tsx` compares [raw CLI output and the MCP App](../docs/lessons.md#reproduce-the-video-comparison). The CLI scene and this comparison share `src/tutorial/tokens.json`. If you change the data or example replies, regenerate the snapshot from the repo root with `pnpm --silent tokens > video/src/tutorial/tokens.json` and update the published figures before rendering.
- At 1:58, `src/tutorial/Clients.tsx` illustrates a custom HTTPS connector. At 2:02 Claude and T3 Code show interactive cards on iPhone. These are animated examples with a placeholder URL. See [client support and setup](../docs/connect.md#where-interactive-cards-work) before adapting the scene.
- The closing animation in `src/tutorial/Build.tsx` invites viewers to give their agent the repository link at 2:12.
  If you fork the starter, update the URL in `AgentSetup` before rendering.

## Original timeline

The earlier cut remains available as the `Story` composition in `src/Story.tsx`. Rendering it leaves the README assets unchanged.

```bash
cd video
pnpm install --ignore-workspace
pnpm studio        # edit with a live preview
pnpm render        # → out/acme-demo.mp4 (1080p, about 106 s)
```

The scenes are listed at the bottom of `Story.tsx` (`SCENES`) with their lengths in frames (30 per second):
the hook ("Internal tools were always a mess. AI made 100x the mess."), the pre-AI admin dashboard, "an internal dashboard becomes a series of questions someone asked once", the CLI, artifact sprawl,
"not generated, composed", the conversation that builds the dashboard, the timeline recap, and the end card.

Make it yours: rename ACME, swap the orders for your own domain, and change the components in the 2027 scene to the ones
your team actually has. The token numbers in it are illustrative; measure your own with the preview host
(`pnpm --filter @acme/mcp-server preview`).

## The house style (`src/brand/`)

The look is a kit you can reuse for any video, not something baked into this story:

- `tokens.ts`: every colour (`ink` for the dark stage, `hue` for accents), the plate gradients (`dusk` is the signature,
  `ember` and `aurora` give contrast between acts), the window fill and the syntax palette.
- `components.tsx`: `<Plate>` (the gradient frame a hero object sits on), `<Window>` (traffic lights, centred title, deep
  purple body) and `<Code>` (syntax colouring with a `chars` prop to type it out and `highlight` to light lines).
- `pnpm still:brand` renders the kit on one sheet (`out/brand-sheet.png`).

Rules of thumb: one plate per scene, on the thing you want people to look at. Old or bad things stay grey (the pre-AI
admin has no plate on purpose). The plate gradient also fills the one line of text per scene that should glow
(`plateText`).
