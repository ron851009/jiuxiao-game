/* 龍族秘寶：舊存檔升為道階下品 */
function xsMigrate(){if(!S||!S.arts)return;for(const a of S.arts){if(a.dragon&&a.gr===5){a.gr=6;a.sub=0}}}
{const r0=render;render=function(){xsMigrate();if(S&&S.flags?.xhJiaAt&&S.m>=S.flags.xhJiaAt&&!S.dead){delete S.flags.xhJiaAt;const t=xsGive('xh_jia');if(t)log(`洞府門口放著一件舊甲，甲上沾著渡口對岸的泥土。${t}`,'gold')}return r0.apply(this,arguments)}}
setTimeout(()=>{try{if(S&&(S.arts||[]).some(a=>a.dragon&&a.gr===5)){xsMigrate();save();render()}}catch(e){}},0);
