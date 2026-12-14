#!/usr/bin/env bash
# Publish both README assets from a single Tutorial render. Keep the preview
# timestamps in sync with the ClaudeDemo and Clients sequences in src/tutorial/Tutorial.tsx.
set -euo pipefail
cd "$(dirname "$0")/.."
input="${1:-out/internal-tools.mp4}"
dest=../docs/media
frames=$(ffprobe -v error -select_streams v:0 -show_entries stream=nb_frames -of csv=p=0 "$input")
if [[ "$frames" != 3480 ]]; then
  echo "Expected the 116-second Tutorial at 30 fps. Check the render and preview timestamps." >&2
  exit 1
fi
mkdir -p "$dest"
tmp=$(mktemp -d "$dest/.tutorial.XXXXXX")
trap 'rm -rf "$tmp"' EXIT

# Keep the audio unchanged and optimize the 1080p copy for progressive playback.
ffmpeg -v error -i "$input" -map 0:v:0 -map 0:a:0 -c:v libx264 -preset slow -crf 24 \
  -pix_fmt yuv420p -movflags +faststart -c:a copy "$tmp/internal-tools.mp4"

# Show both roles, the component library and the custom connector on iOS.
ffmpeg -v error -ss 48.2 -t 55.4 -i "$input" -filter_complex "\
[0:v]fps=8,scale=704:-1:flags=lanczos,split[x][y];\
[x]palettegen=max_colors=192:stats_mode=full[p];[y][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle" \
  -loop 0 "$tmp/internal-tools.gif"

mv "$tmp/internal-tools.mp4" "$tmp/internal-tools.gif" "$dest/"
