const xjMod=()=>S.xj>=80?1.1:S.xj>=50?1:S.xj>=30?.8:.6;
const hurt=()=>(S.inj||0)>0;
const wxMod=()=>1+(S.wx-5)*.04;
