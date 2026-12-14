#!/usr/bin/env bash
# Cuts the README highlights GIF (about 60 s, 800 px) out of a rendered video.
#   ./scripts/readme-gif.sh out/acme-demo.mp4 ../docs/media/acme-demo.gif
# The trims below follow the scene lengths in src/Story.tsx; adjust them if you change those.
set -euo pipefail
IN="${1:-out/acme-demo.mp4}" OUT="${2:-../docs/media/acme-demo.gif}"
ffmpeg -v error -y -i "$IN" -filter_complex "\
[0:v]trim=start=0:end=14.4,setpts=PTS-STARTPTS[z];\
[0:v]trim=start=21:end=25.5,setpts=PTS-STARTPTS[a];\
[0:v]trim=start=29:end=33.5,setpts=PTS-STARTPTS[b];\
[0:v]trim=start=38.5:end=43.5,setpts=(PTS-STARTPTS)/1.5[c];\
[0:v]trim=start=51.5:end=56,setpts=PTS-STARTPTS[d];\
[0:v]trim=start=58:end=63.5,setpts=PTS-STARTPTS[e];\
[0:v]trim=start=65.2:end=89.2,setpts=(PTS-STARTPTS)/1.4[g];\
[0:v]trim=start=93.2:end=99.2,setpts=PTS-STARTPTS[h];\
[z][a][b][c][d][e][g][h]concat=n=8:v=1:a=0,fps=12,scale=800:-1:flags=lanczos,split[x][y];\
[x]palettegen=max_colors=96:stats_mode=diff[p];[y][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle" "$OUT"
echo "wrote $OUT"
