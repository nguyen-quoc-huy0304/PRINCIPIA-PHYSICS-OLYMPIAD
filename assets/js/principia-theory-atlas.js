/* PRINCIPIA Interactive 3D Theory Atlas — lightweight, dependency-free perspective renderer. */
(() => {
  'use strict';
  if (window.PrincipiaTheoryAtlas) return;
  const MODULE = 'principia-theory-atlas';
  const DATA = [
    {id:'orbit',name:'Quỹ đạo & hấp dẫn',group:'Cơ học / Thiên văn',formula:'F = G m₁m₂ / r²',desc:'Lực hấp dẫn giảm theo bình phương khoảng cách. Kéo thanh khoảng cách để quan sát lực tương đối.',param:'distance',min:1,max:10,step:.1,value:3,unit:'m',kind:'orbit'},
    {id:'field',name:'Điện trường',group:'Điện từ học',formula:'E = k |q| / r²',desc:'Trường điện biểu diễn ảnh hưởng của điện tích lên không gian. Đổi khoảng cách và mật độ đường trường.',param:'distance',min:1,max:8,step:.1,value:2.5,unit:'m',kind:'field'},
    {id:'wave',name:'Sóng & giao thoa',group:'Sóng',formula:'y = A sin(kx − ωt)',desc:'Điều chỉnh biên độ và tần số; mô hình cập nhật hình dạng sóng theo thời gian.',param:'amplitude',min:.2,max:2,step:.05,value:1,unit:'m',kind:'wave'},
    {id:'spacetime',name:'Độ cong không-thời gian',group:'Tương đối rộng',formula:'Gμν + Λgμν = 8πG Tμν / c⁴',desc:'Minh họa định tính độ cong quanh khối lượng. Lưới chỉ là mô hình trực quan, không phải nghiệm số Einstein.',param:'mass',min:1,max:8,step:.1,value:4,unit:'M',kind:'spacetime'},
    {id:'atom',name:'Mô hình xác suất nguyên tử',group:'Lượng tử',formula:'|ψ|² = mật độ xác suất',desc:'Đám mây điểm là minh họa xác suất định tính, không phải quỹ đạo electron cổ điển.',param:'spread',min:.5,max:3,step:.05,value:1.4,unit:'',kind:'atom'},
    {id:'pendulum',name:'Con lắc',group:'Dao động',formula:'T = 2π √(L/g)',desc:'Điều chỉnh chiều dài. Mô hình con lắc góc nhỏ, bỏ qua lực cản.',param:'length',min:.3,max:3,step:.05,value:1,unit:'m',kind:'pendulum'}
  ];
  const state={scene:DATA[0],rotX:-.35,rotY:.55,zoom:1,playing:true,time:0,drag:null,slider:DATA[0].value};
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
  function mount(){
    if(document.getElementById(MODULE)) return;
    const launcher=document.createElement('button');launcher.id='pta-launch';launcher.type='button';launcher.textContent='3D THEORY ATLAS';launcher.setAttribute('aria-label','Mở bản đồ lý thuyết 3D');
    const root=document.createElement('section');root.id=MODULE;root.hidden=true;root.innerHTML='<div class="pta-shell"><header class="pta-head"><div><small>PRINCIPIA / SCIENCE VISUALIZER</small><h2>Interactive 3D Theory Atlas</h2></div><button class="pta-close" aria-label="Đóng">×</button></header><nav class="pta-tabs" aria-label="Chọn mô hình"></nav><div class="pta-body"><div class="pta-stage"><canvas aria-label="Mô hình vật lý 3D tương tác"></canvas><div class="pta-hint">Kéo để xoay · cuộn để phóng to</div><div class="pta-stage-tools"><button data-action="reset">Reset góc</button><button data-action="play">Tạm dừng</button></div></div><aside class="pta-info"><span class="pta-tag"></span><h3></h3><p class="pta-desc"></p><div class="pta-formula"></div><label class="pta-control"><span class="pta-param"></span><input type="range"></label><div class="pta-value"></div><div class="pta-note">Mô hình minh họa có giới hạn; xem mô tả để biết giả thiết.</div></aside></div></div>';
    document.body.append(launcher,root);
    const nav=root.querySelector('.pta-tabs');
    DATA.forEach(d=>{const b=document.createElement('button');b.type='button';b.dataset.scene=d.id;b.textContent=d.name;nav.append(b)});
    launcher.addEventListener('click',()=>open());root.querySelector('.pta-close').addEventListener('click',close);
    root.addEventListener('click',e=>{if(e.target===root)close();const action=e.target.closest('[data-action]')?.dataset.action;if(action==='reset'){state.rotX=-.35;state.rotY=.55;state.zoom=1;}if(action==='play'){state.playing=!state.playing;e.target.textContent=state.playing?'Tạm dừng':'Tiếp tục';}});
    nav.addEventListener('click',e=>{const id=e.target.closest('[data-scene]')?.dataset.scene;if(id)select(id)});
    const slider=root.querySelector('input[type=range]');slider.addEventListener('input',()=>{state.slider=Number(slider.value);updateValue()});
    const canvas=root.querySelector('canvas');canvas.addEventListener('pointerdown',e=>{state.drag={x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId)});
    canvas.addEventListener('pointermove',e=>{if(!state.drag)return;state.rotY+=(e.clientX-state.drag.x)*.008;state.rotX=clamp(state.rotX+(e.clientY-state.drag.y)*.008,-1.4,1.4);state.drag={x:e.clientX,y:e.clientY}});
    canvas.addEventListener('pointerup',()=>state.drag=null);canvas.addEventListener('pointercancel',()=>state.drag=null);
    canvas.addEventListener('wheel',e=>{e.preventDefault();state.zoom=clamp(state.zoom*Math.exp(-e.deltaY*.001),.65,2.2)},{passive:false});
    window.addEventListener('resize',resize);select(state.scene.id);resize();requestAnimationFrame(frame);
  }
  function open(){const r=document.getElementById(MODULE);r.hidden=false;document.body.classList.add('pta-open');resize()}
  function close(){const r=document.getElementById(MODULE);r.hidden=true;document.body.classList.remove('pta-open')}
  function select(id){state.scene=DATA.find(x=>x.id===id)||DATA[0];state.slider=state.scene.value;const r=document.getElementById(MODULE);r.querySelectorAll('[data-scene]').forEach(b=>b.setAttribute('aria-current',String(b.dataset.scene===id)));r.querySelector('.pta-tag').textContent=state.scene.group;r.querySelector('h3').textContent=state.scene.name;r.querySelector('.pta-desc').textContent=state.scene.desc;r.querySelector('.pta-formula').textContent=state.scene.formula;r.querySelector('.pta-param').textContent=state.scene.param;r.querySelector('.pta-note').textContent=state.scene.kind==='spacetime'?'Lưới cong minh họa định tính, không biểu diễn nghiệm vật lý chính xác.':state.scene.kind==='atom'?'Các chấm là phân bố xác suất minh họa; không mô tả electron quay quanh hạt nhân.':'Mô phỏng giản lược, giả thiết được nêu ở mô tả.';
    const s=r.querySelector('input[type=range]');s.min=state.scene.min;s.max=state.scene.max;s.step=state.scene.step;s.value=state.slider;updateValue()}
  function updateValue(){const r=document.getElementById(MODULE);if(!r)return;r.querySelector('.pta-value').textContent=state.scene.param+': '+state.slider.toFixed(2)+' '+state.scene.unit}
  function resize(){const r=document.getElementById(MODULE);if(!r||r.hidden)return;const c=r.querySelector('canvas'),box=c.getBoundingClientRect(),d=Math.min(window.devicePixelRatio||1,1.5);c.width=Math.max(1,Math.floor(box.width*d));c.height=Math.max(1,Math.floor(box.height*d));}
  function rotate(p){let [x,y,z]=p;const cy=Math.cos(state.rotY),sy=Math.sin(state.rotY),cx=Math.cos(state.rotX),sx=Math.sin(state.rotX);let xx=x*cy-z*sy,zz=x*sy+z*cy;return [xx,y*cx-zz*sx,y*sx+zz*cx]}
  function project(p,w,h){const q=rotate(p),f=430*state.zoom/(4.8+q[2]);return [w/2+q[0]*f,h/2-q[1]*f,f]}
  function drawLine(ctx,w,h,a,b,color,width=1){const A=project(a,w,h),B=project(b,w,h);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(A[0],A[1]);ctx.lineTo(B[0],B[1]);ctx.stroke()}
  function sphere(ctx,w,h,pos,rad,color){const p=project(pos,w,h),r=Math.max(2,p[2]*rad);const g=ctx.createRadialGradient(p[0]-r*.35,p[1]-r*.4,r*.08,p[0],p[1],r);g.addColorStop(0,'#fff');g.addColorStop(.25,color);g.addColorStop(1,'#101525');ctx.fillStyle=g;ctx.beginPath();ctx.arc(p[0],p[1],r,0,Math.PI*2);ctx.fill()}
  function scene(ctx,w,h){
    const d=state.scene.kind,v=state.slider,grid=ctx;grid.lineWidth=.65;grid.strokeStyle='#25354b';
    for(let i=-5;i<=5;i++){drawLine(ctx,w,h,[i,-.001,-5],[i,-.001,5],'#223047');drawLine(ctx,w,h,[-5,-.001,i],[5,-.001,i],'#223047')}
    if(d==='orbit'){sphere(ctx,w,h,[0,0,0],.65,'#e5a24c');const r=v*.28;for(let t=0;t<Math.PI*2;t+=.035)sphere(ctx,w,h,[r*Math.cos(t),0,r*Math.sin(t)],.035,'#64c8ff');drawLine(ctx,w,h,[-r,0,0],[r,0,0],'#64c8ff')}
    if(d==='field'){sphere(ctx,w,h,[0,0,0],.48,'#ff5c73');const n=16;for(let k=0;k<n;k++){let a=k*Math.PI*2/n;for(let t=.1;t<3.7;t+=.12){let rr=t*.48;const p=[rr*Math.cos(a),rr*Math.sin(a),0];sphere(ctx,w,h,p,.022,'#f6a2af')}drawLine(ctx,w,h,[.5*Math.cos(a),.5*Math.sin(a),0],[v*.35*Math.cos(a),v*.35*Math.sin(a),0],'#ff9aa8',1.3)}}
    if(d==='wave'){const amp=v;for(let z=-2;z<=2;z+=.35){let prev;for(let x=-5;x<=5;x+=.09){let y=amp*Math.sin(x*1.2+state.time*2);const p=[x,y,z];if(prev)drawLine(ctx,w,h,prev,p,'#4ac8ff',1.3);prev=p}}}
    if(d==='spacetime'){const strength=v*.12;for(let x=-4;x<=4;x+=.35){let prev;for(let z=-4;z<=4;z+=.12){const r=Math.sqrt(x*x+z*z)+.1,y=-strength*Math.exp(-r*.45);let p=[x,y,z];if(prev)drawLine(ctx,w,h,prev,p,'#a88aff');prev=p}}sphere(ctx,w,h,[0,-.3,0],.4,'#ffbd68')}
    if(d==='atom'){for(let i=0;i<520;i++){const u=(i*2.399963)%Math.PI*2;const rad=Math.sqrt((i+.5)/520)*v;const y=Math.sin(i*1.7)*rad*.35; sphere(ctx,w,h,[rad*Math.cos(u),y,rad*Math.sin(u)],.012,'#8ed8ff')}sphere(ctx,w,h,[0,0,0],.22,'#ffca72')}
    if(d==='pendulum'){const L=v*1.15,angle=Math.sin(state.time*1.4)*.6;const pivot=[0,2,0],bob=[L*Math.sin(angle),2-L*Math.cos(angle),0];drawLine(ctx,w,h,pivot,bob,'#c6d3ed',2);sphere(ctx,w,h,pivot,.06,'#fff');sphere(ctx,w,h,bob,.22,'#ffc26e')}
  }
  function frame(ts){const r=document.getElementById(MODULE);if(!r)return;if(state.playing&& !r.hidden)state.time=ts/1000;const c=r.querySelector('canvas');if(!r.hidden&&c.width&&c.height){const ctx=c.getContext('2d');const w=c.width,h=c.height;ctx.clearRect(0,0,w,h);ctx.fillStyle='#090f1b';ctx.fillRect(0,0,w,h);ctx.save();ctx.scale(w/Math.max(1,c.clientWidth),h/Math.max(1,c.clientHeight));scene(ctx,c.clientWidth,c.clientHeight);ctx.restore()}requestAnimationFrame(frame)}
  window.PrincipiaTheoryAtlas=Object.freeze({open,close,scenes:DATA.map(x=>x.id)});
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();