# The story video

The video at the top of the main README, made with [Remotion](https://www.remotion.dev) (React, rendered frame by frame).
Everything in it is drawn in `src/Story.tsx`: no screen recordings, so you can change any word, number or color.

```bash
cd video
pnpm install --ignore-workspace
pnpm studio        # edit with a live preview
pnpm render        # → out/acme-demo.mp4 (1080p, about 90 s)
```

The scenes are listed at the bottom of `Story.tsx` (`SCENES`) with their lengths in frames (30 per second):
title, the pre-AI admin dashboard, "a dashboard is a question someone asked once", the CLI, artifact sprawl,
"not generated, composed", the conversation that builds the dashboard, the timeline recap, and the end card.

Make it yours: rename ACME, swap the orders for your own domain, and change the components in the 2027 scene to the ones
your team actually has. The token numbers in it are illustrative; measure your own with the preview host
(`pnpm --filter @acme/mcp-server preview`).

To refresh the README's GIF from a new render (needs ffmpeg), see the command in `scripts/readme-gif.sh`.
