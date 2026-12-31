cd /tmp/w/v18 && python3 patch.py && awk '/<script type="module">/{f=1;next}/<\/script>/{f=0}f' index.html > chk.mjs && node --check chk.mjs && echo syntax fine
