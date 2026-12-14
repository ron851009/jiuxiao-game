function blocked(){
  if(S.jud){jdModal();return true}
  if(S.pendJ){startJudge();save();render();return true}
  if(S.flee){fleeModal();return true}
  return false;
}
