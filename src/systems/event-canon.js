const EV_RETIRE=["渡口人多。擠過人群時", "渡口的漁霸帶著打手強", "一艘大船在渡口卸貨，", "一個賭坊夥計追著一個", "tv_east_8", "tv_east_15", "tv_east_21", "tv_east_34", "tv_east_37", "tv_east_40", "tv_east_53", "tv_east_79", "tv_east_92", "jx_1uooinq"];
/* ===== V17.6.86：前後對得上（第二批） =====
   EV_RETIRE：和多段故事同一件事的單次事件，不再抽出（故事本身會演）。編號保留，舊存檔照認。
   EV_SAME：幾則幾乎同一件事，一世只會遇到其中一則；做完一則，其他就不再出。 */
const EV_SAME=[["一個從北邊逃難來的書", "tv_east_6"], ["一位老婦人在渡口等了", "tv_east_61", "tv_east_99"], ["清河渡口的茶棚裡，說", "tv_east_3"], ["江心一條渡船翻了，船", "tv_east_7"], ["幾個紈褲子弟在酒樓調", "tv_east_51"], ["tv_east_55", "tv_east_81", "tv_east_91"], ["江上起了薄霧，一位老", "tv_east_70"], ["tv_east_14", "tv_east_73"], ["jx_1qq0zcl", "tv_east_102"], ["tv_east_49", "tv_east_mo12"], ["江心一條渡船翻了，船", "tv_east_mo13"], ["tv_east_yao8", "tv_east_yao15"], ["tv_north_84", "tv_north_mo9"]];
const EV_TWIN={};for(const g of EV_SAME)for(const id of g)EV_TWIN[id]=(EV_TWIN[id]||[]).concat(g.filter(x=>x!==id));
for(const id of EV_RETIRE){const e=EVENTS.find(x=>x.id===id);if(e){e.w=0;e.retired=1}}
/* 前文字當編號的舊事件：改文字、不動編號 */
{const T=(id,t)=>{const e=EVENTS.find(x=>x.id===id);if(e)Object.defineProperty(e,'t',{value:t,writable:true,enumerable:true,configurable:true})};
  T('渡口新來的縣令親自來','鄰縣新來的縣令特地坐船到渡口來接你，正是當年那個窮書生。');
  T('你發現一株千年何首烏','你發現一株千年靈芝，菌蓋底下伸出兩隻小腳，正拔腿想逃。');
  const e=EVENTS.find(x=>x.id==='你發現一株千年何首烏');if(e){const r0=e.ch[0].r;e.ch[0].r=function(){return r0.apply(this,arguments).replace('何首烏在你手裡','靈芝在你手裡')};const r1=e.ch[1].r;e.ch[1].r=function(){return r1.apply(this,arguments).replace('小小的人形朝你作了個揖','小傢伙朝你彎了彎傘蓋')}}}
/* 萬年藥王只有一株：整株採了，就沒有後面的《藥王之枯》；藥王已經開始枯，也不會再遇到完好的那一株 */
{const a=EVENTS.find(e=>e.id==='tv_valley_1'),b=EVENTS.find(e=>e.tnId==='gs_yaowang'&&e.tnSeg===1);
  if(a&&b){const cut=a.ch[1],r0=cut.r;cut.r=function(){(S.flags??={}).yaoCut=1;return r0.apply(this,arguments)};
    const c0=a.c;a.c=()=>!(S.tn?.gs_yaowang?.s>0||S.tn?.gs_yaowang?.x)&&(!c0||c0());const c1=b.c;b.c=()=>!S.flags?.yaoCut&&(!c1||c1())}}
