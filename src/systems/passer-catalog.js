const WP={
  hao:{n:'豪爽',tr:.85,cheat:0,rv:1,chat:p=>`${p.n}拍著你的肩膀大笑，硬是塞了一壺酒給你。`,again:p=>`老遠就扯開嗓子喊你，${p.he}大步走過來，像見到多年的兄弟。`,thank:p=>`${p.n}把東西往你懷裡一推：「跟我客氣什麼！」`},
  qian:{n:'吝嗇',tr:1.25,cheat:0,rv:2,chat:p=>`${p.n}一邊跟你說話，一邊把錢袋往懷裡攏了攏。`,again:p=>`看見你，下意識按住了腰間的錢袋，才擠出一個笑。`,thank:p=>`${p.n}猶豫了很久，才捨得把東西拿出來：「就、就這一次啊。」`},
  qie:{n:'膽小',tr:1,cheat:0,rv:2,chat:p=>`${p.n}說話時一直左顧右盼，聽見風吹草動就縮一下。`,again:p=>`先是嚇了一跳，認出是你，才拍著胸口鬆了一口氣。`,thank:p=>`${p.n}紅著眼睛，對你鞠了好幾個躬。`},
  ao:{n:'傲慢',tr:1.1,cheat:0,rv:2,fame:2,chat:p=>`${p.n}抬著下巴跟你說話，倒也說了幾句有用的。`,again:p=>`瞥了你一眼，「哼」了一聲，卻沒有走開。`,thank:p=>`${p.n}別過頭去：「本${p.self}不欠人情。拿去。」`},
  wen:{n:'溫柔',tr:.95,cheat:0,rv:1,chat:p=>`${p.n}聽你說話時很專注，臨走前還替你理了理被樹枝刮破的衣角。`,again:p=>`輕輕朝你笑了笑，問你這陣子有沒有受傷。`,thank:p=>`${p.n}握著你的手，好一會兒才說：「謝謝你。真的。」`,heal:1},
  jiao:{n:'狡黠',tr:.9,cheat:.3,rv:1,chat:p=>`${p.n}跟你天南地北地聊，句句客氣，卻一句真心話也沒有。`,again:p=>`眼珠子一轉，熱絡地湊了上來。`,thank:p=>`${p.n}笑嘻嘻地把東西遞給你：「這回可沒騙你。」`},
  han:{n:'憨直',tr:1,cheat:0,rv:1,chat:p=>`${p.n}說話直來直往，問什麼答什麼，有時候答得你都不好意思。`,again:p=>`咧開嘴朝你揮手，露出一口白牙。`,thank:p=>`${p.n}撓撓頭：「俺也不會說話，這個你收下。」`},
  gu:{n:'孤僻',tr:1.05,cheat:0,rv:3,chat:p=>`${p.n}很少開口。你說了很久，${p.he}只回了幾個字，卻都說在點子上。`,again:p=>`遠遠看了你一眼，沒有打招呼，卻也沒有避開。`,thank:p=>`${p.n}把東西放在石頭上就轉身走了，走出幾步，又回頭點了點頭。`},
  hua:{n:'話多',tr:1,cheat:.05,rv:1,chat:p=>`${p.n}一開口就停不下來，從山裡的妖獸說到坊市的物價。你聽得頭昏，倒也記下了不少門道。`,again:p=>`還沒走近就開始說話，連你上回穿什麼都記得。`,thank:p=>`${p.n}這次反常地安靜，把東西塞給你，只說了一句：「你是好人。」`},
  yi:{n:'多疑',tr:1.1,cheat:0,rv:3,chat:p=>`${p.n}盯著你看了半天，問了好幾遍你是哪個門派的。`,again:p=>`還是那副提防的樣子，不過這次先開口打了招呼。`,thank:p=>`${p.n}終於卸下了防備：「我欠你一回。這個，給你。」`},
  re:{n:'熱血',tr:1,cheat:0,rv:1,chat:p=>`${p.n}聽說你也是修士，眼睛都亮了，非要跟你比劃兩下。`,again:p=>`一見面就擺開架勢：「來，看看你這陣子有沒有長進！」`,thank:p=>`${p.n}重重抱拳：「好兄弟！以後有事，喊一聲！」`},
  tan:{n:'淡泊',tr:1,cheat:0,rv:1,chat:p=>`${p.n}說話慢條斯理，你跟${p.he}坐了一會兒，心裡也跟著靜了下來。`,again:p=>`正在發呆，看見你，像看見一片飄過的雲，笑了笑。`,thank:p=>`${p.n}把東西給你，說：「本來就不是我的，給了有用的人罷了。」`,calm:1}
};
const WN={};
function wnLoad(area,txt){const o=(WN[area]||[]).length;WN[area]=(WN[area]||[]).concat(txt.trim().split('\n').map((l,j)=>{const i=o+j;const [n,sx,role,look,k,desc,say,q,qd,like]=l.split('|').map(s=>s.trim());const [qt,a1,a2]=q.split(':');return {id:area+i,area,n,f:sx==='f',role,look,k,desc,say,qt,a1,a2,qd,like,he:sx==='f'?'她':'他',self:sx==='f'?'姑娘':'大爺'}}))}
const wnS=id=>(S.wn??={})[id]??={k:0,f:0,q:0,m:-99};
const wnFind=id=>{for(const a in WN){const x=WN[a].find(p=>p.id===id);if(x)return x}return null};
