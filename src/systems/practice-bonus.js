const practiceBonus=()=>{const p=S.practice||{};return Math.min(20,(p.field||0)/12)+Math.min(15,(p.task||0)/12)+Math.min(15,(p.craft||0)/12)+Math.min(15,(p.sec||0)/24)};
