#!/usr/bin/env bash
# Cuts the README highlights GIF (about 47 s, 800 px, ~7 MB) out of a rendered video.
#   ./scripts/readme-gif.sh out/acme-demo.mp4 ../docs/media/acme-demo.gif
# The trims below follow the scene lengths in src/Story.tsx; adjust them if you change those.
set -euo pipefail
IN="${1:-out/acme-demo.mp4}" OUT="${2:-../docs/media/acme-demo.gif}"
ffmpeg -v error -y -i "$IN" -filter_complex "\
[0:v]trim=start=10.5:end=15,setpts=PTS-STARTPTS[a];\
[0:v]trim=start=18.5:end=23,setpts=PTS-STARTPTS[b];\
[0:v]trim=start=28:end=33,setpts=(PTS-STARTPTS)/1.5[c];\
[0:v]trim=start=41:end=45.5,setpts=PTS-STARTPTS[d];\
[0:v]trim=start=47.5:end=53,setpts=PTS-STARTPTS[e];\
[0:v]trim=start=54.7:end=78.7,setpts=(PTS-STARTPTS)/1.4[g];\
[0:v]trim=start=82.7:end=88.7,setpts=PTS-STARTPTS[h];\
[a][b][c][d][e][g][h]concat=n=7:v=1:a=0,fps=12,scale=800:-1:flags=lanczos,split[x][y];\
[x]palettegen=max_colors=96:stats_mode=diff[p];[y][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle" "$OUT"
echo "wrote $OUT"
