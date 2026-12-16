function personalMeet(id){
  const r=romOf(id);
  const data=PERSONAL_STORIES[id];
  if(!data||r.personalDone||favGet(id)<35||!romOk(id))return false;
  if(!passDays(10)||NPC[id].dead())return true;
  r.last=S.m;
  const [title,scene,first,second,end]=data;
  romEv={id,t:`${title}\\n${scene}`.replace('\\n','\n'),ch:[
    [first,()=>{r.personalDone=1;romAdj(id,10);favAdd(id,8);return end+'（信任+10、好感+8）'}],
    [second,()=>{r.personalDone=1;romAdj(id,8);favAdd(id,6);return end+'（信任+8、好感+6）'}],
    ['坦白自己還沒想好，與對方約個時間再談',()=>{romAdj(id,3);return '對方答應了，等你願意再提起這件事。（信任+3）'}]
  ]};
  romModal();
  return true;
}
NPC.han.romance=()=>true;
const ordinaryMeet=romMeet;
romMeet=function(id){
  if(!romOk(id)&&S.dao?.id!==id)return;
  if(!personalMeet(id))ordinaryMeet(id);
};
const ordinaryPropose=propose;
propose=function(id){if(romOk(id))ordinaryPropose(id)};
Object.assign(OH,{
  storynext:()=>continueStory(),
  relkind:value=>{const [id,kind]=value.split(':');setRelationship(id,kind)}
});
