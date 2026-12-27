{
const night_north_open = [
  ['tn_nt_north_m911_1',5,2],
  ['tn_nt_north_s17_1',2,0],
  ['tn_nt_north_s18_1',2,1],
  ['tn_nt_north_s19_1',2,2],
  ['tn_nt_north_s22_1',2,3],
  ['tn_nt_north_s25_1',2,0],
  ['tn_nt_north_s27_1',2,1],
  ['tn_nt_north_s29_1',2,2],
  ['tn_nt_north_s30_1',2,3],
  ['tn_nt_north_s31_1',2,0],
  ['tn_nt_north_s34_1',3,0],
  ['tn_nt_north_s35_1',3,1],
  ['tn_nt_north_s39_1',3,2],
  ['tn_nt_north_s40_1',3,3],
  ['tn_nt_north_s43_1',3,0],
  ['tn_nt_north_s45_1',3,1],
  ['tn_nt_north_s48_1',3,2],
  ['tn_nt_north_s51_1',4,0],
  ['tn_nt_north_s53_1',4,1],
  ['tn_nt_north_s55_1',4,2],
  ['tn_nt_north_s57_1',4,3],
  ['tn_nt_north_s58_1',4,0],
  ['tn_nt_north_s60_1',4,1],
  ['tn_nt_north_s61_1',4,2],
  ['tn_nt_north_s63_1',4,3],
  ['tn_nt_north_s68_1',5,0],
  ['tn_nt_north_s72_1',5,1],
  ['tn_nt_north_s73_1',5,2],
  ['tn_nt_north_s76_1',5,3],
  ['tn_nt_north_s78_1',5,0],
  ['tn_nt_north_s79_1',5,1],
  ['tn_nt_north_s83_1',6,0],
  ['tn_nt_north_s84_1',6,1],
  ['tn_nt_north_s88_1',6,2],
  ['tn_nt_north_s90_1',6,3],
  ['tn_nt_north_s92_1',6,0],
  ['tn_nt_north_s96_1',6,1],
  ['nt_north_o1',1,0],
  ['nt_north_o3',1,1],
  ['nt_north_o4',1,2],
  ['nt_north_o5',1,3],
  ['nt_north_o6',1,0],
  ['nt_north_o7',1,1],
  ['nt_north_o8',1,2],
  ['nt_north_o9',1,3],
  ['nt_north_o10',1,0],
  ['nt_north_o11',1,1],
  ['nt_north_o12',1,2],
  ['nt_north_o13',1,3],
  ['nt_north_o14',1,0],
  ['nt_north_o16',1,1],
  ['nt_north_o20',2,0],
  ['nt_north_o23',2,1],
  ['nt_north_o26',2,2],
  ['nt_north_o28',2,3],
  ['nt_north_o36',3,0],
  ['nt_north_o41',3,1],
  ['nt_north_o42',3,2],
  ['nt_north_o44',3,3],
  ['nt_north_o46',3,0],
  ['nt_north_o47',3,1],
  ['tn_nt_north_g144_1',1,0],
  ['tn_nt_north_g151_1',2,1],
  ['tn_nt_north_g152_1',2,2],
  ['tn_nt_north_g158_1',3,3],
  ['tn_nt_north_g165_1',4,0],
  ['tn_nt_north_g172_1',5,2],
  ['tn_nt_north_g173_1',5,3],
  ['tn_nt_north_g174_1',5,0],
  ['tn_nt_north_g175_1',5,1],
  ['tn_nt_north_g176_1',6,2],
  ['tn_nt_north_g177_1',6,3],
  ['tn_nt_north_g178_1',6,0],
  ['tn_nt_north_g179_1',6,1],
  ['tn_nt_north_g180_1',6,2],
  ['tn_nt_north_g181_1',6,3],
  ['tn_nt_north_b01_1',3,0],
  ['tn_nt_north_b02_1',4,1],
  ['tn_nt_north_b03_1',5,2],
  ['tn_nt_north_s65_1',5,2],
  ['tn_nt_north_s77_1',5,3],
];
for(const [id,r,st] of night_north_open){
  const e=EVENTS.find(e=>e.id===id);
  if(!e)throw Error(id);
  e.op=[r,st];e.rk=r;e.fixedReward=true;rtGate(e,r,st);
  if(e.tnId){
    let rank=r;
    for(const part of EVENTS)if(part.tnId===e.tnId){
      if(part.tnR)rank=part.tnR;
      if(rank>r)e.cross=true;
      part.rk=rank;part.fixedReward=true;
    }
  }
}

// 同題沿用原有經歷。已結算的舊單次只接續章，不再次領首獎。
for(const [old,key] of [[9, 17], [13, 43], [103, 68], [107, 72], [108, 73]]){
  const one=EVENTS.find(e=>e.id==='tv_north_'+old),id='nt_north_s'+key;
  const first=EVENTS.find(e=>e.tnId===id&&e.tnSeg===1),a0=one.c,b0=first.c;
  first.source=one.id;
  one.c=()=>!S.tn?.[id]?.s&&!S.tn?.[id]?.x&&(!a0||a0());
  first.c=()=>!evDone(one)&&!S.flags?.['h1_'+one.id]&&b0();
  one.retired=1;one.w=0;one._cl='o';
}
for(const [old,key] of [[55, 13]]){
  const a='tv_north_'+old,b='nt_north_o'+key;
  (EV_TWIN[a]??=[]).push(b);(EV_TWIN[b]??=[]).push(a);
}
}
