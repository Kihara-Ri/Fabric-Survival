// Original pixel diagrams. Both halves use the same landscape and viewpoint.
const landscape=document.querySelector('.hero canvas')
const glyphs={
 V:[17,17,17,17,17,10,4],a:[0,0,14,1,15,17,15],n:[0,0,30,17,17,17,17],
 r:[0,0,22,25,16,16,16],i:[2,0,2,2,2,2,2],
 s:[0,0,15,16,14,1,30],u:[0,0,17,17,17,17,15],v:[0,0,17,17,17,10,4],
 l:[4,4,4,4,4,4,3],' ':[]
}
const title=document.querySelector('h1 canvas')
const pen=title.getContext('2d')
let cursor=0
for(const letter of 'Vanilla survival'){
 const advance=({i:2,l:3,' ':3})[letter]||5
 for(const [offset,color] of [[2,'#553738'],[1,'#af7443'],[0,'#fff3cc']]){
  pen.fillStyle=color
  glyphs[letter].forEach((bits,y)=>{
   for(let x=0;x<advance;x++)if(bits & (1<<(advance-x-1)))pen.fillRect(cursor+x,y+offset,1,1)
  })
 }
 cursor+=advance+1
}
for(const canvas of document.querySelectorAll('.pack canvas')){
 const g=canvas.getContext('2d')
 function box(x,y,w,h,color){g.fillStyle=color;g.fillRect(x,y,w,h)}
 for(const enabled of [false,true]){
  g.save()
  if(enabled)g.translate(82,0)
  g.beginPath();g.rect(0,0,80,50);g.clip()
  g.drawImage(landscape,284,47,80,50,0,0,80,50)
  box(0,39,80,12,'#547456');box(0,39,80,2,'#96ac5c')
  switch(canvas.dataset.id){
   case 'WSIGi3v5':
    g.save()
    g.translate(enabled?61:46,enabled?32:15)
    if(enabled)g.scale(.6,.6)
    box(7,0,14,13,'#a66632');box(9,1,10,10,'#ffdc85')
    for(const x of [0,17]){
     box(x,12,11,7,'#d79b43');box(x,12,11,3,'#ffe49f')
     box(x?16:10,6,2,3,'#22785a');box(x?15:9,24,4,7,'#ddb052')
    }
    box(8,12,12,12,'#f6c558');box(11,13,6,6,'#ffedaf')
    g.restore()
    g.translate(-3,enabled?30:11)
    if(enabled)g.scale(.6,.6)
    box(0,0,34,36,'#443c39');box(0,2,32,32,'#bfbbb0')
    for(let x=1;x<30;x+=7){box(x,5,6,26,'#855036');box(x,5,6,2,'#af7750')}
    box(21,16,3,4,'#cbc5b6')
    break
   case 'dMP1Fvla':
    for(let x=0;x<80;x+=4){
     const y=(enabled?40:13)+Math.round(Math.abs(Math.sin(x*.29))* (enabled?6:18))
     box(x,y,4,40,'#df4829bf');box(x,y+4,4,40,'#ff921ce6');box(x,y+9,4,40,'#ffe461')
    }
    break
   case 'zROZDtXv':
    box(0,0,80,50,'#244950')
    for(let i=0;i<2;i++){
     g.save();g.translate(6+i*36,9)
     if(enabled){
      box(0,0,31,31,i?'#e98549':'#71b6bd')
      box(6,6,9,9,i?'#ffed97':'#d2efe1')
      for(let j=0;j<31;j++){
       let h=6+Math.round(11*Math.abs(Math.cos(j*.12+i)))
       box(j,31-h,1,h,i?'#853b44':'#2b5861')
      }
     }else{
      for(let j=-14;j<=14;j++){
       const w=Math.round(Math.sqrt(210-j*j))
       box(15-w,15+j,2*w,1,'#191c2a')
      }
      box(9,7,4,3,'#444353');box(11,11,8,8,i?'#e98549':'#71b6bd')
      box(14,14,2,2,'#222')
     }
     g.restore()
    }
    break
   case '8xarMRgl':
    box(0,0,80,50,'#cdfbff26')
    for(let x of enabled?[0,78]:[0,26,52,78])box(x,0,2,50,'#e8ffff')
    for(let y of enabled?[0,48]:[0,24,48])box(0,y,80,2,'#e8ffff')
    for(let x=6;x<72;x+=26)for(let j=0;j<4;j++)box(x+j,10-j,2,2,'#ffffffaa')
    break
   case '50dA9Sha':
    box(27,36,26,16,'#c66730');box(36,37,9,16,'#ffecd0')
    for(const x of [21,48]){box(x,enabled?10:5,11,15,'#352e35');box(x+2,enabled?11:8,7,12,'#ffcf96')}
    box(21,16,38,21,'#e77d35');box(21,30,38,7,'#fff0dd')
    for(const x of [27,49])box(x,enabled?28:24,4,enabled?2:6,'#352e35')
    box(33,29,14,9,'#ffdeb2');box(37,29,6,4,'#352e35')
    break
   case '4ueVo9s5':
    box(0,0,80,50,'#b6ab94')
    for(let x=0;x<80;x+=27){
     box(x,0,1,50,'#897d73');box(x+2,1,25,2,'#dbceaf')
     box(x,34,27,4,'#ab2621');box(x+8,31,11,10,'#dc3726')
     if(enabled){
      box(x+6,16,15,12,'#532e30')
      box(x+9,18,2,8,'#fff')
      const bits=[[7,4,7,1,7],[5,5,7,1,1],[7,1,7,1,7]][x/27]
      bits.forEach((row,y)=>{for(let j=0;j<3;j++)if(row & (4>>j))box(x+13+j*2,18+Math.floor(y*1.75),2,2,'#fff')})
     }
    }
    break
  }
  g.restore()
 }
}
