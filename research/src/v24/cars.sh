one(){ H=$PWD/${F:-all.html} K=$1 Z=$2 Y=$3 timeout 80 node lookc.mjs c_$1 ${V:-qf,qb} 2>&1 | grep -v "load ms\|calls" | head -5; }
declare -A Q=([Interceptor]="1 .8" [Scrapper]="1 1" [Rally]=".95 1" [Hearse]="1.1 1" [Camper]="1.05 1.2" [Hotrod]="1 .95" [Buggy]=".9 1.1" [Brute]="1.15 1.6" [Rig]="1.7 2" [Bus]="1.6 1.8" [Pickup]="1 1.1")
L=(${@:-Interceptor Scrapper Rally Hearse Camper Hotrod Buggy Brute Rig Bus})
for ((i=0;i<${#L[@]};i+=3)); do for k in ${L[@]:i:3}; do one $k ${Q[$k]} & done; wait; done
