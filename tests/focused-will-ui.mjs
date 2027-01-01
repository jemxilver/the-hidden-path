// Integration tests with LinkeDOM 0.18.12. Only synthetic saves are used.
import {parseHTML} from 'linkedom/worker';
import {readFileSync as read} from 'node:fs';
import assert from 'node:assert/strict';
import vm from 'node:vm';
const key='hidden-path-integrated-preview';
const html=read(new URL('../index.html',import.meta.url),'utf8');
const seed=n=>({level:n,logs:Array.from({length:n},(_,i)=>({level:i+1,note:'test log '+i})),daily:[],lore:[],practice:{}});
class Local {
 constructor(s){this.m=new Map([[key,typeof s==='string'?s:JSON.stringify(s)]])}
 get length(){return this.m.size}
 key(i){return [...this.m.keys()][i]}
 getItem(k){return this.m.get(k)??null}
 setItem(k,v){if(this.fail)throw Error('quota');this.m.set(k,v)}
 removeItem(k){this.m.delete(k)}
 saved(){return JSON.parse(this.getItem(key))}
}
function load(st){
 const {document,HTMLElement,HTMLSelectElement}=parseHTML(html);
 HTMLElement.prototype.scrollIntoView=()=>{};
 Object.defineProperty(HTMLSelectElement.prototype,'value',{configurable:true,get(){return this._v??this.querySelector('option')?.value??''},set(v){this._v=v;}});
 const listeners={};
 const g={localStorage:st,document,console,navigator:{},setTimeout,clearTimeout,performance,innerHeight:874,URL,Blob,confirm:()=>true,matchMedia:()=>({matches:true}),location:{protocol:'https:',reload(){g.reload=true}},addEventListener:(type,f)=>listeners[type]=f,removeEventListener(){}};
 g.self=g;g.window=g;
 const ctx=vm.createContext(g);
 for(const m of html.matchAll(/<script>([\s\S]*?)<\/script>/g))vm.runInContext(m[1],ctx);
 const $=sel=>document.querySelector(sel),txt=()=>$('#focus').textContent;
 const click=label=>{let b=[...document.querySelectorAll('button')].find(b=>b.textContent===label);assert.ok(b&&!b.disabled,label+' not available, '+txt().slice(0,230));b.click();};
 const answer=right=>{
   const a=st.saved().v11.lessons.L02.active,q=g.HPWill.trial(a);
   click(q.item.choices[right?0:1]);
   click({exam:'Sure',baseline:'Submit answer',guided:'Check this step'}[a.stage]);
   assert.ok(!$('#focus [role=alert]'),txt().slice(0,140));
 };
 return {g,$,click,txt,answer,listeners,run:code=>vm.runInContext(code,ctx)};
}
let st=new Local(seed(1)),p=load(st);
p.click('Start Focused Will');p.answer(true);

assert.ok(!p.$('#complete'));assert.equal(p.$('#researchUI').querySelectorAll('details').length,129);
p=load(st);p.answer(false);p.answer(true);p.click('Build a plan together');
for(let i=0;i<3;i++){
 p.answer(i!==1);p=load(st);p.click(i===2?'Start assessment':'Continue building');
}
const first=st.saved().v11.lessons.L02.active;
for(let i=0;i<14;i++){
 if(i===5){let prompt=p.txt();p.click('Pause lesson');p.click('Resume lesson');assert.equal(prompt,p.txt());p=load(st);assert.equal(p.txt(),prompt);}
 p.answer(i>=3)
}
assert.ok(p.txt().includes('11/14'));assert.equal(st.saved().level,1);assert.ok(!p.$('#complete'));
p.click('Retry assessment');const second=st.saved().v11.lessons.L02.active;
assert.ok(!first.form.some(id=>second.form.includes(id)));
for(let i=0;i<14;i++)p.answer(i<12);
assert.ok(p.txt().includes('12/14'));assert.equal(st.saved().level,2);assert.equal(st.saved().logs.length,2);
console.log('PASS · opening, guidance, pauses, reloads, no typed bypass, 11/14 retry, 12/14 unlock, research count');
p=load(st);
const form=sel=>p.$(sel).onsubmit({preventDefault(){}});
const record=outcome=>{
 const sel=p.$('#will-report select');sel.value=outcome;sel.onchange();
 if(outcome==='hit')p.$('#will-report input').checked=true;
 form('#will-report');
};
const plan=mode=>{
 const sel=p.$('#will-plan select');sel.value=mode;sel.onchange();p.click('Use this example');form('#will-plan');
 assert.equal(st.saved().v11.lessons.L02.plan.mode,mode);
};
for(const [i,o] of ['hit','blocked','late','miss','hit','hit','hit'].entries()){
 plan(['duty','family','normal'][i%3]);p=load(st);record(o);
}
assert.equal(st.saved().v11.missions.length,7);assert.equal(st.saved().v11.missions.filter(m=>m.partner).length,4);assert.ok(p.txt().includes('Blocked · 1'));
const select=p.$('#ascension select');select.value='L02';select.onchange();assert.ok(p.$('#ascension').textContent.includes('Focused Will · all time'));
p.click('Use this example');p.$('input[name="cue"]').value='<img src=x onerror=alert(1)>';form('#will-plan');assert.ok(!p.$('#focus img'));record('blocked');assert.ok(!p.$('#focus img'));
console.log('PASS · 3 plan modes, 4 outcomes, reload pending, partner records, progress selector and text escaping');
plan('normal');const save=st.saved();p.click('Begin a new life');p.click('Yes, store this game and begin again');assert.equal(st.saved().level,0);assert.ok(!p.$('#will-plan'));
p.click('Return to it');assert.equal(st.saved().level,2);assert.deepEqual(st.saved().v11,save.v11);
const backup=p.run('JSON.stringify(HPAscension.bundle(localStorage,s))');
const backupSt=new Local(seed(0));const target=load(backupSt);
await target.$('#import').onchange({target:{files:[{text:async()=>backup}]}});
assert.deepEqual(backupSt.saved().v11,save.v11);assert.ok(target.run('HPAscension.lives(localStorage).length>=2'));
console.log('PASS · archive, new life, return, full bundle import');
p.click('Practice another set');const raw=st.getItem(key);st.fail=true;
p.click(p.g.HPWill.trial(st.saved().v11.lessons.L02.active).item.choices[0]);p.click('Sure');assert.ok(p.$('#focus [role=alert]'));assert.equal(st.getItem(key),raw);st.fail=false;
const q=load(st);p.click('Sure');const nextRaw=st.getItem(key);assert.notEqual(nextRaw,raw);
q.click(q.g.HPWill.trial(JSON.parse(raw).v11.lessons.L02.active).item.choices[0]);q.click('Sure');assert.equal(st.getItem(key),nextRaw);
assert.ok(q.txt().includes('Another tab'));q.answer(true);p.listeners.storage({key});assert.equal(p.txt(),q.txt());
// A new life in a different tab must take precedence over this one.
const other=load(st);other.click('Begin a new life');other.click('Yes, store this game and begin again');
p.listeners.storage({key});assert.equal(p.g.reload,true);assert.equal(st.saved().level,0);
console.log('PASS · failed write rollback, stale tab rejected, new state merged');
st=new Local(seed(30));p=load(st);assert.equal(st.saved().level,30);assert.ok(p.txt().includes('earlier Level 2 credit'));assert.ok(!p.$('#complete'));
console.log('PASS · legacy Level 30');
for(const v of ['{bad',JSON.stringify({...seed(5),lore:[99]})]){
 const t=new Local(v);const tab=load(t);assert.ok(tab.$('#ascension [role=status]'));assert.ok([...t.m].some(([k,r])=>k.startsWith('hidden-path-rescue-')&&r===v));
}
console.log('PASS · damaged saves retained');
