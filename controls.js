'use strict';
(async()=>{
 const $=id=>document.getElementById(id)
 const panel=$('keys'),edit=$('changeKey'),search=$('findKey'),mod=$('keyMod'),list=$('keyList')
 const tabs=Array.from($('keyTabs').children),capture=$('capture'),picker=$('pickKey')
 const note=$('keyNote'),check=$('checkKey'),shortcut=$('shortcut')
 let data
 try{
  const res=await fetch('controls.json')
  data=await res.json()
 }catch{
  $('keysOpen').onclick=()=>alert('按键数据未加载，请刷新重试')
  return
 }
 const store='fabric-survival/keys/'+data.pack.versionId
 const mouse=['MOUSE_LEFT','MOUSE_RIGHT','MOUSE_MIDDLE','MOUSE_4','MOUSE_5']
 const pretty={LEFT_ALT:'左 Alt',RIGHT_ALT:'右 Alt',LEFT_SHIFT:'左 Shift',RIGHT_SHIFT:'右 Shift',LEFT_CONTROL:'左 Ctrl',RIGHT_CONTROL:'右 Ctrl',SPACE:'空格',MOUSE_LEFT:'鼠标左键',MOUSE_RIGHT:'鼠标右键',MOUSE_MIDDLE:'鼠标中键',MOUSE_SCROLL_UP:'滚轮上',MOUSE_SCROLL_DOWN:'滚轮下',CAPS_LOCK:'Caps Lock',RIGHT_BRACKET:']',LEFT_BRACKET:'[',BACKSLASH:'\\',SLASH:'/',PERIOD:'.',COMMA:',',MINUS:'-',EQUAL:'='}
 const format=keys=>keys?keys.split(',').map(k=>pretty[k]||k.replace('KP_','小键盘 ')).join(' + '):'未绑定'
 function normalize(value){
  if(value==='key.keyboard.unknown'||!value)return ''
  return value.split(',').map(k=>k.trim().toUpperCase().replace(/^KEY.KEYBOARD\./,'').replace(/^KEY.MOUSE\./,'MOUSE_').replace(/^KEYPAD\./,'KP_').replaceAll('.','_').replace(/^BUTTON_([1-5])$/,(_,i)=>mouse[i-1])).join(',')
 }
 const rows=data.keys.map(([name,title,id,key,context])=>({
  name,title,id,context,vanilla:id.startsWith('key_'),ipn:id.startsWith('inventoryprofiles.json/'),
  initial:normalize(key),key:normalize(key)
 }))
 const codes={Space:'SPACE',ControlLeft:'LEFT_CONTROL',ControlRight:'RIGHT_CONTROL',ShiftLeft:'LEFT_SHIFT',ShiftRight:'RIGHT_SHIFT',AltLeft:'LEFT_ALT',AltRight:'RIGHT_ALT',BracketLeft:'LEFT_BRACKET',BracketRight:'RIGHT_BRACKET',Backquote:'GRAVE_ACCENT',Backslash:'BACKSLASH',Quote:'APOSTROPHE',CapsLock:'CAPS_LOCK',PageUp:'PAGE_UP',PageDown:'PAGE_DOWN'}
 for(const code of 'Tab Enter Backspace Delete Insert Home End Comma Period Slash Minus Equal Semicolon Pause'.split(' '))codes[code]=code.toUpperCase()
 for(const dir of ['Left','Right','Up','Down'])codes['Arrow'+dir]=dir.toUpperCase()
 for(const c of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ')codes['Key'+c]=c
 for(let i=0;i<10;i++){codes['Digit'+i]=String(i);codes['Numpad'+i]='KP_'+i}
 for(let i=1;i<=12;i++)codes['F'+i]='F'+i
 for(const k of ['Add','Subtract','Multiply','Divide','Decimal','Enter'])codes['Numpad'+k]='KP_'+k.toUpperCase()
 const available=[...new Set([...Object.values(codes),...mouse,'MOUSE_SCROLL_UP','MOUSE_SCROLL_DOWN'])]
 const valid=(r,v)=>typeof v==='string'&&(!v||(v.split(',').length<=(r.vanilla?1:5)&&v.split(',').every(k=>available.includes(k)&&(r.ipn||!k.startsWith('MOUSE_SCROLL')))))
 const changed=r=>r.key!==r.initial
 const debug=rows.find(r=>r.id==='key_key.debug.modifier')
 function combo(r,key=r.key,prefix=debug.key){
  if(!key)return ''
  return r.context==='D'?(prefix?prefix+','+key:''):key
 }
 const scopes={G:'游戏内',U:'界面内',A:'通用',S:'特定场景',D:'调试组合'}
 const context=r=>r.context==='D'?'G':r.context
 function matches(row,value){
  const prefix=row===debug?value:debug.key
  const code=combo(row,value,prefix)
  if(!code)return []
  return rows.filter(r=>r!==row&&combo(r,r.key,prefix)===code&&
   !(r.name==='Minecraft'&&row.name==='Minecraft'&&r.initial===row.initial&&!changed(r)&&value===row.initial)&&
   !['GU','UG'].includes(context(row)+context(r)))
 }
 function conditional(r){
  return r.context==='S'||/^(LEFT_|RIGHT_)(SHIFT|CONTROL|ALT)$|^MOUSE_/.test(r.key)
 }
 function rank(r){
  if(!r.conflicts.length)return 2
  return conditional(r)||r.conflicts.every(conditional)?1:0
 }
 const sceneKeys=[
  ['key_gui.xaero_minimap_settings','key_gui.xaero_open_map','key_zoomify.key.zoom',null],
  ['inventoryprofiles.json/Hotkeys.sort_inventory.main','itemscroller.json/Hotkeys.openConfigGui',null,null],
  ['litematica.json/Hotkeys.openGuiMainMenu','litematica.json/Hotkeys.togglePrintingMode','tweakeroo.json/TweakHotkeys.tweakFreeCamera',null],
  [null,'minihud.json/RendererHotkeys.debugChunkBorder','key_key.jade.show_overlay',null],
  ['key_lambdynlights.key.toggle_fps_dynamic_lighting',null,null,null],
  [null,null,null,'key_key.presencefootsteps.settings']
 ]
 function showShortcut(){
  const row=rows.find(r=>r.id===sceneKeys[scene][pick])
  shortcut.hidden=original||!row
  if(shortcut.hidden)return
  const label=({'0,0':'设置','1,1':'设置','2,0':'菜单','2,1':'切换','3,2':'显示','4,0':'切换','5,3':'设置'})[[scene,pick]]||''
  shortcut.textContent=label+' '+format(row.key)+(row.conflicts.length?' ⚠':'')
  shortcut.title=row.title+' · 修改按键'
  shortcut.dataset.alert=!!row.conflicts.length
  shortcut.onclick=()=>change(row)
 }
 window.addEventListener('scenechange',showShortcut)
 let filter=0,focusRow,proposed='',persist=true,selecting=false
 try{
  const saved=JSON.parse(localStorage.getItem(store)||'{}')
  for(const r of rows)if(valid(r,saved[r.id]))r.key=saved[r.id]
 }catch{persist=false}
 for(const name of [...new Set(rows.map(r=>r.name))].sort())mod.add(new Option(name,name))
 function update(){
  try{
   localStorage.setItem(store,JSON.stringify(Object.fromEntries(rows.filter(changed).map(r=>[r.id,r.key]))))
  }catch{persist=false}
  for(const r of rows)r.conflicts=matches(r,r.key)
  showShortcut()
  display()
 }
 function display(){
  const q=search.value.trim().toLowerCase()
  const byKey=q.startsWith('=')
  const hits=rows.filter(r=>(!mod.value||r.name===mod.value)&&
    (byKey?format(combo(r)).toLowerCase()===q.slice(1):[r.name,r.title,r.id,format(combo(r)),scopes[r.context]].join(' ').toLowerCase().includes(q)))
  const groups=[hits.filter(r=>r.key),hits.filter(r=>r.conflicts.length),hits.filter(changed),hits]
  tabs.forEach((b,i)=>{
   b.setAttribute('aria-pressed',i===filter)
   b.textContent=['已绑定','重键','已改','全部'][i]+' '+groups[i].length
  })
  const selected=groups[filter].sort((a,b)=>rank(a)-rank(b)||combo(a).localeCompare(combo(b)))
  list.replaceChildren()
  for(const r of selected){
   const b=document.createElement('button')
   b.dataset.id=r.id
   b.innerHTML='<strong></strong><kbd></kbd><span></span>'
   b.children[0].textContent=r.title
   b.children[1].textContent=format(combo(r))
   b.children[2].textContent=r.name+' · '+scopes[r.context]+(changed(r)?' · 已改':'')
   if(r.conflicts.length){
    b.className='collision'
    const desc=document.createElement('em')
    desc.textContent=(rank(r)?'按场景核对 · ':'同键 · ')+r.conflicts.slice(0,2).map(m=>m.name+' / '+m.title).join('、')+(r.conflicts.length>2?' 等 '+r.conflicts.length+' 项':'')
    b.append(desc)
   }
   if(changed(r))b.classList.add('changed')
   b.onclick=()=>change(r)
   list.append(b)
  }
  note.textContent=!selected.length?'没有匹配项':filter===1?'同键可能冲突。修饰键、鼠标或特殊场景需在游戏中确认。':'点操作改键 · 输入 =M 只查 M 键 · '+(persist?'方案保存在此浏览器':'浏览器未允许保存')
  list.scrollTop=0
 }
 tabs.forEach((b,i)=>b.onclick=()=>{filter=i;display()})
 search.oninput=mod.onchange=()=>{
  if(filter===0&&(search.value||mod.value))filter=3
  display()
 }
 function open(){
  search.value='';mod.value='';filter=0;display()
  if(!panel.open)panel.showModal()
 }
 $('keysOpen').onclick=open
 // The original catalog URL stays on the title. The adjacent key opens the editor.
 for(const item of document.querySelectorAll('#catalog li')){
  const name=item.querySelector('a').textContent
  if(!rows.some(r=>r.name===name))continue
  const button=document.createElement('button')
  button.textContent='快捷键'
  button.className='catalogKeys'
  button.setAttribute('aria-label',name+' 快捷键')
  button.onclick=()=>{
   open()
   mod.value=name;filter=3;display()
  }
  item.append(button)
 }

 function preview(value){
  proposed=value
  const other=matches(focusRow,value)
  capture.textContent=format(combo(focusRow,value))+'  ✎'
  check.dataset.alert=!!other.length
  check.textContent=other.length?'同键，可能冲突\n'+other.map(r=>r.name+' · '+r.title+'（'+scopes[r.context]+'）').join('\n'):value?'未发现相同按键组合':'保存后取消绑定'
  check.scrollTop=0
 }
 const held=new Set()
 function change(r){
  focusRow=r
  selecting=false
  $('recordHint').textContent=r.vanilla?'点按键区后按单键，或从下方选键':'点按键区后按组合键，或依次选键。解绑可清空'
  $('actionLabel').textContent=r.name+' · '+r.title+'（'+scopes[r.context]+'）'
  picker.replaceChildren(new Option('选键…',''))
  for(const k of available)if(valid(r,k))picker.add(new Option(format(k),k))
  preview(r.key)
  edit.showModal()
  capture.focus()
 }
 function accept(k,append){
  const keys=append&&!focusRow.vanilla&&proposed?proposed.split(','):[]
  const next=[...new Set([...keys,k])].join(',')
  if(valid(focusRow,next))preview(next)
  else check.textContent='此操作不支持该组合，请重新选键'
 }
 capture.onkeydown=e=>{
  selecting=false
  if(e.code==='Escape'||e.code==='Tab')return
  e.preventDefault()
  if(e.repeat)return
  const k=codes[e.code]
  if(!k){check.textContent='此键暂不支持，请用下拉列表选键';return}
  if(focusRow.vanilla&&held.size){preview(focusRow.key);check.textContent='此操作只支持单键，本次组合未录入';return}
  accept(k,held.size>0)
  held.add(e.code)
 }
 capture.onkeyup=e=>held.delete(e.code)
 capture.onblur=()=>held.clear()
 capture.onpointerdown=()=>{capture.focus()}
 picker.onchange=()=>{
  if(picker.value)accept(picker.value,selecting)
  selecting=true
  picker.value=''
 }
 $('cancelKey').onclick=()=>edit.close()
 $('unbind').onclick=()=>preview('')
 $('defaultKey').onclick=()=>{selecting=false;preview(focusRow.initial)}
 $('saveKey').onclick=()=>{
  const y=list.scrollTop
  focusRow.key=proposed;edit.close();update()
  list.scrollTop=y
  if(panel.open)note.textContent=focusRow.title+' · '+format(focusRow.key)+(focusRow.conflicts.length?' · 仍有重键':' · 已保存')
 }
 $('clearKeys').onclick=()=>{
  if(rows.some(changed)&&!confirm('清空本浏览器中的所有改键，恢复整合包默认值？'))return
  for(const r of rows)r.key=r.initial
  filter=0;update()
 }
 update()
 if(location.hash==='#keys')open()
 window.addEventListener('hashchange',()=>{if(location.hash==='#keys'&&!edit.open)open()})
 function paths(r){
  return r.id.split('/')[1].split(',').map(p=>p.split('.'))
 }
 $('readKeys').onclick=()=>$('keyFiles').click()
 $('keyFiles').onchange=async e=>{
  const updates=new Map()
  let skipped=0
  for(const f of e.target.files){
   if(f.size>2000000){skipped++;continue}
   try{
    const txt=await f.text()
    const file=f.name==='options.txt'?Object.fromEntries(txt.split(/\r?\n/).filter(l=>l.startsWith('key_')).map(l=>l.split(':'))):JSON.parse(txt)
    let found=false
    for(const r of rows){
     let value
     if(r.vanilla&&f.name==='options.txt')value=file[r.id]
     else if(r.id.startsWith(f.name+'/')){
      for(const path of paths(r)){
       value=path.reduce((o,k)=>o?.[k],file)?.keys
       if(value!==undefined)break
      }
     }
     if(typeof value!=='string')continue
     found=true
     const k=normalize(value)
     if(valid(r,k))updates.set(r,k)
     else skipped++
    }
    if(!found)skipped++
   }catch{skipped++}
  }
  e.target.value=''
  if(updates.size&&rows.some(changed)&&!confirm('用文件中的按键覆盖对应操作？其余改动将保留。'))return
  updates.forEach((k,r)=>r.key=k)
  mod.value='';search.value='';filter=0;update()
  note.textContent='已读取 '+updates.size+' 条按键'+(skipped?' · 跳过 '+skipped+' 项不支持的文件或键值':'')
 }
 function storageKey(r){
  if(r.vanilla){
   if(!r.key)return 'key.keyboard.unknown'
   const part=r.key.replace(/^KP_/,'KEYPAD_').toLowerCase().replaceAll('_','.')
   return (part.startsWith('mouse.')?'key.':'key.keyboard.')+part
  }
  if(r.ipn)return r.key.split(',').map(k=>mouse.includes(k)?'BUTTON_'+(mouse.indexOf(k)+1):k).join(',')
  return r.key
 }
 // Stored ZIP members, UTF-8, CRC32. Only whitelisted key values are written.
 function zip(files){
  const bytes=new TextEncoder(),parts=[],directory=[]
  let offset=0,dirSize=0
  function block(size,words){
   const array=new Uint8Array(size),view=new DataView(array.buffer)
   for(const [pos,num,width] of words)width===2?view.setUint16(pos,num,true):view.setUint32(pos,num,true)
   return array
  }
  for(const [path,text] of Object.entries(files)){
   const name=bytes.encode(path),body=bytes.encode(text)
   let crc=-1
   for(const value of body){
    crc^=value
    for(let bit=0;bit<8;bit++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)
   }
   const common=block(26,[[0,20,2],[2,2048,2],[8,33,2],[10,~crc],[14,body.length],[18,body.length],[22,name.length,2]])
   parts.push(block(4,[[0,0x04034b50]]),common,name,body)
   directory.push(block(6,[[0,0x02014b50],[4,20,2]]),common,block(14,[[10,offset]]),name)
   offset+=30+name.length+body.length
   dirSize+=46+name.length
  }
  const count=Object.keys(files).length
  return new Blob([...parts,...directory,block(22,[[0,0x06054b50],[8,count,2],[10,count,2],[12,dirSize],[16,offset]])],{type:'application/zip'})
 }
 $('exportPack').onclick=()=>{
  const files={'modrinth.index.json':JSON.stringify(data.pack,null,2)}
  const configs={}
  // 26.3 data version prevents the legacy numeric key converter from running.
  let options=data.options+'version:5023\n'
  for(const r of rows.filter(changed)){
   if(r.vanilla){options+=r.id+':'+storageKey(r)+'\n';continue}
   const file=r.ipn?'inventoryprofilesnext/inventoryprofiles.json':r.id.split('/')[0]
   for(const path of paths(r)){
    let node=configs[file]??={}
    for(const part of path)node=node[part]??={}
    node.keys=storageKey(r)
   }
  }
  files['overrides/options.txt']=options
  for(const [file,obj] of Object.entries(configs))files['overrides/config/'+file]=JSON.stringify(obj,null,2)
  const a=document.createElement('a')
  a.href=URL.createObjectURL(zip(files))
  a.download='Fabric-Survival-'+data.pack.versionId+'-personal.mrpack'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),30000)
  note.textContent='已生成个人包 · '+rows.filter(changed).length+' 项改键 · 请导入新实例'
 }
})()
