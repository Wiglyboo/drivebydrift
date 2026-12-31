#!/bin/sh
# The build scripts expect their files under /tmp/w. This puts them there (into empty folders only).
set -e; cd "$(dirname "$0")"; W=${1:-/tmp/w}; mkdir -p "$W"
put() { if [ -e "$W/$2" ]; then echo "$W/$2 exists, left alone"; else mkdir -p "$W/$2"; cp -r "$1/." "$W/$2/"; fi; }
for v in src/v*; do put "$v" "$(basename "$v")"; done
put arena/src/doors doors; put lab/src/twoguns lab2; put lab/src lab; put lab/src/hb hb; put src/v24/hb hb2; put lab/src/sheet sheet
echo "Ready in $W. Tests need: npm i playwright mqtt aedes ws mqtt-packet (in $W)"
