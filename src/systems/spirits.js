const LWC={fire:['靈火','丹、符、器、陣的成功率提高；火屬性'],soul:['靈魄','戰鬥勝算提高'],thunder:['神雷','天劫雷傷減少，對邪祟更強'],ice:['玄冰','突破成功率提高'],star:['星源','修煉速度提高']};
const LW=[
  ['taichu','太初星髓','star',1],['zhulong','燭龍殘魄','soul',2],['jixie','寂滅黑雷','thunder',3],['chixiao','赤霄真火','fire',4],['beiming','北冥冰髓','ice',5],
  ['tianshu','天樞星核','star',6],['kuiniu','夔牛魄','soul',7],['jiuxiaol','九霄神雷','thunder',8],['taiyang','太陽金焰','fire',9],['wanzai','萬載玄冰','ice',10],
  ['baize','白澤魄','soul',11],['beidou','北斗星源','star',12],['ziduan','紫電天雷','thunder',13],['dimai','地脈熔心火','fire',14],['hanpo','寒魄冰晶','ice',15],
  ['jinpeng','金鵬魄','soul',16],['yimu','乙木生雷','thunder',17],['xuanyin','玄陰鬼火','fire',18],['xingxie','星屑冷焰','fire',19],['xuangui','玄龜魄','soul',20],
  ['bilu','碧落琉璃火','fire',21],['canglang','蒼狼魄','soul',22],['shuangling','霜靈冰晶','ice',23],['yinghuo','螢火星砂','star',24]
].map(([id,n,c,r])=>({id,n,c,r}));
const lwOf=id=>LW.find(x=>x.id===id);
/* 靈物在哪裡出現都標榜位：「名稱」（九霄靈物榜第 N） */
const lwRk=x=>{const e=lwOf(x.id)||x;return `「${x.n||e.n}」（九霄靈物榜第 ${x.r||e.r}）`};
const lwPow=r=>25-r;
const lwArea=r=>r<=6?'lake':r<=12?'beast':r<=17?'ruin':r<=21?'mist':'valley';
const lwReq=r=>r<=6?4:r<=12?3:r<=17?2:r<=21?1:0;
const lwDone=()=>(S.lw||[]).filter(x=>x.p>=x.need);
function lwB(k){let v=lawB(k);for(const x of lwDone()){const e=lwOf(x.id)||x,pw=lwPow(x.r||e.r),c=x.c||e.c;if(k==='craft'&&c==='fire')v+=pw*.8;if(k==='fight'&&c==='soul')v+=pw*.6;if(k==='fight'&&c==='fire')v+=pw*.2;if(k==='trib'&&c==='thunder')v+=pw*1.5;if(k==='break'&&c==='ice')v+=pw*.4;if(k==='rate'&&c==='star')v+=pw*1.2}return Math.round(v)}
const lwCatch=e=>Math.round(clamp(30+lvl()*4-lwPow(e.r)*3+(hasT('naling')?15:0)+(zhenLv()>=1?10:0),5,90));
for(const e of LW){
  const a=lwArea(e.r),[cn,cd]=LWC[e.c];
  EVENTS.push({a,w:.35,d:e.r<=6?4:e.r<=12?3:2,lw:1,tp:'lw',id:'lw_'+e.id,c:()=>S.realm>=lwReq(e.r)&&!(S.lw||[]).some(x=>x.id===e.id)&&(S.lw||[]).length<3,t:`你感到一股異樣的天地之力。循著氣息找去——是一縷${cn}，九霄靈物榜第 ${e.r}：「${e.n}」。\n${cd}。這種東西，一生也未必能遇上一次。`,ch:[
    {t:()=>`強行收服（把握${lwCatch(e)}%）`,r:()=>{if(chk(lwCatch(e))){(S.lw??=[]).push({id:e.id,r:e.r,c:e.c,p:0,need:Math.ceil(lwPow(e.r)*2*(hasT('naling')?.5:1))});awaken('naling',.15);log(`收服天地靈物${lwRk(e)}。`,'gold');if(LW_ART[e.id])lsR='lingwu/'+LW_ART[e.id];return `${lwRk(e)}被你收進了丹田。還要在閉關中慢慢煉化，才能為你所用。（洞府經營・靈物錄）`}wound(4+Math.round(lwPow(e.r)/2));if(e.r<=6&&mortal(.05))return '';return `${lwRk(e)}反噬，你被震得經脈寸斷，牠也消失得無影無蹤。`}},
    {t:'放棄',r:()=>'你沒有冒險。那股氣息慢慢散去了。'}]});
}
function lwTick(){for(const x of S.lw||[])if(x.p<x.need){x.p++;if(x.p>=x.need){const e=lwOf(x.id)||x;log(`閉關中，${lwRk(x)}煉化完成。`,'gold');lwMile(x)}}}
function fuse(i,j){const L=S.lw||[],a=L[i],b=L[j];if(!a||!b||i===j||a.p<a.need||b.p<b.need||(a.c||lwOf(a.id).c)!==(b.c||lwOf(b.id).c))return;const c=a.c||lwOf(a.id).c,r=Math.max(1,Math.min(a.r,b.r)-3);S.lw=L.filter((_,k)=>k!==i&&k!==j);if(chk(20)){const keep=a.r<b.r?a:b;S.lw.push(keep);dfMsg=`融合失敗，較弱的那一縷散去了。`;return}const base=LW.filter(x=>x.c===c&&x.r>=r).sort((x,y)=>x.r-y.r)[0];const nn=(lwOf(a.id)?.n||a.n).slice(0,2)+(lwOf(b.id)?.n||b.n).slice(-2);S.lw.push({id:'fx'+Date.now().toString(36),n:nn,r,c,p:0,need:Math.ceil(lwPow(r)*2*(hasT('naling')?.5:1))});dfMsg=`兩縷${LWC[c][0]}交融，化成了新的「${nn}」，相當於榜第 ${r}。需重新煉化。`;log(dfMsg,'gold')}
