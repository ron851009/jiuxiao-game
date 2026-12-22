function romAdj(id,d){const r=romOf(id);r.tr=clamp(r.tr+d,0,100);return d}
function romNext(id){const r=romOf(id),f=favGet(id),T=[[30,55],[50,60],[70,70]];if(r.stg<3){const [ff,tt]=T[r.stg];if(f>=ff&&r.tr>=tt){r.stg++;return `\n（你們的關係進入「${STG[r.stg]}」。${['開始願意聊些自己的事了。','見不到面時，會想起對方。','你們開始分享彼此最深的心事。'][r.stg-1]}）`}}if(r.tr<=15&&r.stg>=1){r.stg--;favAdd(id,-10);return `\n（你們之間疏遠了。關係退回「${STG[r.stg]}」。）`}return ''}
let romEv=null;
function romMeet(id){
  if(!romOk(id))return;if(!passDays(10))return;
  const r=romOf(id),n=NPC[id].n,p=prn(id),sty=STY[id]||'安定';r.last=S.m;
  const conflict=r.stg>=2&&chk(35+(r.tr<40?20:0));
  if(!conflict){
    const t=BIDS[rnd(0,BIDS.length-1)](n);
    const sp={安定:['跟'+p+'分享你自己最近的事',6,'你們聊了很久。'+p+'聽得很認真，也說了很多。'],焦慮:['主動告訴'+p+'：「我很高興你在。」',9,p+'愣了一下，然後笑得很安心。'],迴避:['陪在旁邊，不多說話',8,'你們就這樣安靜地坐著。走的時候，'+p+'說：「這樣很好。」'],矛盾:['認真回應，並答應下次也會在',8,p+'看了你很久：「說好了。」']}[sty];
    romEv={id,t,ch:[
      ['停下手上的事，認真回應（轉向）',()=>{const d=romAdj(id,sty==='焦慮'?9:6);favAdd(id,3);return `你轉向${p}，認真地接住了這一下。${p}的眼睛亮了。（信任+${d}）`}],
      [sp[0],()=>{const d=romAdj(id,sp[1]);favAdd(id,3);return `${sp[2]}（信任+${d}）`}],
      ['「嗯」了一聲，繼續想自己的事（忽略）',()=>{const d=romAdj(id,sty==='焦慮'?-10:sty==='迴避'?-3:-6);return `${p}等了一會兒，沒再說什麼。研究說，被忽略比被拒絕更傷人——${p}之後找你的次數，少了。（信任${d}）`}],
      ['嫌'+p+'打擾你修煉（反駁）',()=>{const d=romAdj(id,-9);favAdd(id,-4);return `${p}的笑容僵住了：「抱歉。」（信任${d}）`}]
    ]};
  }else{
    const [k,tf]=CONF[rnd(0,CONF.length-1)],t=tf(n,p);
    const R={安定:[6,-8,-15,-5,-6,8,4],焦慮:[7,-10,-16,-6,-12,9,-3],迴避:[5,-6,-15,-4,-3,5,7],矛盾:[6,-10,-16,-6,-9,7,2]}[sty];
    romEv={id,t:t+`\n（這是一次爭執。怎麼開口，比誰對誰錯更重要。）`,ch:[
      ['溫和開口：說出你的感受和需要，不怪'+p,()=>{const d=romAdj(id,R[0]);return `「我覺得……我需要……」你說得很慢。${p}的肩膀鬆了下來，也說了${p}的。（信任+${d}）`}],
      ['「你總是這樣！」（批評）',()=>{const d=romAdj(id,R[1]);favAdd(id,-3);return `「總是」兩個字一出口，${p}的臉就沉了。（信任${d}）`}],
      ['冷笑一聲：「你懂什麼。」（輕蔑）',()=>{const d=romAdj(id,R[2]);favAdd(id,-8);return `${p}看著你，像看一個陌生人。輕蔑是最傷感情的那一種。（信任${d}）`}],
      ['「這又不是我的錯。」（辯解）',()=>{const d=romAdj(id,R[3]);return `你們各說各的，誰也沒聽進去。（信任${d}）`}],
      ['不說話，轉身閉關（冷戰）',()=>{const d=romAdj(id,R[4]);return `${sty==='迴避'?p+'也沒有追來。你們就這樣冷了好幾天。':p+'在門外站了很久。'}（信任${d}）`}],
      ['先道歉，伸手牽'+p+'（修補）',()=>{const d=romAdj(id,romOf(id).tr>=40?R[5]:2);return romOf(id).tr>=40?`${p}甩了一下，沒甩開，然後握緊了。（信任+${d}）`:`${p}沒有接。修補要有底子，你們之間的信任還不夠。（信任+${d}）`}],
      ['「我們都先冷靜，晚上再好好談。」（暫停）',()=>{const d=romAdj(id,R[6]);return sty==='焦慮'?`${p}怕你一走就不回來了，整個下午都坐立難安。好在晚上你真的回來了。（信任${d>=0?'+':''}${d}）`:`晚上你們再談時，都平靜多了。（信任+${d}）`}]
    ]};
  }
  romModal();
}
function romModal(){const e=romEv;if(!e)return;modal(`<h3>與${NPC[e.id].n}相處</h3><p>${esc(gx(e.t)).replace(/\n/g,'<br>')}</p><div class="pick">${e.ch.map((c,i)=>`<button data-m="romc" data-i="${i}" ${c[2]&&!arcReqOk(c[2])?'disabled':''}><b>${esc(gx(c[0]))}</b></button>`).join('')}</div>`)}
function romChoose(i){const e=romEv;if(!e)return;if(e.ch[i]?.[2]&&!arcReqOk(e.ch[i][2]))return;romEv=null;let t=e.ch[i][1]();t+=romNext(e.id);if(S.dao?.id===e.id&&romOf(e.id).tr<=0)t+=daoLoss(e.id,'leave');log(`與${NPC[e.id].n}相處：${t.split('\n')[0].slice(0,40)}`,'dim');modal(`<h3>與${NPC[e.id].n}相處</h3><p>${esc(t).replace(/\n/g,'<br>')}</p><div class="row"><button data-m="rd" data-id="${e.id}">回到${NPC[e.id].n}</button><button class="go" data-m="close">關閉</button></div>`);
  if(e.lampChoice&&!S.echoBook?.linLamp){
    (S.echoBook??={}).linLamp={choice:'在燈座嵌入聚靈陣石',day:svClock()};
    echoLink('linLamp');
  }
}
