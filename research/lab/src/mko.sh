cd /tmp/w/lab; python3 build.py; python3 - <<'P'
s=open('/tmp/w/lab/control-lab.html').read(); a="requestAnimationFrame(frame);\n</script>"; assert s.count(a)==1
open('/tmp/w/lab/sim_old.html','w').write(s.replace(a,open('/tmp/w/lab/sim_lives.js').read()+"</script>"))
P
