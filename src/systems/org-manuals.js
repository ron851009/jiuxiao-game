SSHOP.unshift({gf:'yunbu',c:120,r:0},{gf:'qingyunxin',c:150,r:0},{gf:'panshi',c:150,r:0},{gf:'liuyun',c:500,r:1},{gf:'hantan',c:700,r:1},{gf:'zixiao',c:900,r:2},{gf:'zhenyue',c:900,r:2},{gf:'wanjian',c:3000,r:3},{gf:'jiuxiao',c:3500,r:3},{gf:'taiqing',c:5000,r:4});
ASHOP.unshift({gf:'mingxin',c:120},{gf:'baicao',c:150},{gf:'fuyin',c:600},{gf:'qianji',c:600},{gf:'guanxing',c:800},{gf:'dayan',c:3000});
{const mv=(L,id)=>{const i=L.findIndex(x=>x.gf===id);if(i>=0){const [x]=L.splice(i,1);L.splice(L.filter(y=>y.gf).length,0,x)}};mv(SSHOP,'qingyun');mv(ASHOP,'tianyan')}
