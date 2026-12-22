const COUNT=63, $=s=>document.querySelector(s);
const canvas=$('canvas'),ctx=canvas.getContext('2d');
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const frames=[];let current=0,drawn=-1,done=0;

$('.grid').innerHTML=[1,2,3,4,5,6].map(n=>`<article class="card glass"><div class="photo">Dress ${n} photo</div><h3>[Dress name ${n}]</h3><p>[Price]</p></article>`).join('');

function size(){const d=Math.min(devicePixelRatio||1,2);canvas.width=canvas.clientWidth*d;canvas.height=canvas.clientHeight*d;drawn=-1}
function draw(i){
  let img=frames[i];for(let k=1;!img&&k<COUNT;k++)img=frames[i-k]||frames[i+k];
  if(!img)return;
  const d=canvas.width/canvas.clientWidth,W=canvas.width,H=canvas.height;
  const top=56*d,bottom=0;               // space for header
  const s=Math.min(W/img.width,(H-top-bottom)/img.height); // contain: never crops
  const w=img.width*s,h=img.height*s,x=(W-w)/2,y=top+(H-top-bottom-h)/2;
  ctx.fillStyle='#0B3D2E';ctx.fillRect(0,0,W,H);ctx.drawImage(img,x,y,w,h);
  // feather the frame edges into the page colour
  const fade=(x0,y0,x1,y1,rx,ry,rw,rh)=>{const g=ctx.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,'#0B3D2E');g.addColorStop(1,'#0B3D2E00');ctx.fillStyle=g;ctx.fillRect(rx,ry,rw,rh)};
  const f=w*.14,v=h*.07;
  fade(x,0,x+f,0,x-1,y,f+1,h);fade(x+w,0,x+w-f,0,x+w-f,y,f+1,h);
  fade(0,y,0,y+v,x,y-1,w,v+1);fade(0,y+h,0,y+h-v,x,y+h-v,w,v+1);
}
const clamp=n=>Math.max(0,Math.min(1,n));
function tick(){
  // whole page scroll -> whole sequence
  const max=document.documentElement.scrollHeight-innerHeight;
  const p=max>0?clamp(scrollY/max):0;
  current+=(p-current)*.18;if(Math.abs(p-current)<.0005||still)current=p;
  const i=Math.round(current*(COUNT-1));
  if(i!==drawn){draw(i);drawn=i}
  requestAnimationFrame(tick);
}
function load(i){return new Promise(res=>{const img=new Image();
  img.onload=()=>{frames[i]=img;end()};img.onerror=end;
  img.src=`frames/${String(i+1).padStart(3,'0')}.webp`;
  function end(){done++;const pc=Math.round(done/COUNT*100)+'%';$('.loader i').style.width=pc;$('.loader span').textContent=pc;res()}})}
addEventListener('resize',size);size();
Promise.all(Array.from({length:COUNT},(_,i)=>load(i))).then(()=>{$('.loader').remove();drawn=-1;tick();reveal()});
$('form').addEventListener('submit',e=>{e.preventDefault();$('output').textContent='Preview only: this form is not connected yet, so nothing was sent.'});
function reveal(){
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.1});
  document.querySelectorAll('.glass').forEach(el=>{el.classList.add('fade');io.observe(el)});
}
