function enc(s){const b=new TextEncoder().encode(s);let x='';for(let i=0;i<b.length;i+=8192)x+=String.fromCharCode.apply(null,b.subarray(i,i+8192));return 'JXXL1:'+btoa(x)}
function dec(t){
  let s=(t||'').replace(/[\u200B-\u200D\uFEFF\s]+/g,'');
  const m=s.match(/JXXL1[:：]/i);
  if(m)s=s.slice(m.index+m[0].length);
  s=s.replace(/-/g,'+').replace(/_/g,'/').replace(/[^A-Za-z0-9+/=]/g,'');
  if(s.length%4)s=s.padEnd(s.length+(4-s.length%4),'=');
  const bin=atob(s);
  const u=new Uint8Array(bin.length);
  for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);
  return JSON.parse(new TextDecoder().decode(u));
}
