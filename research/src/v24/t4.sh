export H=/tmp/w/v24/final.html
cd /tmp/w/v23; (timeout 110 node a2.mjs > ../v24/r_a2.txt 2>&1 & timeout 115 node on2n.mjs B 7950 > ../v24/r_on2.txt 2>&1 & timeout 110 node tab.mjs > ../v24/r_tab.txt 2>&1 & wait)
cd ../v24; tail -c 1000 r_a2.txt; echo ---; grep -c "^B" r_on2.txt; grep -i "err" r_on2.txt|head -3; tail -1 r_on2.txt|cut -c1-200; echo ---; tail -8 r_tab.txt | cut -c1-300
