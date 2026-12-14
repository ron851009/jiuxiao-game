/* 各宗功法：黃、玄、地三部，黃→玄→地可進化 */
for(const [sid,s] of Object.entries(SECTS)){
  if(sid==='qingyun')continue;
  const ids=[];
  s.gn.forEach((nm,g)=>{
    if(nm==='xuesha'){ids.push('xuesha');return}
    const id=sid+g,k=[1,2,3.2][g];
    GF[id]={n:nm,gr:g+1,abs:Math.round(s.p.abs*3*k),qual:Math.max(0,Math.round(s.p.qual*1.6*k)),run:Math.round(s.p.run*1.6*k),cap:Math.round(s.p.cap*1.6*k),req:g,el:s.el,life:s.life?s.life*(g+1):0};
    SKILL[id]=[s.sk[g],[1.7,2.1,2.5][g],s.el||''];ids.push(id);
  });
  s.gf=ids;
  EVO.push({to:ids[1],from:[ids[0]],need:{[s.mat[0]]:3},realm:2,d:`${s.n}心法精進`},{to:ids[2],from:[ids[1]],need:{[s.mat[1]]:2,core3:1},realm:3,d:`${s.n}鎮派之法`});
}
const HEAVEN_GF={qingyun:'青雲通天劍經',tianjian:'天劍照神錄',baihua:'萬芳太虛丹經',xuanfu:'太虛天符錄',jinwu:'大日鑄神經',hanyue:'太陰凝神經',yushou:'萬靈同神訣',qianji:'天工化神典',yunyou:'太虛逍遙錄',zhengyi:'正一雷神經',xuesha:'血海化神經',shihun:'九幽守魂典'};
for(const [sid,name] of Object.entries(HEAVEN_GF)){
  const prev=SECTS[sid].gf[2],base=GF[prev],id=sid+'_heaven';
  GF[id]={...base,n:name,gr:4,req:3,max:5,abs:base.abs+12,qual:base.qual+3,run:base.run+3,cap:base.cap+4};
  SKILL[id]=[name.slice(0,4)+'印',2.85,base.el||''];
  EVO.push({to:id,from:[prev],need:{star:4,core3:2},realm:4,d:'將本門功法推演至化神，分上中下三篇'});
}
