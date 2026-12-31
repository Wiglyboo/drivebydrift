import json,sys
for f in sys.argv[1:]:
  for r in json.load(open(f)):
    print(r['seed'],round(r['seconds']))
    for k,v in sorted(r['cars'].items(),key=lambda q:q[1]['place']): print('%2d %-12s k%2d d%d gun%5d ram%5d shv%4d taken%5d blk%4d acc%3d%% mv%3d dist%3d spd%3d slow%2d%% life%4d'%(v['place'],k,v['kills'],v['deaths'],v['gun'],v['ram'],v['shove'],v['taken'],v['blocked'],100*v['hits']/max(1,v['shots']),v['moves'],v['dist']/max(1,v['life']),3.6*v['spd']/max(1,v['life']),100*v['slow']/max(1,v['life']),v['life']))
