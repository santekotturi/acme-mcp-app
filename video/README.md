# The story video

The video at the top of the main README, made with [Remotion](https://www.remotion.dev) (React, rendered frame by frame).
Everything in it is drawn in `src/Story.tsx`: no screen recordings, so you can change any word, number or color.

```bash
cd video
pnpm install --ignore-workspace
pnpm studio        # edit with a live preview
pnpm render        # → out/acme-demo.mp4 (1080p, about 97 s)
```

The scenes are listed at the bottom of `Story.tsx` (`SCENES`) with their lengths in frames (30 per second):
the hook ("running a startup has always been hard…"), the pre-AI admin dashboard, "an internal dashboard becomes a series of questions someone asked once", the CLI, artifact sprawl,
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

To refresh the README's GIF from a new render (needs ffmpeg), see the command in `scripts/readme-gif.sh`.
