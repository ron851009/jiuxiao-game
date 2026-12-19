import json,sys
A=json.load(open(sys.argv[1]));B=json.load(open(sys.argv[2]))
def agg(d,f):
    rows=[r for r in d['res'] if f(r)]
    out={}
    for n in (20,50,100):
        for k in ('id','sk','matG','same','near'):
            out[(n,k)]=sum(r['n%d'%n][k] for r in rows)/len(rows)
        out[(n,'idMin')]=min(r['n%d'%n]['idMin'] for r in rows)
    return out
groups=[('外出歷練・初期',lambda r:r['kind']=='歷練' and r['realm']==1),('外出歷練・中後期',lambda r:r['kind']=='歷練' and r['realm']==4),('下山遊歷・初期',lambda r:r['kind']=='遊歷' and r['realm']==1),('下山遊歷・中後期',lambda r:r['kind']=='遊歷' and r['realm']==4)]
for g,f in groups:
    a,b=agg(A,f),agg(B,f);print('##',g)
    for n in (20,50,100):
        print(f" {n}抽 不同事件 {a[(n,'id')]:.1f}→{b[(n,'id')]:.1f}（最少 {a[(n,'idMin')]}→{b[(n,'idMin')]}） 不同套路 {a[(n,'sk')]:.1f}→{b[(n,'sk')]:.1f} 材料占一般池 {a[(n,'matG')]*100:.0f}%→{b[(n,'matG')]*100:.0f}% 同套路連出 {a[(n,'same')]*100:.1f}%→{b[(n,'same')]*100:.1f}% 近5次重套路 {a[(n,'near')]*100:.1f}%→{b[(n,'near')]*100:.1f}%")
for r in B['res']:
    if r['n20']['idMin']<17:print('低於17',r['race'],r['realm'],r['area'],r['n20']['idMin'])
print('奇遇 舊',A['qres']);print('奇遇 新',B['qres'])
