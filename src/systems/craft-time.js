function timedCraft(fn){return function(...args){const start=practiceClock(),result=fn(...args);if(!S.dead)practiceGain('craft',start,.5);return result}}
brew=timedCraft(brew);drawTal=timedCraft(drawTal);forge=timedCraft(forge);buildZ=timedCraft(buildZ);craftPan=timedCraft(craftPan);fixPan=timedCraft(fixPan);szBuild=timedCraft(szBuild);zWork=timedCraft(zWork);mCraft=timedCraft(mCraft);
