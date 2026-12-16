function heal(){
  for(let i=0;i<11;i++)if(!passMonth())return;
  S.inj=0;S.xj=Math.min(100,S.xj+3);
  log('閉關療傷一年，傷勢痊癒。','dim');awaken('iron',.1,true);
  closeModal();
}
