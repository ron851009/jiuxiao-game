const ARC_POS={安定:/坦白|直說|直言|真誠|一起|並肩|笑|大方|爽快|實話|老實/,迴避:/安靜|默默|不多問|不追問|不催|空間|先離開|轉身|點頭|靜靜|不打擾|留字條|不說破|退到|門邊|不戳破/,焦慮:/陪|守|留下|不走|一直|告訴|承諾|保證|記得|握|抱|說出|回應|放心|在這裡/,矛盾:/等|耐心|不逼|慢慢|穩|一如既往|不急|時間|靜候/};
const ARC_NEG={安定:/隱瞞|騙|敷衍|冷嘲|嘲|不理/,迴避:/追問|逼|催|當眾|大聲|非要|硬要|問個清楚/,焦慮:/轉身離開|先走|冷淡|晚點|不回|避嫌|留字條|改天|一走了之/,矛盾:/逼|追問|非要|催/};
const arcClean=l=>l.replace(/(不|沒有|沒|別硬|別)(逼|追問|催|多問|問|戳破|理會|強勸)|逼(退|毒|散|出|開)|硬逼/g,'');
const arcNeg=(sty,l)=>(ARC_NEG[sty]||ARC_NEG['安定']).test(arcClean(l));
const arcScore=(sty,l)=>{const P=ARC_POS[sty]||ARC_POS['安定'];return (P.test(l)?1:0)-(arcNeg(sty,l)?1:0)};
const ARC_STC=()=>[20,40,80,150,300,600,1000][S.realm]||1000;
const ARC_REQ=[[/回春丹/,'heal'],[/清心丹/,'calm'],[/赤銅/,'copper'],[/星辰砂/,'star'],[/凝露草/,'herb'],[/寒鐵/,'iron'],[/硃砂墨/,'ink'],[/獸皮符紙/,'fz2'],[/黃階妖丹/,'core1']];
function arcReq(l){
  if(/推回|收下|接過|婉拒|不收/.test(l))return null;
  if(/拿出一袋靈石|掏出靈石|散碎靈石|補齊差額|靈石補齊|靈石與妖丹全數分給/.test(l))return {st:ARC_STC()};
  if(!/取出|遞|送|拿出|掏出|放下|贈|奉上|塞|餵|服|丟給|敷|碾|化水|點在/.test(l))return null;
  for(const [re,id] of ARC_REQ)if(re.test(l)&&ITEMS[id])return {it:id};
  return null;
}
const arcReqOk=q=>!q||(q.it?has(q.it):(S.stones||0)>=q.st);
const arcReqTag=q=>!q?'':q.it?`（用掉${ITEMS[q.it].n}）`:`（${q.st} 靈石）`;
function arcGate(id){const arc=CHAR_ARCS[id];if(!arc)return '';const r=romOf(id),idx=r.arc||0,L=arc.length;if(idx>=L||S.dao?.id===id)return '';const st=r.stg||0;if(idx>=L-Math.round(L/6))return '結為道侶';if(idx>=Math.round(L*2/3)&&st<3)return '交心';if(idx>=Math.round(L/3)&&st<2)return '升溫';return ''}
