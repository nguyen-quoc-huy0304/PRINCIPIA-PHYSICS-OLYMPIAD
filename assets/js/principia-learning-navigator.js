/* PRINCIPIA Learning Navigator — knowledge map, evidence-based learner profile and daily plan. */
(() => {
  'use strict';
  if (window.PrincipiaLearningNavigator) return;
  const STORE = 'principia_learning_navigator_v1';
  const MAX_EVENTS = 500;
  const DAY = 86400000;
  const TOPICS = [
    { id:'vectors', name:'Vectơ & phân tích lực', area:'Cơ học', level:1, prereq:[], tags:['vectơ','vector','phân tích lực'] },
    { id:'kinematics', name:'Động học', area:'Cơ học', level:1, prereq:['vectors'], tags:['động học','chuyển động','vận tốc','gia tốc'] },
    { id:'newton', name:'Các định luật Newton', area:'Cơ học', level:2, prereq:['vectors','kinematics'], tags:['newton','định luật ii','lực'] },
    { id:'energy', name:'Công & năng lượng', area:'Cơ học', level:2, prereq:['kinematics'], tags:['công','năng lượng','động năng','thế năng'] },
    { id:'momentum', name:'Động lượng & va chạm', area:'Cơ học', level:3, prereq:['newton','energy'], tags:['động lượng','va chạm','xung lượng'] },
    { id:'rotation', name:'Vật rắn & chuyển động quay', area:'Cơ học', level:3, prereq:['newton','energy'], tags:['mômen','momen','chuyển động quay','vật rắn'] },
    { id:'oscillation', name:'Dao động điều hòa', area:'Dao động & sóng', level:2, prereq:['newton','kinematics'], tags:['dao động','điều hòa','con lắc'] },
    { id:'waves', name:'Sóng cơ', area:'Dao động & sóng', level:3, prereq:['oscillation'], tags:['sóng cơ','giao thoa','sóng dừng'] },
    { id:'thermo', name:'Nhiệt học & khí lý tưởng', area:'Nhiệt học', level:2, prereq:['energy'], tags:['nhiệt học','khí lý tưởng','nhiệt động'] },
    { id:'charge', name:'Điện tích & điện trường', area:'Điện học', level:1, prereq:['vectors'], tags:['điện tích','điện trường','coulomb'] },
    { id:'circuits', name:'Mạch điện một chiều', area:'Điện học', level:2, prereq:['charge'], tags:['mạch điện','định luật ôm','điện trở'] },
    { id:'magnetism', name:'Từ trường & cảm ứng điện từ', area:'Điện học', level:3, prereq:['circuits','charge'], tags:['từ trường','cảm ứng điện từ','lực lorentz'] },
    { id:'optics', name:'Quang hình học', area:'Quang học', level:1, prereq:['vectors'], tags:['quang hình','thấu kính','gương'] },
    { id:'modern', name:'Vật lý hiện đại', area:'Hiện đại', level:3, prereq:['energy','waves'], tags:['lượng tử','thuyết tương đối','quang điện'] }
  ];
  const DEFAULTS = { evidence:{}, events:[], dailyGoal:30, lastActiveAt:0 };
  let state = load();
  let panel = null;
  let activeTab = 'map';

  function load() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORE) || '{}');
      const evidence = raw.evidence && typeof raw.evidence === 'object' && !Array.isArray(raw.evidence) ? raw.evidence : {};
      const safeEvidence = {};
      TOPICS.forEach(topic => {
        const item = evidence[topic.id];
        if (!item || typeof item !== 'object') return;
        safeEvidence[topic.id] = {
          attempts: clampInt(item.attempts, 0, MAX_EVENTS),
          correct: clampInt(item.correct, 0, MAX_EVENTS),
          confidenceTotal: clampInt(item.confidenceTotal, 0, MAX_EVENTS * 3),
          updatedAt: Number.isFinite(item.updatedAt) && item.updatedAt >= 0 ? item.updatedAt : 0
        };
        safeEvidence[topic.id].correct = Math.min(safeEvidence[topic.id].correct, safeEvidence[topic.id].attempts);
        safeEvidence[topic.id].confidenceTotal = Math.min(safeEvidence[topic.id].confidenceTotal, safeEvidence[topic.id].attempts * 3);
      });
      return {
        ...DEFAULTS, evidence:safeEvidence,
        events:Array.isArray(raw.events) ? raw.events.filter(validEvent).slice(-MAX_EVENTS) : [],
        dailyGoal:[15,30,45,60,90].includes(raw.dailyGoal) ? raw.dailyGoal : 30,
        lastActiveAt:Number.isFinite(raw.lastActiveAt) && raw.lastActiveAt >= 0 ? raw.lastActiveAt : 0
      };
    } catch (_) { return { ...DEFAULTS, evidence:{}, events:[] }; }
  }
  function clampInt(value, min, max) {
    const number = Number(value);
    return Number.isSafeInteger(number) ? Math.max(min, Math.min(max, number)) : 0;
  }
  function validEvent(item) {
    return item && typeof item.topicId === 'string' && TOPICS.some(topic => topic.id === item.topicId)
      && typeof item.correct === 'boolean' && Number.isFinite(item.at) && item.at >= 0;
  }
  function save() {
    try { localStorage.setItem(STORE, JSON.stringify(state)); return true; }
    catch (error) { console.warn('[PRINCIPIA] Learning Navigator storage unavailable:', error); return false; }
  }
  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  }
  function topicFor(text) {
    const value = String(text || '').toLocaleLowerCase('vi');
    return TOPICS.find(topic => topic.tags.some(tag => value.includes(tag))) || null;
  }
  function evidenceFor(id) {
    const item = state.evidence[id];
    if (!item || !item.attempts) return { attempts:0, accuracy:null, confidence:null, mastery:0 };
    const accuracy = item.correct / item.attempts;
    const confidence = item.confidenceTotal / item.attempts / 3;
    const mastery = Math.round(accuracy * 75 + Math.min(accuracy, confidence) * 25);
    return { attempts:item.attempts, accuracy, confidence, mastery };
  }
  function statusFor(topic) {
    const evidence = evidenceFor(topic.id);
    if (!evidence.attempts) return 'Chưa có dữ liệu';
    if (evidence.mastery >= 85 && evidence.attempts >= 3) return 'Vững';
    if (evidence.mastery >= 60) return 'Đang hình thành';
    return 'Cần củng cố';
  }
  function recordAssessment(topicId, correct, confidence = 2, at = Date.now()) {
    if (!TOPICS.some(topic => topic.id === topicId)) throw new TypeError('Unknown knowledge-map topic');
    if (typeof correct !== 'boolean') throw new TypeError('Assessment result must be boolean');
    if (!Number.isInteger(confidence) || confidence < 1 || confidence > 3) throw new RangeError('Confidence must be 1, 2 or 3');
    if (!Number.isFinite(at) || at < 0) throw new RangeError('Assessment time must be non-negative');
    const previous = state.evidence[topicId] || { attempts:0, correct:0, confidenceTotal:0, updatedAt:0 };
    if (previous.attempts >= MAX_EVENTS) {
      previous.attempts = Math.floor(previous.attempts / 2);
      previous.correct = Math.floor(previous.correct / 2);
      previous.confidenceTotal = Math.floor(previous.confidenceTotal / 2);
    }
    state.evidence[topicId] = {
      attempts:previous.attempts + 1,
      correct:previous.correct + (correct ? 1 : 0),
      confidenceTotal:previous.confidenceTotal + confidence,
      updatedAt:at
    };
    state.events.push({ topicId, correct, at });
    state.events = state.events.slice(-MAX_EVENTS);
    state.lastActiveAt = at;
    save();
    window.dispatchEvent(new CustomEvent('principia:knowledge-assessed', { detail:{ topicId, correct, confidence, mastery:evidenceFor(topicId).mastery } }));
    return evidenceFor(topicId);
  }
  function onQuiz(event) {
    const detail = event?.detail || {};
    const topic = topicFor(detail.source || detail.topic || '');
    const percent = Number(detail.percent);
    if (!topic || !Number.isFinite(percent)) return;
    const total = Number(detail.total);
    if (!Number.isSafeInteger(total) || total < 1) return;
    const rounds = Math.min(20, total);
    for (let index = 0; index < rounds; index++) {
      const correct = index < Math.round(rounds * Math.max(0, Math.min(100, percent)) / 100);
      recordAssessment(topic.id, correct, 2, Date.now() + index);
    }
  }
  function prerequisites(topic) {
    return topic.prereq.map(id => TOPICS.find(item => item.id === id)).filter(Boolean);
  }
  function nextRecommendation() {
    const weak = TOPICS.map(topic => ({ topic, evidence:evidenceFor(topic.id) }))
      .filter(item => item.evidence.attempts && item.evidence.mastery < 85)
      .sort((a,b) => a.evidence.mastery - b.evidence.mastery || a.topic.level - b.topic.level);
    if (weak.length) {
      const item = weak[0];
      return { topic:item.topic, reason:'Độ chính xác và mức tự tin còn thấp; luyện lại một kỹ năng nhỏ rồi kiểm tra độc lập.' };
    }
    const ready = TOPICS.filter(topic => !evidenceFor(topic.id).attempts && prerequisites(topic).every(parent => evidenceFor(parent.id).mastery >= 60));
    if (ready.length) return { topic:ready[0], reason:'Các kiến thức nền đã có bằng chứng tương đối vững; có thể mở chủ đề kế tiếp.' };
    const first = TOPICS.find(topic => !evidenceFor(topic.id).attempts) || TOPICS[0];
    return { topic:first, reason:'Bắt đầu bằng bài chẩn đoán ngắn để PRINCIPIA có dữ liệu đề xuất lộ trình.' };
  }
  function dailyPlan(goal = state.dailyGoal) {
    if (![15,30,45,60,90].includes(goal)) throw new RangeError('Daily goal must be 15, 30, 45, 60 or 90 minutes');
    const recommendation = nextRecommendation();
    const due = TOPICS.filter(topic => {
      const evidence = evidenceFor(topic.id);
      return evidence.attempts && evidence.mastery < 85 && Date.now() - (state.evidence[topic.id].updatedAt || 0) >= DAY;
    }).sort((a,b) => evidenceFor(a.id).mastery - evidenceFor(b.id).mastery);
    const picks = [...new Set([recommendation.topic, ...due, ...TOPICS.filter(topic => !evidenceFor(topic.id).attempts)])].slice(0,3);
    const selected = picks.slice(0, Math.min(picks.length, goal >= 45 ? 3 : 2));
    const weights = selected.length === 1 ? [1] : selected.length === 2 ? [.6, .4] : [.5, .3, .2];
    let remaining = goal;
    return selected.map((topic,index) => {
      const minutes = index === selected.length - 1 ? remaining : Math.round(goal * weights[index]);
      remaining -= minutes;
      return {
        topicId:topic.id, title:topic.name, minutes,
        task:index === 0 ? 'Học lại điểm cốt lõi và tự giải thích' : index === 1 ? 'Làm bài tập truy xuất không xem lời giải' : 'Giải một bài vận dụng khác ngữ cảnh',
        check:'Tự làm được và giải thích được vì sao từng bước hợp lệ'
      };
    });
  }
  function profile() {
    const evidence = TOPICS.map(topic => ({ id:topic.id, name:topic.name, ...evidenceFor(topic.id) }));
    const attempts = evidence.reduce((sum,item)=>sum+item.attempts,0);
    const correct = evidence.reduce((sum,item)=>sum+Math.round((item.accuracy || 0)*item.attempts),0);
    const accuracy = attempts ? correct / attempts : null;
    const confidence = attempts ? evidence.reduce((sum,item)=>sum+(item.confidence || 0)*item.attempts,0)/attempts : null;
    const strong = evidence.filter(item=>item.attempts>=3 && item.mastery>=85).length;
    const weak = evidence.filter(item=>item.attempts && item.mastery<60).length;
    return { attempts, accuracy, confidence, strong, weak, topics:evidence.length, assessed:evidence.filter(item=>item.attempts).length };
  }
  function ensurePanel() {
    if (panel) return panel;
    panel=document.createElement('section'); panel.id='principiaLearningNavigator';
    panel.setAttribute('role','dialog'); panel.setAttribute('aria-modal','true'); panel.setAttribute('aria-label','Bản đồ kiến thức PRINCIPIA');
    document.body.appendChild(panel);
    panel.addEventListener('click',event=>{ if(event.target===panel) close(); });
    panel.addEventListener('change',event=>{
      if (!event.target.matches('[data-goal]')) return;
      try { state.dailyGoal=Number(event.target.value); save(); render(); }
      catch(error) { window.alert(error.message); }
    });
    panel.addEventListener('click',event=>{
      const button=event.target.closest('button[data-action]');
      if(!button) return;
      const action=button.dataset.action;
      if(action==='close') close();
      if(action==='tab'){ activeTab=button.dataset.tab; render(); }
      if(action==='assess') {
        try { recordAssessment(button.dataset.topic,button.dataset.correct==='true',Number(button.dataset.confidence)); render(); }
        catch(error){ window.alert(error.message); }
      }
      if(action==='start-path') {
        const topic=TOPICS.find(item=>item.id===button.dataset.topic);
        const coach=window.PrincipiaLearningOrchestrator;
        if(coach?.begin){ close(); coach.begin({topic:topic.name,goal:'recover',energy:2}); }
        else window.dispatchEvent(new CustomEvent('principia:learning-path-requested',{detail:{topic:topic.name}}));
      }
    });
    return panel;
  }
  function mapView() {
    const groups=[...new Set(TOPICS.map(topic=>topic.area))];
    return '<p class="pln-muted">Bản đồ gồm các kiến thức nền và quan hệ tiên quyết. Mức thành thạo chỉ tăng khi có lần tự đánh giá hoặc kết quả kiểm tra; chủ đề chưa có dữ liệu không bị coi là yếu.</p><div class="pln-grid">'+groups.map(area=>'<section class="pln-card"><h3>'+esc(area)+'</h3><div class="pln-grid">'+TOPICS.filter(topic=>topic.area===area).map(topic=>{
      const evidence=evidenceFor(topic.id),status=statusFor(topic),parents=prerequisites(topic).map(item=>item.name).join(', ')||'Chưa yêu cầu kiến thức trước';
      return '<article class="pln-card pln-node" data-status="'+esc(status)+'"><h3>'+esc(topic.name)+'</h3><div class="pln-meta">Mức '+topic.level+' · '+esc(status)+' · '+evidence.attempts+' lần kiểm tra</div><div class="pln-progress"><span style="width:'+evidence.mastery+'%"></span></div><div class="pln-meta">Tiên quyết: '+esc(parents)+'</div><div class="pln-actions"><button data-action="assess" data-topic="'+topic.id+'" data-correct="false" data-confidence="1">Chưa nắm</button><button data-action="assess" data-topic="'+topic.id+'" data-correct="false" data-confidence="3">Sai nhưng rất tự tin</button><button data-action="assess" data-topic="'+topic.id+'" data-correct="true" data-confidence="2">Đúng, khá chắc</button><button data-action="assess" data-topic="'+topic.id+'" data-correct="true" data-confidence="3">Đúng, rất chắc</button><button data-action="start-path" data-topic="'+topic.id+'">Học chủ đề</button></div></article>';
    }).join('')+'</div></section>').join('')+'</div>';
  }
  function planView() {
    const tasks=dailyPlan();
    return '<section class="pln-card"><h3>Kế hoạch học hôm nay</h3><p class="pln-muted">Chọn quỹ thời gian. PRINCIPIA ưu tiên phần đang yếu, kiến thức đến hạn và chủ đề kế tiếp có đủ nền tảng.</p><select data-goal aria-label="Mục tiêu thời gian"><option value="15" '+(state.dailyGoal===15?'selected':'')+'>15 phút</option><option value="30" '+(state.dailyGoal===30?'selected':'')+'>30 phút</option><option value="45" '+(state.dailyGoal===45?'selected':'')+'>45 phút</option><option value="60" '+(state.dailyGoal===60?'selected':'')+'>60 phút</option><option value="90" '+(state.dailyGoal===90?'selected':'')+'>90 phút</option></select><div class="pln-grid">'+tasks.map(task=>'<article class="pln-card"><h3>'+esc(task.title)+'</h3><div class="pln-stat">'+task.minutes+' phút</div><p>'+esc(task.task)+'</p><div class="pln-meta">Đầu ra: '+esc(task.check)+'</div><div class="pln-actions"><button data-action="start-path" data-topic="'+task.topicId+'">Bắt đầu học</button></div></article>').join('')+'</div></section>';
  }
  function profileView() {
    const data=profile(),accuracy=data.accuracy===null?'Chưa đủ dữ liệu':Math.round(data.accuracy*100)+'%',confidence=data.confidence===null?'Chưa đủ dữ liệu':Math.round(data.confidence*100)+'%';
    return '<div class="pln-grid"><article class="pln-card"><div class="pln-meta">Độ chính xác ghi nhận</div><div class="pln-stat">'+accuracy+'</div></article><article class="pln-card"><div class="pln-meta">Mức tự tin trung bình</div><div class="pln-stat">'+confidence+'</div></article><article class="pln-card"><div class="pln-meta">Chủ đề đã đánh giá</div><div class="pln-stat">'+data.assessed+'/'+data.topics+'</div></article><article class="pln-card"><div class="pln-meta">Chủ đề vững / cần củng cố</div><div class="pln-stat">'+data.strong+' / '+data.weak+'</div></article></div><section class="pln-card" style="margin-top:10px"><h3>Hồ sơ học tập dựa trên bằng chứng</h3><p class="pln-muted">PRINCIPIA chỉ mô tả dữ liệu thực tế: độ chính xác, mức tự tin và số lần kiểm tra. Hệ thống không gán nhãn kiểu người học cố định hay suy đoán năng lực từ một bài làm.</p><p>Đã ghi nhận '+data.attempts+' lượt đánh giá.</p></section>';
  }
  function render() {
    const root=ensurePanel(),tabs=[['map','Bản đồ kiến thức'],['plan','Kế hoạch hôm nay'],['profile','Hồ sơ học tập']];
    root.innerHTML='<div class="pln-shell"><header class="pln-head"><div><small>PRINCIPIA · LEARNING NAVIGATOR</small><h2>Hệ thống dẫn đường học tập</h2></div><button data-action="close" aria-label="Đóng">Đóng ×</button></header><nav class="pln-tabs">'+tabs.map(([id,label])=>'<button data-action="tab" data-tab="'+id+'" aria-current="'+(activeTab===id)+'">'+label+'</button>').join('')+'</nav><main class="pln-content">'+(activeTab==='map'?mapView():activeTab==='plan'?planView():profileView())+'</main></div>';
  }
  function open(tab='map') { activeTab=tab; render(); panel.hidden=false; document.addEventListener('keydown',escapeHandler); }
  function close() { if(panel) panel.hidden=true; document.removeEventListener('keydown',escapeHandler); }
  function escapeHandler(event) { if(event.key==='Escape'&&panel&&!panel.hidden) close(); }
  function injectEntry() {
    if(document.getElementById('principiaLearningNavigatorEntry')) return true;
    const anchor=document.getElementById('principiaProMasteryEntry') || document.querySelector('button[onclick="principiaStudyMethods()"]');
    if(!anchor?.parentElement) return false;
    const button=document.createElement('button'); button.id='principiaLearningNavigatorEntry'; button.type='button';
    button.className=anchor.className; button.textContent='🗺️ Bản đồ kiến thức & AI học tập';
    button.addEventListener('click',()=>open('map')); anchor.parentElement.appendChild(button); return true;
  }
  function boot() {
    injectEntry();
    const observer=new MutationObserver(()=>injectEntry());
    observer.observe(document.body,{childList:true,subtree:true});
    window.addEventListener('principia:quiz-completed',onQuiz);
  }
  const api=Object.freeze({ open, close, recordAssessment, evidenceFor, nextRecommendation, dailyPlan, profile, topics:()=>TOPICS.map(topic=>({...topic,prereq:[...topic.prereq],tags:[...topic.tags]})) });
  window.PrincipiaLearningNavigator=api;
  if(typeof module!=='undefined'&&module.exports) module.exports=api;
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot,{once:true}); else boot();
})();