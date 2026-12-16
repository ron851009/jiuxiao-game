const gfMaxR=id=>GF[id]?.max??[1,2,3,4,5,5,5][GF[id]?.gr||0];
const GSP={xuesha:'運轉逆行：心魔關成功率−10%',qingmu:'命中後回復生命',xuanming:'寒氣削弱敵人攻擊'};
function gfInfo(id){
  const g=GF[id],sk=SKILL[id]||SKILL.tuna;
  const use=`${GFK.map(([k,n])=>`${n}${g[k]>=0?'+':''}${g[k]}%`).join('・')}（全篇）${g.el?`・${g.el}屬性`:''}${g.life?`・壽元+${g.life}年`:''}・鬥技「${sk[0]}」威力${sk[1]}倍${GSP[id]?'・'+GSP[id]:''}`;
  const es=EVO.filter(e=>e.from.includes(id));
  const evo=es.length?'可進化為'+es.map(e=>`${GRADE[GF[e.to].gr]}階《${GF[e.to].n}》（可修至${REALMS[gfMaxR(e.to)].n}期，分上中下篇；需全篇大成、${REALMS[e.realm].n}期、${Object.entries(e.need).map(([k,n])=>`${ITEMS[k].n}×${n}`).join('、')}）`).join('，或'):'不可進化';
  const mx=gfMaxR(id),lim=id==='tuna'?`沒有篇章；可修至${REALMS[mx].n}期，超過後效果減半`:`上中下三篇，中篇需${gfChTxt(id,2)}、下篇需${gfChTxt(id,3)}才能參悟；可修至${REALMS[mx].n}期，境界超過後效果減半`;
  return `功用：${use}<br>進化：${evo}<br>上限：${lim}`;
}
