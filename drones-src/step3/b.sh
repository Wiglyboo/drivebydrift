cd /tmp/w/d3 && python3 six.py && node -e "
const s=require('fs').readFileSync('/tmp/w/d3/index.html','utf8');const m=s.match(/<script type=\"module\">([\s\S]*)<\/script>/)[1];require('fs').writeFileSync('/tmp/w/d3/chk.mjs',m)" && node --check chk.mjs && echo ok
