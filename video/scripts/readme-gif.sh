#!/usr/bin/env bash
# Cuts the README highlights GIF (about 50 s, 800 px, ~7 MB) out of a rendered video.
#   ./scripts/readme-gif.sh out/acme-demo.mp4 ../docs/media/acme-demo.gif
# The trims below follow the scene lengths in src/Story.tsx; adjust them if you change those.
set -euo pipefail
IN="${1:-out/acme-demo.mp4}" OUT="${2:-../docs/media/acme-demo.gif}"
ffmpeg -v error -y -i "$IN" -filter_complex "\
[0:v]trim=start=0.2:end=5.4,setpts=PTS-STARTPTS[z];\
[0:v]trim=start=12:end=16.5,setpts=PTS-STARTPTS[a];\
[0:v]trim=start=20:end=24.5,setpts=PTS-STARTPTS[b];\
[0:v]trim=start=29.5:end=34.5,setpts=(PTS-STARTPTS)/1.5[c];\
[0:v]trim=start=42.5:end=47,setpts=PTS-STARTPTS[d];\
[0:v]trim=start=49:end=54.5,setpts=PTS-STARTPTS[e];\
[0:v]trim=start=56.2:end=80.2,setpts=(PTS-STARTPTS)/1.4[g];\
[0:v]trim=start=84.2:end=90.2,setpts=PTS-STARTPTS[h];\
[z][a][b][c][d][e][g][h]concat=n=8:v=1:a=0,fps=12,scale=800:-1:flags=lanczos,split[x][y];\
[x]palettegen=max_colors=96:stats_mode=diff[p];[y][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle" "$OUT"
echo "wrote $OUT"
