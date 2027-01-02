#!/bin/bash
# ./run.sh long|short        draws the whole video in 5 second pieces, then joins them. Stop it whenever you like: it carries on where it was.
# ./run.sh test              draws 1 second from each kind of scene, to work out how long the whole thing will take
# Needs node, ffmpeg and @napi-rs/canvas (set CANVAS to its folder if node can't find it).
cd "$(dirname "$0")"; n=$1; Z=150; L=log-$n.csv; export NODE_OPTIONS="--max-old-space-size=160 --expose-gc"
exec 9>.lock; flock -n 9 || { echo "already running"; exit 1; }
temp(){ cat /sys/class/thermal/thermal_zone0/temp 2>/dev/null || echo 0; }
piece(){ # name, piece number, frames in a piece, folder
  local f=$4/$(printf %05d $2).mp4; [ -s "$f" ] && return 0
  local a=$(date +%s.%N); nice node render.js $1 piece $2 $3 "$f.part" && mv "$f.part" "$f" || { echo "piece $2 failed"; return 1; }
  echo "$2,$3,$(awk -v a=$a -v b=$(date +%s.%N) "BEGIN{printf \"%.2f\",b-a}"),$(temp),$(free -m | awk 'NR==2{print $7}'),$(date +%FT%T)" | tee -a $L; }
[ -f $L ] || echo "piece,frames,seconds,chip_millidegrees,free_mb,finished" > $L
if [ "$n" = test ]; then mkdir -p out/test; for p in ${P:-1 18 30 50 62 75 85 105 128 145 165 180 190 205 210 225 236 250 275 300}; do piece long $p 30 out/test || exit 1; done
  awk -F, 'NR>1{s+=$3;f+=$2}END{printf "%.1f frames a minute, about %.1f hours for the full video\n",f/s*60,9320/f*s/3600}' $L; exit; fi
mkdir -p out/$n; N=$(node -p "Math.round(require('./$n.json').dur*30)"); K=$(( (N+Z-1)/Z ))
for ((p=0;p<K;p++)); do piece $n $p $Z out/$n || piece $n $p $Z out/$n || exit 1; done
for ((p=0;p<K;p++)); do echo "file '$(printf %05d $p).mp4'"; done > out/$n/list.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i out/$n/list.txt -i $n.m4a -map 0:v -map 1:a -c copy -movflags +faststart out/zero-tour-$n.mp4
awk -F, 'NR>1{s+=$3;f+=$2;if($4>m)m=$4}END{printf "%d pictures in %.0f seconds (%d h %d min) of drawing and encoding. Hottest: %.1f C\n",f,s,s/3600,(s%3600)/60,m/1000}' $L | tee result-$n.txt
