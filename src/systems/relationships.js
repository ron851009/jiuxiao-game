function relationKind(id){
  const p=NPC[id];
  if(!p?.met()||p.dead())return '';
  const sex=SEX[id]||'m';
  return sex===(S.sex||'m')?'same':'different';
}
function relationship(id){
  if(NPC[id].dead())return '已故';
  if(S.dao?.id===id)return '伴侶';
  if(S.relationships?.[id])return S.relationships[id].kind;
  const f=favGet(id);
  if(f<0)return '疏遠';
  return f>=35?(relationKind(id)==='same'?'朋友':'熟識'):'相識';
}
function setRelationship(id,kind){
  const type=relationKind(id);
  if(!type)return;
  const kin=(S.sex||'m')==='f'?'姊妹':'兄弟';
  const allowed=type==='same'?{朋友:30,[kin]:65,知己:45}:{知己:45};
  if(!Object.hasOwn(allowed,kind)||favGet(id)<allowed[kind]||S.dao?.id===id)return;
  (S.relationships??={})[id]={kind,m:S.m};
  save();relDetail(id);
}
const baseRelDetail=relDetail;
relDetail=function(id){
  baseRelDetail(id);
  if(!NPC[id]?.met())return;
  const type=relationKind(id),kind=relationship(id),row=$('card').querySelector('.row');
  const kin=(S.sex||'m')==='f'?'姊妹':'兄弟';
  const pairs=type==='same'?[['朋友',30],['知己',45],[kin,65]]:type==='different'?[['知己',45]]:[];
  const actions=pairs.map(([name,need])=>`<button data-m="relkind" data-id="${id}:${name}" ${kind!==name&&favGet(id)>=need&&S.dao?.id!==id?'':'disabled'}>結為${name}（好感 ${need}）</button>`).join('');
  row?.insertAdjacentHTML('beforebegin',`<h4>目前關係</h4><p>${kind}${S.relationships?.[id]&&kind!=='已故'?`・${date(S.relationships[id].m)}確認`:''}</p><div class="seg">${actions}</div>`);
};
