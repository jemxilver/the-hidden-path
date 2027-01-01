// Run with Node 20+ from the repo. No network or real saved game required.
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const env=vm.createContext({});
for(const m of html.matchAll(/<script>([\s\S]*?)<\/script>/g)){
  new vm.Script(m[1]);
  if(m[1].includes('===== V11 START'))vm.runInContext(m[1].split('/* THE HIDDEN PATH · V11 LESSON ENGINE, PART 2')[0],env);
  if(m[1].includes('Focused Will · lesson and scoring'))vm.runInContext(m[1],env);
}
const {HPLessonCore:C,HPWill:W,HPLevel02:L}=env;
assert.equal(C.validateLesson(L).length,0);assert.equal(L.test.length,14);
assert.equal(new Set([...W.opening,...W.guided,...W.bank].map(x=>x.prompt)).size,48);
const fresh=()=>({level:1,logs:[{level:1,note:'Observer'}],v11:C.blank()});
const sit=(s,day,right)=>{
  const d=C.lessonData(s,L.id);W.start(d);const a=d.active;
  assert.ok(W.validRun(a));
  if(a.stage==='baseline'){a.baseline=[0,2,0];a.guided=[0,1,0];a.stage='exam';}
  for(let i=0;i<14;i++){
    assert.ok(W.validRun(a));const q=W.trial(a);assert.equal(new Set(q.order).size,3);
    a.exam.push(i<right?0:1);a.sure.push(i%2===0);
  }
  W.finish(s,day,day+'-'+d.sessions.length);
  assert.equal(C.total(d.sessions.at(-1).exam).r,right);assert.ok(!d.active);
  assert.throws(()=>W.finish(s,day,'again'));
  assert.ok(C.validV11(JSON.parse(JSON.stringify(s.v11))));
};
for(let i=0;i<=14;i++){
 const s=fresh();sit(s,100,i);assert.equal(s.level,i>=12?2:1);assert.equal(s.level,s.logs.length);
}
const s=fresh();sit(s,100,11);sit(s,100,12);sit(s,100,14);
assert.equal(W.status(s,100).state,'In training');assert.equal(s.logs.length,2);
assert.equal(W.status(s,101).ready,true);
sit(s,101,11);assert.equal(W.status(s,101).checks.length,0);
for(const [offset,expected] of [[1,'Shown'],[7,'Held for a week'],[30,'Retained'],[90,'Retained'],[365,'Retained']]){
 sit(s,100+offset,12);assert.equal(W.status(s,100+offset).state,expected);
}
const add=(day,outcome)=>s.v11.missions.push({id:'test'+s.v11.missions.length,lesson:'L02',day,outcome,done:outcome==='hit'});
['hit','late','blocked','hit','hit','hit'].forEach(x=>add(101,x));
let st=W.status(s,465);assert.equal(st.hits,4);assert.equal(st.initial,4);assert.equal(st.blocked,1);assert.equal(st.earned,false);
add(102,'hit');add(103,'hit');assert.equal(W.status(s,190).state,'Mastered');assert.equal(W.status(s,465).state,'Kept for a year');
for(let i=0;i<5;i++)add(104+i,'miss');
st=W.status(s,465);assert.equal(st.hits,0);assert.equal(st.initial,4);assert.equal(st.earned,true);
assert.equal(s.level,2);assert.equal(s.logs.length,2);
const late=fresh();sit(late,100,12);sit(late,400,14);sit(late,400,13);
assert.equal(W.status(late,400).checks.length,1);assert.equal(W.status(late,400).due,401);
const old={level:30,logs:Array.from({length:30},(_,i)=>({level:i+1,note:'Legacy'})),v11:C.blank()};
sit(old,100,14);assert.equal(old.level,30);assert.equal(old.logs.length,30);
const rand=C.rng(41514);let lucky=0;
for(let i=0;i<20000;i++){
  const form=W.build(i,0);
  if(i<500)assert.equal(new Set([...form,...W.build(i,1),...W.build(i,2)]).size,42);
  const a={stage:'exam',seed:i,form,exam:[]};
  for(let j=0;j<14;j++)a.exam.push(W.trial(a).order[rand.int(3)]);
  if(W.strong({exam:W.score(a,'exam')}))lucky++;
}
assert.ok(lucky<200);
console.log('PASS · all 15 scores, duplicate submissions, 500 decks, retention through day 365, field results and Level 30. Random passes:',lucky,'/ 20000');
