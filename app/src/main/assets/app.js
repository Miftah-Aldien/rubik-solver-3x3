(()=>{'use strict';
const FACES=['U','R','F','D','L','B'], COLORS=['#f4f4f0','#d93636','#21a65b','#ffd52a','#ff8c22','#2677dc'];
const colorNames={'#f4f4f0':'PUTIH','#d93636':'MERAH','#ff8c22':'ORANYE','#ffd52a':'KUNING','#21a65b':'HIJAU','#2677dc':'BIRU','#252b36':'KOSONG'};
const FACE_EL={U:'top',D:'bottom',F:'front',B:'back',R:'right',L:'left'};
const V={U:[0,1,0],D:[0,-1,0],F:[0,0,1],B:[0,0,-1],R:[1,0,0],L:[-1,0,0]};
let state={},active='#f4f4f0',rx=-25,ry=-35,history=[],future=[],movesDone=[],solution=[],step=0,animating=false,drag=null,dragMoved=false;
const $=id=>document.getElementById(id), cube=$('cube'), status=$('status');
const clone=s=>JSON.parse(JSON.stringify(s));
function resetState(){FACES.forEach((f,i)=>state[f]=Array(9).fill(COLORS[i]));}
function coords(face,i){let r=Math.floor(i/3),c=i%3;switch(face){
case'U':return {p:[c-1,1,r-1],n:[0,1,0]};
case'D':return {p:[c-1,-1,1-r],n:[0,-1,0]};
case'F':return {p:[c-1,1-r,1],n:[0,0,1]};
case'B':return {p:[1-c,1-r,-1],n:[0,0,-1]};
case'R':return {p:[1,1-r,1-c],n:[1,0,0]};
case'L':return {p:[-1,1-r,c-1],n:[-1,0,0]};
}}
function keyVec(v){return v.join(',')}
function indexFor(p,n){
 let f=FACES.find(x=>keyVec(V[x])===keyVec(n));if(!f)return null;let x=p[0],y=p[1],z=p[2],r,c;
 switch(f){case'U':r=z+1;c=x+1;break;case'D':r=1-z;c=x+1;break;case'F':r=1-y;c=x+1;break;case'B':r=1-y;c=1-x;break;case'R':r=1-y;c=1-z;break;case'L':r=1-y;c=z+1;break;}
 return {f,i:r*3+c};
}
function rot(v,n,dir){ // quarter turn around outward normal; dir=1 clockwise
 let dot=v[0]*n[0]+v[1]*n[1]+v[2]*n[2], cross=[n[1]*v[2]-n[2]*v[1],n[2]*v[0]-n[0]*v[2],n[0]*v[1]-n[1]*v[0]];
 // -90 clockwise: v' = dot*n - cross + (v-dot*n)?? Rodrigues
 return v.map((a,k)=>dot*n[k]-dir*cross[k]);
}
function turn(token,record=true){
 let face=token[0],prime=token.includes("'"),twice=token.includes('2'),n=V[face];if(!n)return;
 if(record){history.push(clone(state));if(history.length>120)history.shift();future=[];movesDone.push(token);if(movesDone.length>300)movesDone.shift();}
 let old=clone(state), next=clone(state), count=twice?2:1, dir=prime?-1:1;
 for(let k=0;k<count;k++){
  next=clone(state);
  FACES.forEach(f=>{for(let i=0;i<9;i++){let {p, n:normal}=coords(f,i),dot=p[0]*n[0]+p[1]*n[1]+p[2]*n[2];
   if(dot===1){let pp=rot(p,n,dir),nn=rot(normal,n,dir),dest=indexFor(pp,nn);if(dest)next[dest.f][dest.i]=state[f][i];}
  }});
  state=next;
 }
 render();updateCounters();
}
function render(){document.querySelectorAll('.face').forEach(el=>{let f=el.dataset.face;el.innerHTML='';state[f].forEach((col,i)=>{let b=document.createElement('button');b.className='sticker';b.style.background=col;b.setAttribute('aria-label',f+' '+(i+1));b.addEventListener('click',()=>{if(dragMoved)return;history.push(clone(state));future=[];state[f][i]=active;render();setStatus('Stiker '+f+' '+(i+1)+' diubah menjadi '+colorNames[active]+'.');});el.appendChild(b);});});updateCounters();}
function updateCounters(){$('moveCount').textContent=movesDone.length+' MOVES';$('undo').disabled=!history.length;$('redo').disabled=!future.length;}
function setStatus(t){status.textContent=t;}
function applyView(){cube.style.transform=`rotateX(${rx}deg) rotateY(${ry}deg)`;}
function invert(t){return t.endsWith('2')?t:t.endsWith("'")?t[0]:t+"'";}
function runSequence(seq,record=true,done){if(animating)return;animating=true;let i=0,delay=Number($('speed').value);function tick(){if(i>=seq.length){animating=false;if(done)done();return;}turn(seq[i++],record);setTimeout(tick,delay);}tick();}
function randomScramble(){let out=[],last='';for(let i=0;i<22;i++){let f;do{f=FACES[Math.floor(Math.random()*6)];}while(f===last);last=f;out.push(f+(Math.random()<.33?"'":Math.random()<.5?'2':''));}return out;}
function paintAlgorithm(seq){solution=seq.slice();step=0;$('algorithm').textContent=seq.length?seq.join('  '):'Kubus sudah terselesaikan';$('stepLabel').textContent=seq.length+' LANGKAH';}
function stepApply(index){if(index<0||index>=solution.length)return;turn(solution[index],true);step=index+1;$('stepLabel').textContent=step+' / '+solution.length;}
function validateAndString(){
 let centers={};FACES.forEach(f=>centers[state[f][4]]=f);
 if(Object.keys(centers).length!==6)throw Error('Setiap kotak tengah harus memiliki warna yang berbeda.');
 let counts={};FACES.forEach(f=>state[f].forEach(c=>counts[c]=(counts[c]||0)+1));
 let vals=Object.keys(centers);if(vals.some(c=>counts[c]!==9)||vals.length!==6)throw Error('Setiap warna harus muncul tepat 9 kali. Periksa kembali input warna.');
 let str=FACES.map(f=>state[f].map(c=>centers[c]||'?').join('')).join('');
 if(str.includes('?'))throw Error('Ada warna yang tidak cocok dengan warna tengah.');
 return str;
}
function getSolver(){if(typeof window.Cube==='undefined')throw Error('Mesin solver belum termuat. Periksa file cube.min.js pada proyek.');return window.Cube;}
$('solve').onclick=()=>{
 if(animating)return;
 try{let C=getSolver(),facelets=validateAndString();setStatus('Menyiapkan mesin solver Kociemba…');$('solve').disabled=true;
 setTimeout(()=>{try{C.initSolver();let c=C.fromString(facelets);if(c.isSolved()){paintAlgorithm([]);setStatus('Kubus sudah terselesaikan.');$('solve').disabled=false;return;}let alg=c.solve(22);if(!alg)throw Error('Solusi tidak ditemukan.');let seq=alg.trim().split(/\s+/).filter(Boolean);paintAlgorithm(seq);setStatus('Solusi ditemukan: '+seq.length+' gerakan. Memutar animasi…');$('solve').disabled=false;runSequence(seq,true,()=>setStatus('Selesai! Kubus sudah terselesaikan.'));}catch(e){$('solve').disabled=false;setStatus(e.message||'Gagal menyelesaikan kubus.');}},40);
 }catch(e){setStatus(e.message);}
};
$('scramble').onclick=()=>{if(animating)return;history.push(clone(state));future=[];let seq=randomScramble();movesDone=[];paintAlgorithm([]);setStatus('Mengacak kubus…');runSequence(seq,true,()=>setStatus('Pengacakan selesai. Tekan Selesaikan untuk mencari solusi.'));};
$('reset').onclick=()=>{if(animating)return;history.push(clone(state));future=[];resetState();movesDone=[];paintAlgorithm([]);render();setStatus('Kubus dikembalikan ke kondisi terselesaikan.');};
$('undo').onclick=()=>{if(animating||!history.length)return;future.push(clone(state));state=history.pop();render();setStatus('Perubahan sebelumnya dipulihkan.');};
$('redo').onclick=()=>{if(animating||!future.length)return;history.push(clone(state));state=future.pop();render();setStatus('Perubahan berikutnya diterapkan.');};
document.querySelectorAll('[data-move]').forEach(b=>b.onclick=()=>{if(!animating){turn(b.dataset.move);setStatus('Gerakan '+b.dataset.move+' diterapkan.');}});
$('stepBack').onclick=()=>{if(step<=0)return;let seq=solution.slice(0,step).reverse().map(invert);runSequence(seq,true,()=>{step=Math.max(0,step-1);$('stepLabel').textContent=step+' / '+solution.length;});};
$('stepNext').onclick=()=>{if(step<solution.length)stepApply(step);};
$('play').onclick=()=>{if(!solution.length||animating)return;let seq=solution.slice(step);runSequence(seq,true,()=>{step=solution.length;$('stepLabel').textContent=step+' / '+solution.length;setStatus('Pemutaran langkah selesai.');});};
document.querySelectorAll('.swatch').forEach(b=>b.onclick=()=>{active=b.dataset.color;document.querySelectorAll('.swatch').forEach(x=>x.classList.toggle('selected',x===b));$('activeName').textContent=colorNames[active]||'WARNA';});
$('speed').oninput=()=>{$('speedLabel').textContent=$('speed').value+' ms';};
$('scene').addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,rx,ry};dragMoved=false;$('scene').setPointerCapture(e.pointerId);});
$('scene').addEventListener('pointermove',e=>{if(!drag)return;let dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.abs(dx)+Math.abs(dy)>5)dragMoved=true;ry=drag.ry+dx*.65;rx=drag.rx-dy*.65;applyView();});
function endDrag(){drag=null;setTimeout(()=>dragMoved=false,80);}
$('scene').addEventListener('pointerup',endDrag);$('scene').addEventListener('pointercancel',endDrag);
$('scene').addEventListener('click',e=>{if(dragMoved)e.preventDefault();});
resetState();render();applyView();paintAlgorithm([]);updateCounters();
})();
