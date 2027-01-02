#!/bin/bash
# Welcome screen with live numbers
c=$'\e[38;5;'; r=$'\e[0m'
echo; i=0; figlet -f slant "ZERO 2 W" | while IFS= read -r l; do printf '%s%sm%s%s\n' "$c" "$((45+i*36%180))" "$l" "$r"; i=$((i+1)); done
t=$(($(cat /sys/class/thermal/thermal_zone0/temp)/100))
read -r _ tot used _ < <(free -m | sed -n 2p)
printf '  %s214mTiny computer, four cores, no fan, no complaints.%s\n\n' "$c" "$r"
printf '  Chip   %s.%s C      Memory  %s of %s MB\n' "${t%?}" "${t: -1}" "$used" "$tot"
printf '  Card   %s used       Up      %s\n\n' "$(df -h / | awk 'NR==2{print $5}')" "$(uptime -p | sed 's/^up //')"
