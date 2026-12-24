/* ---------- 輪迴後世界延續 ---------- */
let pendW=null;
function worldSnap(){
  npcInit();
  const st={};for(const id of ['ginseng','lingzhi','lotus','star','meteor','core3','core4','core5','dscale','fruit','nyd','yyd'])if(S.bag[id])st[id]=Math.ceil(S.bag[id]/2);
  const art=[...(S.arts||[])].sort((a,b)=>artPow(b)-artPow(a))[0];
  const pet=[...(S.pets||[])].sort((a,b)=>b.st-a.st||b.lv-a.lv)[0];
  const fav={};for(const [k,v] of Object.entries(S.fav||{}))if(v>=60)fav[k]=v;
  const jy=S.world?.jy?{act:Math.min(3,S.world.jy.act||0),clues:[...(S.world.jy.clues||[])],ending:null}:{act:0,clues:[],ending:null};
  const endings=[...(S.world?.endings||[])];
  return {npc:S.npc,m:S.m,news:S.news,mo:S.mo,jy,endings,lives:[...(S.world?.lives||[]),{name:S.name,gen:S.gen||1,realm:S.realm,stash:st,art,gf:S.gf,gfp:S.gfp?.[S.gf]||1,pet,fav,dao:S.dao?.id,sex:S.sex}]};
}
