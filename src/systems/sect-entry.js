const skyUpperSect=sid=>['jinwu','hanyue','yushou','zhengyi','shihun'].includes(sid);
const sid0=()=>S.org?.sid||'qingyun';
const inQy=()=>inSect()&&sid0()==='qingyun';
const isEvil=()=>inSect()&&!!SECTS[sid0()]?.evil;
const sectN=()=>inAcad()?'天衍書院':SECTS[sid0()].n;
const orgN=()=>!S.org?'散修':sectN();
const trN=()=>SECTS[S.flags.trSect||'qingyun']?.n||'宗門';
function sectOk2(sid){if(skyUpperSect(sid))return false;const s=SECTS[sid];if(S.realm<1||S.flags.ban?.[sid])return false;if(s.evil)return true;return !(S.flags.traitor===1)&&!S.flags.evil}
function sectWhy2(sid){if(skyUpperSect(sid))return "請飛升玄靈界後到宗門立籍。";const s=SECTS[sid];if(S.realm<1)return `需${rn(1)}期`;if(S.flags.ban?.[sid])return `${s.n}不再收你`;if(!s.evil&&S.flags.traitor===1)return '你是被追捕的叛徒，正道宗門不收';if(!s.evil&&S.flags.evil)return '你身染邪氣（曾入邪教），正道宗門不收';return ''}
function sectShop(sid){
  const s=SECTS[sid],G=s.gf;
  const base=[{k:'pei',c:110,r:0},{k:'heal',c:35,r:0},{k:'zjd',c:150,r:0},{k:'jcd',c:500,r:1},{k:'nyd',c:400,r:2},{k:'dhd',c:1350,r:2},{k:'yyd',c:1500,r:3}];
  const mats=s.mat.map((m,i)=>({k:m,c:[60,250][i]||250,r:i}));
  return [{gf:G[0],c:150,r:0},{gf:G[1],c:700,r:1},{gf:G[2],c:3200,r:3},{gf:sid+'_heaven',c:7000,r:4},...mats,...base];
}
joinSect=function(guest,sid='qingyun'){
  if(skyUpperSect(sid))return;
  if(!passMonth())return;
  const s=SECTS[sid],r=S.realm>=3?2:S.realm>=2?1:0;
  S.org={t:'sect',sid,r:guest?0:r,guest:guest?1:0,c:0,m0:S.m,joined:S.m,strike:0,best:0};
  if(s.evil){S.flags.evil=1;S.fame=(S.fame||0)-2;S.karma=(S.karma||0)-2}
  const msg=guest?`你以客卿長老身分入${s.n}。不必繳貢獻，也不受門規差遣，但宗門的位階與你無關。`:`你通過入門考核，拜入${s.n}，為${SRANK[r]}。每年年底須繳納年貢 ${quota()}。${s.evil?'從此你身染邪氣，正道宗門不會再收你。名聲−2。':''}`;
  log(msg,s.evil?'red':'gold');big(s.evil?'fail':'win',`拜入${s.n}`,msg);
};
