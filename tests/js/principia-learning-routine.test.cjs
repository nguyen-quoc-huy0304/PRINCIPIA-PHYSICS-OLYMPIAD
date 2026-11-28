const test=require('node:test');
const assert=require('node:assert/strict');
const routine=require('../../assets/js/principia-learning-routine.js');

test('method catalog includes core evidence-informed strategies and clear ratings',()=>{
 const methods=routine.methods();
 assert.ok(methods.length>=10);
 for(const id of ['retrieval','spacing','interleaving','elaboration','worked-example','dual-coding','self-explanation','deliberate-practice','error-analysis','transfer']) assert.ok(methods.some(m=>m.id===id));
 assert.ok(methods.every(m=>m.steps.length===3&&typeof m.evidence==='string'));
});
test('routine clamps duration and stage allocations sum exactly',()=>{
 for(const minutes of [0,5,15,30,45,60,90,200]){
  const plan=routine.routine(minutes,'question');
  assert.equal(plan.totalMinutes,Math.max(10,Math.min(90,Math.round(minutes)||30)));
  assert.equal(plan.stages.reduce((s,x)=>s+x.minutes,0),plan.totalMinutes);
  assert.ok(plan.stages.every(x=>x.minutes>=1));
 }
});
test('question trims and bounds length',()=>{
 assert.throws(()=>routine.saveQuestion('   '),TypeError);
 assert.equal(routine.saveQuestion('  What causes this?  '),'What causes this?');
 assert.equal(routine.saveQuestion('x'.repeat(500)).length,180);
});
test('completion records bounded minutes and session stats',()=>{
 const result=routine.completeSession(300,'test');
 assert.equal(result.sessionCount,1);
 assert.equal(result.minutesTotal,180);
 assert.equal(result.todayCompleted,true);
});
test('method save toggle only accepts valid IDs',()=>{
 assert.equal(routine.toggleMethod('not-real'),false);
 assert.equal(routine.toggleMethod('retrieval'),true);
 assert.equal(routine.toggleMethod('retrieval'),false);
});
