{const r0=render;render=function(){if(S)document.body.classList.remove('cv-bg');if(S&&S.fate&&S.needMode)delete S.needMode;return r0.apply(this,arguments)}}
{const st0=start;start=function(d){const out=st0.apply(this,arguments);setTimeout(()=>{try{if(S&&S.needMode&&!S.fate&&!S.dead&&!creating)openModePick()}catch(e){}},0);return out}}
