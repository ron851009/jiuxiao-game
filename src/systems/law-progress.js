/* 參悟：閉關十年，時間計入目前參悟的法則 */
function lawProgress(mo){
  const st=S.lawStudy;if(!st||mo<=0)return;st.p=(st.p||0)+mo;
  if(String(st.k).startsWith('fuse:')){const fk=st.k.slice(5),F=FUSE[fk];
    if(st.p>=240){S.lawFuse=fk;S.lawStudy=null;log(`法則融合有成：${F.n}。${F.d}。`,'gold');big('win',F.n,`${fuseName(fk)}在你體內交融成一。${F.d}。`)}
    else log(`融合${fuseName(fk)}，進度 ${Math.floor(st.p/12)} 年 ${st.p%12} 個月／二十年。`,'dim');
    return}
  if(st.p>=120){S.law??={};S.law[st.k]=Math.min(3,(S.law[st.k]||0)+1);const lv=S.law[st.k];S.lawStudy=null;
    log(`參悟有成：${LAWN[st.k]}・${LAWLV[lv]}。${LAWD[st.k](lv)}。`,'gold');
    big('win',`${LAWN[st.k]}・${LAWLV[lv]}`,`天地間的${LAWN[st.k].slice(0,1)}意在你心中成形。${LAWD[st.k](lv)}。${S.realm===5&&lv===1&&atNeck()?'\n衝擊'+rn(6)+'的門檻已經跨過。':''}`);
  }else log(`參悟${LAWN[st.k]}，進度 ${Math.floor(st.p/12)} 年 ${st.p%12} 個月／十年。`,'dim');
}
{const sc0=secludeCore;secludeCore=function(n){
  if(!S._lawk||!S.lawStudy)return sc0(n);
  const m0=S.m;S._lawk=0;if(!(atNeck()&&(S.base||0)>=10))sc0(n);
  if(!S.dead&&!S.wake){let left=n-(S.m-m0);
    while(left>0&&!S.dead){if(S.xj>20)S.xj=Math.max(20,S.xj-(hasT('calm')?1/48:1/24)*caveCalm());if(!passMonth())break;secPrac();left--;
      if(atNeck()&&(S.base||0)<10)S.base=Math.min(10,(S.base||0)+(hasT('dao')?2:1)/12);
      if(((S.m-m0)%12)===0)dunwu();if(S.wake)break}}
  if(!S.dead)lawProgress(S.m-m0);
}}
document.querySelector('.acts').addEventListener('click',e=>{const b=e.target.closest('button');if(b&&S&&/^c\d/.test(b.dataset.a||''))S._lawk=0},true);
