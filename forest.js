// Dusk in a mountain valley. All coordinates are in landscape pixels.
const ctx=document.querySelector('canvas').getContext('2d')
let seed=193
function rand(n){seed=(seed*16807)%2147483647;return Math.floor(seed/2147483647*n)}
function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.floor(x),Math.floor(y),w,h)}
let sky=ctx.createLinearGradient(0,0,0,111)
sky.addColorStop(0,'#84c5d1');sky.addColorStop(.64,'#ffe1a8');sky.addColorStop(1,'#ffa077')
rect(0,0,480,160,sky)
for(let i=0;i<20;i++){
 let x=rand(480),y=rand(64)+6
 rect(x,y,rand(42)+12,2,'#fff1ce88');rect(x+9,y-3,rand(22)+4,3,'#fff1ce88')
}
for(let y=-17;y<=17;y++){
 let r=Math.round(Math.sqrt(300-y*y))
 rect(311-r,66+y,2*r,1,'#fff9d6')
}
for(const [offset,color,amp] of [[0,'#ca9390',40],[23,'#897c90',34],[55,'#506878',24]]){
 for(let x=0;x<480;x+=3){
 let u=x+offset
 let y=106-Math.floor((Math.abs(Math.sin(u*.021+1.5))*.7+Math.sin(u*.09)*.13+.15)*amp)+rand(3)
 rect(x,y,3,110-y,color)
 }
}
rect(0,108,480,52,'#80adb1')
for(let i=0;i<510;i++){
 const x=rand(480),y=108+rand(52)
 rect(x,y,rand(12)+2,1,Math.abs(x-306)<rand(24)?'#ffe4a4':['#a9cac3','#638e9c','#709ca5'][rand(3)])
}
function pine(x,y,h,shade,light){
 rect(x-1,y-h,2,h,shade)
 for(let i=0;i<4;i++){
  let w=Math.floor(h*(.09+i*.025))
  for(let j=0;j<=w;j++){
   let top=y-h+i*Math.floor(h*.16)+2*j
   rect(x-j,top,2*j+1,2,shade);rect(x-j,top,Math.ceil(j*.65),2,light)
  }
 }
}
for(let x=0;x<480;x+=3){
 let y=110-Math.floor(Math.abs(x-294)*.12+Math.sin(x*.05)*3)
 if(Math.abs(x-294)>42){rect(x,y,3,112-y,'#28535e');pine(x,y,rand(16)+6,'#28535e','#386674')}
}
for(let x=0;x<480;x+=4){
 let y=Math.min(163,Math.floor(154-Math.abs(x-270)*.21+7*Math.sin(x*.037)))
 if(x>246&&x<325)continue
 rect(x,y,4,160-y,'#163e46');rect(x,y,4,3,'#588466')
 if(rand(4)==0)pine(x,y,rand(31)+17,'#163e46','#2e5953')
}
rect(342,119,76,41,'#153a40');rect(342,118,76,4,'#c29650')
rect(356,91,45,27,'#734437')
for(let i=0;i<7;i++)rect(356,91+i*4,45,2,'#a65b37')
rect(387,73,6,17,'#553c39')
for(let i=0;i<9;i++){rect(348+i*2,94-i*2,60-i*4,3,'#542f34');rect(348+i*2,93-i*2,38-i*4,2,'#c05e39')}
rect(374,101,8,17,'#452f31')
for(let x of [360,387])for(let j=0;j<2;j++)for(let k=0;k<2;k++)rect(x+j*5,101+k*6,4,5,'#ffdf7f')
for(let i=0;i<5;i++)rect(389+i*3,66-i*6,5+i,4,'#fff3d177')
for(let x of [16,38,61,431,452,476])pine(x,150,rand(52)+65,'#102f38','#17464b')
for(let x=0;x<480;x+=2)rect(x,159-20*Math.pow(Math.abs(x-240)/240,3)-rand(3),2,30,'#102f38')
