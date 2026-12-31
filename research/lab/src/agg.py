import json,sys
R=[r for f in sys.argv[1:] for r in json.load(open(f))]; n=len(R); K=list(R[0]['cars']); T=[r['seconds'] for r in R]; print(n,'fights, mean sec',round(sum(T)/n),min(T),max(T))
m=lambda k,f:sum(f(r['cars'][k]) for r in R)/n
for k in sorted(K,key=lambda k:m(k,lambda v:v['place'])):
  print('%-12s place %.1f win %3d%% k %.1f gun %4d ram %4d shv %3d taken %4d blk %3d acc %3d%% mv %2d dist %2d life %3d hot %2d%% slow %2d%%'%(k,m(k,lambda v:v['place']),100*m(k,lambda v:v['place']==1),m(k,lambda v:v['kills']),m(k,lambda v:v['gun']),m(k,lambda v:v['ram']),m(k,lambda v:v['shove']),m(k,lambda v:v['taken']),m(k,lambda v:v['blocked']),100*sum(r['cars'][k]['hits'] for r in R)/sum(r['cars'][k]['shots'] for r in R),m(k,lambda v:v['moves']),m(k,lambda v:v['dist']/v['life']),m(k,lambda v:v['life']),100*m(k,lambda v:v['hot']/v['life']),100*m(k,lambda v:v['slow']/v['life'])))
