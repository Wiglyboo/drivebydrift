cd /tmp/w/v11 &&  python3 patch.py 2>&1 | tail -1 ; awk '/<script type="module">/{f=1;next}/<\/script>/{f=0}f' index.html > chk.mjs && node --check chk.mjs && echo syntax fine
