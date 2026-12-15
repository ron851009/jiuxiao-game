$('card').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='nmIn')e.target.closest('.card').querySelector('[data-m=begin]').click()});
$('bReset').addEventListener('click',()=>{if(S&&!creating)confirmReset()});
