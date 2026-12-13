// Original pixel diagrams. Both halves use the same landscape and viewpoint.
const landscape=document.querySelector('.hero canvas')
// Original 18-unit lettering. Draw the bevel underneath each complete face.
{
 const pen=document.querySelector('h1 canvas').getContext('2d')
 const letters=[
  // 原
  [[2,0,16,2],[2,2,2,11],[1,12,2,4],[0,15,2,3],[10,2,3,2],[6,4,11,2],[6,6,2,6],[15,6,2,6],[8,7,7,2],[8,10,7,2],[10,12,3,6],[8,16,2,2],[6,13,2,3],[4,15,2,2],[14,13,2,3],[16,15,2,2]],
  // 版
  [[1,1,2,12],[0,13,2,5],[5,0,2,5],[3,4,5,2],[3,9,4,2],[5,11,2,7],[9,1,2,12],[11,1,4,2],[15,0,3,2],[8,13,2,5],[11,5,7,2],[15,7,2,3],[11,8,2,3],[12,10,4,3],[13,13,2,2],[11,15,2,2],[10,16,2,2],[15,15,2,2],[16,16,2,2]],
  // 生
  [[8,0,3,17],[3,1,3,4],[2,4,15,2],[1,6,3,2],[0,8,2,2],[3,10,13,2],[0,16,18,2]],
  // 存
  [[6,0,3,4],[0,2,18,2],[5,4,3,2],[4,6,3,2],[2,8,3,2],[0,10,3,2],[3,9,2,9],[9,6,8,2],[14,8,2,1],[12,9,3,1],[11,10,3,8],[7,11,11,2],[9,16,2,2]],
  // +
  [[6,2,4,14],[1,7,14,4]]
 ]
 letters.forEach((strokes,i)=>{
  for(const [offset,color] of [[2,'#533536'],[1,'#b1713d'],[0,i===4?'#ffcf58':'#fff3cc']]){
   pen.fillStyle=color
   for(const [x,y,w,h] of strokes)pen.fillRect(i*20+x,y+offset,w,h)
  }
 })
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
