// Pixel illustrations, separate from the game's textures and UI.
const scenes=JSON.parse(document.querySelector('#data').textContent)
const stage=document.querySelector('#stage'), board=stage.querySelector('canvas')
const g=board.getContext('2d'), tabs=document.querySelector('#tabs'), choices=document.querySelector('#choices')
const compare=document.querySelector('#compare'), source=document.querySelector('#source')
let scene=0,pick=0,original=false
const ink='#172e38',white='#fff4d0',gold='#ffd06a'
function box(x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)}
function label(x,y,t,c=white){
 g.font='bold 8px monospace';g.fillStyle=c;g.fillText(t,x,y)
}
function frame(x,y,w,h,c=ink){
 box(x-1,y-1,w+2,h+2,'#10232e');box(x,y,w,h,c);box(x,y,w,1,'#ffffff60')
}
function face(x,y,w,h,c){
 box(x,y,w,h,c);box(x,y,w,2,'#ffffff38');box(x,y+h-2,w,2,'#0003')
 for(let j=0;j<4;j++)box(x+(j*11+y)%Math.max(1,w-3),y+2+(j*3+x)%(h-4),3,1,'#0002')
}
function ground(){
 g.drawImage(landscape,265,19,200,116,0,0,200,116)
 for(let x=0;x<200;x+=8){
  let y=93+Math.round(4*Math.sin(x*.06))
  face(x,y,8,30,'#406844');box(x,y,8,3,'#9aa855')
 }
}
function map(x,y,size){
 frame(x-2,y-2,size+4,size+4,'#ecd294')
 g.save();g.translate(x,y);g.beginPath();g.rect(0,0,size,size);g.clip()
 for(let a=0;a<size;a+=3)for(let b=0;b<size;b+=3){
  const r=Math.abs(a-size*.48-Math.sin(b*.13)*size*.19)
  box(a,b,3,3,r<size*.1?'#4994bd':r<size*.16?'#f8d990':['#739f50','#558d4e','#98b962','#528750'][(a*b+a+b)%4])
 }
 const u=Math.floor(size*.34)
 box(u,u,7,7,'#9b3f29');box(u+2,u+2,3,3,white)
 for(let k=0;k<4;k++)box(u+12-k,u+15+k,2*k+1,1,'white')
 g.restore()
}
function meter(x,y,n,c){
 for(let i=0;i<n;i++){box(x+i*6,y,5,5,ink);box(x+i*6+1,y+1,3,3,c);box(x+i*6+1,y+1,1,1,white)}
}
function travel(on){
 ground()
 if(on&&pick===2)g.drawImage(landscape,336,58,84,49,0,0,200,116)
 for(let x of [85,104]){box(x,91,7,19,'#5d382d');box(x+2,94,3,8,'#ad7451')}
 box(85,104,26,15,'#88533c');box(95,104,5,12,'#d3a072')
 meter(43,103,6,'#e05a40');meter(119,103,6,'#fcbb4c')
 if(on){
  map(152,6,42);if(pick===1)map(6,16,88);else map(10,51,43);meter(119,94,6,'#ff8050')
  if(pick!==2){frame(94,41,31,12);label(99,50,'HOME',gold);box(109,53,2,10,white)}
 }
}
function item(x,y,i){
 const c=['#79e4dd','#dd713c','#ffe885','#b38bea','#8db762'][i]
 box(x+2,y+1,8,10,ink);box(x,y+3,12,6,ink);box(x+1,y+3,10,5,c);box(x+3,y+2,6,8,c)
 box(x+3,y+3,3,2,white);box(x+4,y+8,5,2,'#0004')
}
function inventory(on,phase){
 ground();box(0,0,200,116,'#12192b99')
 frame(15,6,170,104,'#c0bfae')
 const sorted=on&&(pick!==0||phase)
 for(let i=0;i<45;i++){
  const x=20+i%9*18,y=11+Math.floor(i/9)*18+(i>=18?10:0)
  box(x,y,17,17,'#e6e6d8');box(x,y,16,16,'#434549');box(x+1,y+1,15,15,'#7a7d78')
  if(i===32){face(x+2,y+3,13,11,'#b680ce');box(x+2,y+8,13,2,'#6b467d');continue}
  if(i===43){for(let j=0;j<10;j++)box(x+2+j,y+12-j,2,2,'#8c542a');box(x+5,y+3,9,3,'#70efe0');continue}
  if(i>=9&&i<18)continue
  if(i<9){if(i<6)item(x+2,y+2,sorted?Math.floor(i/2):[1,0,2,1,2,0][i]);continue}
  if(i%4!==0&&i<39){
   const move=on&&pick===1&&phase&&i>=18&&i<27
   item(x+2,y+2-(move?28:0),i%5)
  }
 }
 if(on&&pick===2){
  frame(115,30,78,28,'#332342')
  for(let j=0;j<5;j++)item(118+j*15,38,j)
 }else if(on&&pick===3){frame(116,70,59,14);label(122,80,'126 / 250',gold)}
 else if(on){box(79,49,4,10,ink);box(75,51,12,3,ink);box(77,49,8,3,ink)}
}
function buildHouse(on){
 ground()
 for(let i=0;i<7;i++)for(let j=0;j<4;j++){
  const x=53+i*15,y=40+j*15
  if((i<3&&j<2)||(i===3&&j>1)){if(i===3)box(x,y,15,15,'#562f27');continue}
  if(i<3){
   box(x,y,15,15,'#b0e2e488')
   if(!on||i===0)box(x,y,1,15,white)
   if(!on||j===2)box(x,y,15,1,white)
   box(x+4,y+4,2,3,'#fff8')
  }else if(i<5||j===3||(on&&pick===1&&j>=1))face(x,y,15,15,(i===4||i===6)?'#85513b':'#be804c')
 }
 if(on){
  if(pick===2){g.drawImage(board,25,0,155,81,0,0,200,116);return}
  for(let j=0;j<5;j++){
   const x=42+j*10,y=38-j*7,w=126-j*20
   box(x,y,w,7,'#48e3f188');box(x,y,w,1,'#b4ffff');box(x,y,1,7,'#b4ffff')
  }
  for(let i=0;i<7;i++)for(let j=0;j<3;j++)if((i<3&&j<2)||(i>=5&&(pick!==1||j<1))){
   const x=53+i*15,y=40+j*15
   box(x,y,15,15,'#43dee977');box(x,y,15,1,'#bdffff');box(x,y,1,15,'#bdffff')
  }
  for(let i=0;i<9;i++)box(28+3*i,51-i*4,2,2,white)
  box(50,18,10,2,white);box(58,18,2,10,white)
 }
}
function wire(on){
 for(let j=0;j<6;j++)for(let i=0;i<10;i++)face(i*20,j*20,20,20,j<4?'#ab966f':'#575459')
 for(let x=10;x<190;x+=20){
  box(x,53,20,4,'#a93326');box(x+5,50,10,10,'#d33b27')
  if(on){frame(x+3,36,14,11);label(x+5,45,String(15-(x-10)/20))}
 }
 face(10,47,18,16,'#844235');box(9,30,5,18,'#872a23');box(7,26,9,10,'#ff6731');box(9,27,5,5,gold)
 if(on){
  for(let i=0;i<116;i+=5)box(130,i,2,3,'#83ffff')
  for(let i=0;i<200;i+=5)box(i,75,3,2,'#83ffff')
  frame(62,6,74,14);label(67,16,'REDSTONE DUST')
  if(pick===3){frame(140,80,20,20,'#ed6252');box(143,83,14,14,'#703838');label(147,94,'!',white)}
 }
}
function cave(on){
 for(let x=0;x<200;x+=10)for(let y=0;y<116;y+=10){
  face(x,y,10,10,['#584b50','#625154','#8e7564','#443e49'][(x/10*3+y/10)%4])
  if(Math.abs(x-85)<25+y*.32&&y>17&&y<80)box(x,y,10,10,'#19232c')
 }
 box(0,79,101,18,'#48788a');box(0,80,100,2,'#85cacf')
 const glow=g.createRadialGradient(152,54,1,152,54,113)
 glow.addColorStop(0,on?'#ffbe5377':'#080f1abb');glow.addColorStop(1,'#061127cb')
 box(0,0,200,116,glow)
 box(151,60,7,50,'#77402d');box(149,52,11,12,'#ff962d');box(152,46,5,12,white)
 const top=on?74:36
 frame(-4,top,on?34:58,80,'#b4aca2')
 for(let i=0;i<(on?3:5);i++)face(i*10,top+5,9,64,'#894c2e')
 for(let x=0;x<200;x+=5){
  const y=on?109+Math.sin(x)*5:64+Math.sin(x)*18
  box(x,y,5,72,'#e35025af');box(x,y+7,5,72,'#ffab2aaf')
 }
 meter(99,100,5,'#ed7a32');meter(129,100,3,on?gold:ink)
}
function woods(on,phase){
 ground()
 for(let j=0;j<3;j++){
  const x=13+j*57
  if(on){box(x,14+j*3,43,6,'#d1afac');box(x+10,8+j*3,20,10,'#fff1d0')}
  box(x,13+j*3,43,4,'#fff6d6')
 }
 face(16,28,13,70,'#774a33')
 for(let i=0;i<9;i++)face(i*9-8,5+(i*7)%19,21,26,i%2?'#375b42':'#58804b')
 for(let i=0;i<12;i++)face(54+i*9,100+(i%2)*3,10,14,'#847d6e')
 box(123,78,33,20,'#bd5826');box(150,80,20,9,'#ed8e3d');box(167,80,6,9,white)
 for(let x of [104,125]){box(x,60,9,13,ink);box(x+2,63,5,9,'#f4bc87')}
 box(104,70,30,23,'#e77d35');box(104,85,30,8,white)
 for(let x of [109,126])box(x,81,3,on&&phase?1:4,ink)
 box(117,85,5,3,ink)
 if(on){
  for(let i=0;i<9;i++)box(12+i*9,40+(i*13+phase*12)%42,4,3,i%2?'#ef9f43':'#adb749')
  for(let i=0;i<3;i++){box(66+7*i,96-i*6,5,3,white);box(70+7*i,90-i*6,1,7,white)}
 }
}
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let timer
function buttonIn(parent,click){
 const button=document.createElement('button')
 button.onclick=click
 parent.append(button)
 return button
}
scenes.forEach(({title},i)=>{
 buttonIn(tabs,()=>{scene=i;pick=0;original=false;render()}).textContent=title
})
const pins=[],rows=[]
for(let i=0;i<4;i++){
 const select=()=>{pick=i;original=false;render()}
 pins.push(buttonIn(stage,select))
 rows.push(buttonIn(choices,select))
 pins[i].textContent=i+1
 rows[i].innerHTML='<b></b><span></span>'
 rows[i].firstChild.textContent=i+1
}
function render(){
 const {points}=scenes[scene]
 Array.from(tabs.children).forEach((b,i)=>b.setAttribute('aria-pressed',i===scene))
 points.forEach(({heading,name,x,y},i)=>{
  const pin=pins[i],row=rows[i]
  pin.style.left=x+'%';pin.style.top=y+'%'
  pin.setAttribute('aria-label',heading);pin.hidden=original
  row.children[1].textContent=heading
  for(const el of [pin,row])el.setAttribute('aria-pressed',i===pick&&!original)
 })
 compare.setAttribute('aria-pressed',original)
 compare.textContent=original?'回到图鉴':'原版示意'
 document.querySelector('#mode').textContent=original?'原版示意':'整合包示意'
 const point=points[pick]
 document.querySelector('#effect').textContent=original?'原版视角':point.detail
 source.href=point.url;source.textContent=point.name+' ↗';source.hidden=original;source.style.display=original?'none':'block'
 window.dispatchEvent(new Event('scenechange'))
 clearTimeout(timer)
 const draw=phase=>{
  g.clearRect(0,0,200,116)
  ;[travel,inventory,buildHouse,wire,cave,woods][scene](!original,phase)
 }
 draw(1)
 if(!original&&!reduced.matches&&(scene===5||(scene===1&&pick<2))){
  draw(0)
  timer=setTimeout(()=>draw(1),580)
 }
}
compare.onclick=()=>{original=!original;render()}
reduced.addEventListener('change',render)
render()
