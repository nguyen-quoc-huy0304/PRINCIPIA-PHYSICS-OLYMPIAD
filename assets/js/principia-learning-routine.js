/* PRINCIPIA — evidence-informed learning routine & curiosity loop. */
(() => {
  'use strict';
  const host = typeof window !== 'undefined' ? window : globalThis;
  if (host.PrincipiaLearningRoutine) return;
  const STORE = 'principia_learning_routine_v1';
  const MAX_HISTORY = 60;
  const METHODS = Object.freeze([
    { id:'retrieval', title:'Tự truy xuất (Active Recall)', evidence:'Mạnh', steps:['Đóng tài liệu. Viết/ nói những gì nhớ được.','Tự trả lời 3 câu: là gì, vì sao, áp dụng khi nào?','Mở tài liệu đối chiếu, sửa phần thiếu.'] },
    { id:'spacing', title:'Ôn cách quãng (Spaced Practice)', evidence:'Mạnh', steps:['Ôn lại hôm nay bằng câu hỏi, không đọc lại thụ động.','Đặt lịch ôn tiếp theo dựa trên mức nhớ: 1–3–7–14 ngày là điểm bắt đầu, điều chỉnh theo hiệu quả.','Nếu quên nhiều, rút ngắn khoảng cách; nếu nhớ dễ, tăng khoảng cách.'] },
    { id:'interleaving', title:'Xen kẽ dạng bài (Interleaving)', evidence:'Khá tốt, tùy bối cảnh', steps:['Sau khi học từng dạng cơ bản, trộn 2–4 dạng bài liên quan.','Trước khi giải, nhận diện nguyên lý và lý do chọn nó.','Ghi lại dấu hiệu giúp phân biệt các dạng.'] },
    { id:'elaboration', title:'Hỏi “vì sao / như thế nào?”', evidence:'Khá tốt', steps:['Chọn một kết luận hoặc công thức.','Giải thích cơ chế, giả thiết và mối liên hệ với kiến thức cũ.','Tìm một trường hợp điều kiện không còn đúng.'] },
    { id:'worked-example', title:'Ví dụ mẫu → tự hoàn thiện', evidence:'Tốt khi mới học', steps:['Xem lời giải mẫu và nêu lý do từng bước.','Che dần các bước, tự điền phần thiếu.','Giải bài biến thể không nhìn mẫu.'] },
    { id:'dual-coding', title:'Kết hợp hình & lời (Dual Coding)', evidence:'Có ích khi biểu diễn phù hợp', steps:['Vẽ sơ đồ, đồ thị, hình lực hoặc mạch.','Gắn nhãn và giải thích bằng lời.','Che hình hoặc che chữ, dựng lại phần còn lại từ trí nhớ.'] },
    { id:'self-explanation', title:'Tự giải thích', evidence:'Khá tốt', steps:['Nói rõ tại sao mỗi bước giải hợp lệ.','Nêu dữ kiện, định luật, giả thiết đang dùng.','Tự phát hiện bước không có căn cứ.'] },
    { id:'deliberate-practice', title:'Luyện có chủ đích', evidence:'Có ích cho kỹ năng cụ thể', steps:['Chọn một lỗi/kỹ năng nhỏ đang yếu.','Làm bài ngắn có phản hồi rõ.','Sửa nguyên nhân và thử một bài tương đương.'] },
    { id:'error-analysis', title:'Sổ lỗi sai', evidence:'Hỗ trợ sửa lỗi và chuyển giao', steps:['Phân loại lỗi: khái niệm, chọn mô hình, đại số, đơn vị, giả thiết hoặc tính toán.','Viết điều cần làm khác ở lần sau.','Làm lại sau một khoảng nghỉ, không nhìn lời giải.'] },
    { id:'transfer', title:'Vận dụng sang tình huống mới', evidence:'Quan trọng để kiểm tra hiểu sâu', steps:['Đổi dữ kiện, hình vẽ, bối cảnh hoặc cách hỏi.','Tự nhận ra nguyên lý cốt lõi.','Giải và giải thích vì sao nguyên lý vẫn dùng được.'] }
  ]);
  const STAGES = Object.freeze([
    { id:'curiosity', name:'Móc tò mò', minutes:2, instruction:'Chọn một câu hỏi khiến bạn thật sự muốn biết. Viết dự đoán trước khi xem lời giải.', output:'Một câu hỏi + dự đoán.' },
    { id:'recall', name:'Gọi lại kiến thức', minutes:5, instruction:'Không nhìn tài liệu, ghi công thức, định luật và điều kiện áp dụng có liên quan.', output:'Một bản nhớ nhanh.' },
    { id:'learn', name:'Học một mảnh nhỏ', minutes:10, instruction:'Học đúng phần cần để trả lời câu hỏi. Ưu tiên ví dụ và sơ đồ; tránh mở nhiều nguồn cùng lúc.', output:'Một khái niệm được giải thích.' },
    { id:'practice', name:'Luyện chủ động', minutes:10, instruction:'Tự làm một câu, giải thích từng bước và thử một biến thể. Chỉ mở gợi ý khi đã nỗ lực.', output:'Một lời giải tự làm.' },
    { id:'close', name:'Chốt & lên lịch', minutes:3, instruction:'Ghi điều đã hiểu, một lỗi/điểm chưa rõ và lịch ôn tiếp. Dừng đúng lúc; không cần kéo dài để giữ chuỗi.', output:'Một ghi chú + lịch ôn.' }
  ]);
  const DEFAULTS = { question:'Vì sao hiện tượng này xảy ra?', completedDays:[], sessions:[], savedMethods:[] };
  function validDateKey(value) { return typeof value==='string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value+'T00:00:00')); }
  function todayKey(date=new Date()) { return date.getFullYear()+'-'+String(date.getMonth()+1).padStart(2,'0')+'-'+String(date.getDate()).padStart(2,'0'); }
  function safeState(raw) {
    const value=raw&&typeof raw==='object'?raw:{};
    return { question:typeof value.question==='string'?value.question.slice(0,180):DEFAULTS.question,
      completedDays:Array.isArray(value.completedDays)?[...new Set(value.completedDays.filter(validDateKey))].slice(-365):[],
      sessions:Array.isArray(value.sessions)?value.sessions.filter(x=>x&&validDateKey(x.date)&&typeof x.question==='string').slice(-MAX_HISTORY).map(x=>({date:x.date,question:x.question.slice(0,180),minutes:Math.min(180,Math.max(0,Number(x.minutes)||0))})):[],
      savedMethods:Array.isArray(value.savedMethods)?[...new Set(value.savedMethods.filter(id=>METHODS.some(m=>m.id===id)))]:[] };
  }
  function load() { try { return safeState(JSON.parse(localStorage.getItem(STORE)||'{}')); } catch (_) { return safeState({}); } }
  let state=typeof localStorage!=='undefined'?load():safeState({});
  function persist() { try { localStorage.setItem(STORE,JSON.stringify(state)); return true; } catch (_) { return false; } }
  function routine(minutes=30, question=state.question) {
    const total=Math.max(10,Math.min(90,Math.round(Number(minutes)||30)));
    const stages=STAGES.map(s=>({...s}));
    let allocated=stages.reduce((sum,s)=>sum+s.minutes,0);
    if(total!==allocated){ const adjustable=stages.slice(1,4); const each=Math.floor((total-stages[0].minutes-stages[4].minutes)/adjustable.length); adjustable.forEach(s=>s.minutes=each); stages[4].minutes=total-stages[0].minutes-adjustable.reduce((sum,s)=>sum+s.minutes,0); }
    return { question:String(question||state.question).trim().slice(0,180), totalMinutes:total, stages };
  }
  function saveQuestion(value) { if(typeof value!=='string'||!value.trim()) throw new TypeError('Câu hỏi không được để trống.'); state.question=value.trim().slice(0,180); persist(); return state.question; }
  function completeSession(minutes=30, question=state.question, date=new Date()) { const key=todayKey(date); const duration=Math.min(180,Math.max(1,Math.round(Number(minutes)||30))); const q=String(question||state.question).trim().slice(0,180); state.completedDays=state.completedDays.filter(d=>d!==key).concat(key).slice(-365); state.sessions=state.sessions.concat({date:key,question:q,minutes:duration}).slice(-MAX_HISTORY); persist(); return summary(date); }
  function summary(date=new Date()) { const key=todayKey(date); return {todayCompleted:state.completedDays.includes(key),completedDays:state.completedDays.length,sessionCount:state.sessions.length,minutesTotal:state.sessions.reduce((sum,s)=>sum+s.minutes,0),recent:state.sessions.slice(-7)}; }
  function toggleMethod(id) { if(!METHODS.some(m=>m.id===id)) return false; state.savedMethods=state.savedMethods.includes(id)?state.savedMethods.filter(x=>x!==id):state.savedMethods.concat(id); persist(); return state.savedMethods.includes(id); }
  function escape(value) { return String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
  let root=null;
  function ensureRoot(){ if(root)return root; root=document.createElement('section'); root.id='principiaLearningRoutine'; root.hidden=true; root.setAttribute('role','dialog'); root.setAttribute('aria-modal','true'); root.setAttribute('aria-label','Quy trình học hiệu quả'); document.body.appendChild(root); root.addEventListener('click',onClick); return root; }
  function onClick(event){ const button=event.target.closest('[data-lr-action]'); if(!button)return; const action=button.dataset.lrAction; if(action==='close'){close();return;} if(action==='complete'){completeSession(Number(root.querySelector('[data-lr-minutes]')?.value)||30);render();return;} if(action==='method'){toggleMethod(button.dataset.method);render();} }
  function render(){ const r=ensureRoot(),sum=summary(),plan=routine(Number(r.querySelector('[data-lr-minutes]')?.value)||30); r.innerHTML='<div class="plr-shell"><header><div><small>PRINCIPIA · SCIENCE OF LEARNING</small><h2>Học sâu, nhớ lâu, vẫn giữ sức</h2></div><button data-lr-action="close">Đóng ×</button></header><p class="plr-lead">Không cần học liên tục. Tạo một vòng học ngắn có mục tiêu, truy xuất, luyện tập và nghỉ đúng lúc.</p><div class="plr-stats"><article><b>'+sum.completedDays+'</b><span>ngày học ghi nhận</span></article><article><b>'+sum.minutesTotal+'</b><span>phút học đã ghi</span></article><article><b>'+sum.sessionCount+'</b><span>phiên hoàn thành</span></article></div><label class="plr-label">Câu hỏi / mục tiêu tò mò</label><input data-lr-question maxlength="180" value="'+escape(state.question)+'"><div class="plr-controls"><label>Thời lượng<select data-lr-minutes><option value="15">15 phút</option><option value="30" selected>30 phút</option><option value="45">45 phút</option><option value="60">60 phút</option></select></label><button data-lr-action="complete">Ghi nhận phiên đã học</button></div><div class="plr-stage-list">'+plan.stages.map(s=>'<article><span>'+s.minutes+' phút</span><h3>'+escape(s.name)+'</h3><p>'+escape(s.instruction)+'</p><small>Đầu ra: '+escape(s.output)+'</small></article>').join('')+'</div><h3>Phương pháp có bằng chứng</h3><div class="plr-method-grid">'+METHODS.map(m=>'<article><h3>'+escape(m.title)+'</h3><span class="plr-evidence">Mức hỗ trợ: '+escape(m.evidence)+'</span><ol>'+m.steps.map(step=>'<li>'+escape(step)+'</li>').join('')+'</ol><button data-lr-action="method" data-method="'+m.id+'">'+(state.savedMethods.includes(m.id)?'★ Đã lưu':'☆ Lưu phương pháp')+'</button></article>').join('')+'</div><footer>Gamification chỉ hỗ trợ tiến trình; không phạt khi nghỉ, không thúc học quá sức. Câu hỏi được lưu cục bộ.</footer></div>'; const question=r.querySelector('[data-lr-question]'); question.addEventListener('change',()=>{try{saveQuestion(question.value);}catch(err){question.setCustomValidity(err.message);question.reportValidity();}}); }
  function open(){ render(); root.hidden=false; document.addEventListener('keydown',onKey); }
  function close(){ if(root)root.hidden=true; document.removeEventListener('keydown',onKey); }
  function onKey(e){if(e.key==='Escape'&&root&&!root.hidden)close();}
  function inject(){ if(document.getElementById('principiaLearningRoutineEntry'))return true; const anchor=document.getElementById('principiaLearningNavigatorEntry')||document.getElementById('principiaProMasteryEntry')||document.querySelector('button[onclick="principiaStudyMethods()"]'); if(!anchor?.parentElement)return false; const b=document.createElement('button'); b.id='principiaLearningRoutineEntry'; b.type='button'; b.className=anchor.className; b.textContent='🧠 Quy trình học khoa học'; b.addEventListener('click',open); anchor.parentElement.appendChild(b); return true; }
  function boot(){ inject(); const observer=new MutationObserver(inject); observer.observe(document.body,{childList:true,subtree:true}); }
  const api=Object.freeze({methods:()=>METHODS.map(m=>({...m,steps:[...m.steps]})),stages:()=>STAGES.map(s=>({...s})),routine,summary,saveQuestion,completeSession,toggleMethod,open,close});
  host.PrincipiaLearningRoutine=api;
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  if(typeof document!=='undefined'){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();}
})();