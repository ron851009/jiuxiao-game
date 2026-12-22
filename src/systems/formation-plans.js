const ZTU={juling:'聚靈陣',yangling:'養靈陣',hushan:'護山陣',mizong:'迷蹤陣',chuansong:'傳送陣',zp1:'困敵陣盤',zp2:'殺陣陣盤',zp3:'守陣陣盤',zp4:'隱匿陣盤',zp5:'破禁陣盤'};
// 指引也要讀取舊檔可用陣圖，查看時不建立或更動存檔欄位。
function zKnownPlans(){
  if(S.zhen?.tu)return S.zhen.tu;
  const tu=['juling','zp1'];
  if(S.zhen)for(const [k,f] of Object.entries(ZF)){
    if(!tu.includes(k)&&(S.zhen.arr?.[k]||f.r.every(r=>S.tal?.runes?.includes(r))))tu.push(k);
  }
  return tu;
}
function zInit(){
  const tu=zKnownPlans();
  S.zhen??={xp:0,arr:{}};
  S.zhen.tu=tu;
  return S.zhen;
}
const knowZ=k=>zInit().tu.includes(k);
function learnZ(k){const z=zInit();if(!z.tu.includes(k))z.tu.push(k)}
/* 戰鬥陣盤 */
Object.assign(ITEMS,{
  zp1:{n:'困敵陣盤',d:'戰鬥中佈下：對手兩回合動彈不得。',sell:60,gr:1,how:'戰鬥中佈下'},
  zp2:{n:'殺陣陣盤',d:'戰鬥中佈下：之後四回合，陣中劍氣每回合自動傷敵。',sell:90,gr:2,how:'戰鬥中佈下'},
  zp3:{n:'守陣陣盤',d:'戰鬥中佈下：之後三回合，受到的傷害減少六成。',sell:80,gr:2,how:'戰鬥中佈下'},
  zp4:{n:'隱匿陣盤',d:'戰鬥中佈下：之後三回合，對手的攻擊有一半會撲空，而且逃跑必定成功。',sell:150,gr:2,how:'戰鬥中佈下'},
  zp5:{n:'破禁陣盤',d:'遇到遺跡禁制時佈下：必定破開，還能多取出禁制裡的東西；與禁制交手時直接破陣。',sell:220,gr:3,how:'遇禁制時佈下'},
  canpan:{n:'殘缺的陣盤',d:'陣紋斷了大半的舊陣盤。可在百藝・陣房修復，修好後是一面隨機的戰鬥陣盤；修復時有機會看懂它的陣圖。',sell:30,gr:1,how:'在陣房修復'},
  zpu:{n:'陣譜',d:'記載一種陣法佈法的殘譜。研讀後學會一張還沒學過的陣圖。',sell:120,gr:2,rd:1,use:()=>zhenPu().replace('機緣：你得到一卷陣譜，','你讀完這卷陣譜，')}
});
{const i=ATKS.indexOf('zp1');if(i>=0)ATKS.splice(i,1)}
const PANS=['zp1','zp2','zp3','zp4','zp5'];
const PAN={zp1:{lv:0,mat:{fz2:1,ink:2}},zp2:{lv:1,mat:{iron:2,core1:1,ink:2}},zp3:{lv:1,mat:{iron:3,fz2:1}},zp4:{lv:2,mat:{copper:1,fz2:2}},zp5:{lv:2,mat:{meteor:1,fz2:2}}};
const zReq=k=>ZF[k]?ZF[k].need:PAN[k].lv;
/* 宗門陣法 */
const SZ={
  qingyun:['青雲鎖山陣','護山陣攔截尋仇者的機會+20%','hushan',20],
  tianjian:['萬劍誅邪陣','戰鬥勝算+5%','fight',5],
  baihua:['百花養靈陣','靈田生長+40%','yangling',40],
  xuanfu:['玄符周天陣','閉關修煉+6%','juling',6],
  jinwu:['金烏離火陣','丹、符、器、陣成功率+5%','craft',5],
  hanyue:['寒月凝心陣','衝關成功率+4%','break',4],
  yushou:['萬獸朝宗陣','戰鬥勝算+4%','fight',4],
  qianji:['千機困龍陣','迷蹤陣效果+12（逃亡時更難被追上）','mizong',12],
  yunyou:['雲遊挪移陣','迷蹤陣效果+10','mizong',10],
  zhengyi:['正一伏魔陣','對上邪祟、魔物勝算+10%','xie',10],
  xuesha:['血煞聚陰陣','閉關修煉+10%','juling',10],
  shihun:['噬魂迷魂陣','迷蹤陣效果+15','mizong',15]
};
const szB=k=>{const s=S.zhen?.sz;return s&&SZ[s]&&SZ[s][2]===k?SZ[s][3]*(hasT('zhenxin')?1.25:1):0};
{const l0=lwB;lwB=function(k){return l0(k)+(k==='craft'||k==='break'?szB(k):0)}}
/* 陣譜、器訣、典籍 */
function zhenPu(){
  const L=Object.keys(ZTU).filter(k=>!knowZ(k)).sort((a,b)=>zReq(a)-zReq(b));
  if(!L.length){zInit().xp+=3;return '機緣：你得到一卷陣譜，上面的陣你都會了，但前人的佈法讓你多了幾分體會。陣道經驗+3。'}
  const near=L.filter(k=>zReq(k)<=zhenLv()+1),k=(near.length?near:L)[0];learnZ(k);
  return `機緣：你得到一卷陣譜，記載「${ZTU[k]}」的佈法。可在百藝・陣房${PANS.includes(k)?'煉製':'佈下'}${zReq(k)>zhenLv()?`（需${ZT[zReq(k)]}）`:''}。`;
}
