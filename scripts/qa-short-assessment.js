const assert=require('node:assert/strict');
const {nextShortItem,nextItem,SHORT_CORE_IDS,SHORT_MIN,SHORT_MAX}=require('../lib/adaptive-assessment');
const {validateAnswers}=require('../lib/assessment-validation');
const {scoreResponses}=require('../lib/archetype-precision');
const {inferArchetypes}=require('../lib/archetype-system-v2');
const {buildMirror}=require('../lib/mirror-engine');
const counts=new Set(),tails=new Set();
for(let seed=1;seed<=240;seed++){
 let random=seed;
 const draw=n=>{random^=random<<13;random^=random>>>17;random^=random<<5;return (random>>>0)%n};
 const responses={},elements=new Set(),tail=[];
 for(let i=0;i<=SHORT_MAX;i++){
  const q=nextShortItem(responses);
  assert.deepEqual(q,nextShortItem(JSON.parse(JSON.stringify(responses))));
  if(q.complete){
   assert.ok(i>=SHORT_MIN&&i<=SHORT_MAX);
   assert.ok(SHORT_CORE_IDS.every(id=>Object.hasOwn(responses,id)));
   assert.equal(elements.size,5);
   validateAnswers(responses);
   const model=scoreResponses(responses),archetypes=inferArchetypes(model);
   assert.ok(archetypes[0]?.name);
   assert.equal(buildMirror(model,archetypes,{response_count:i}).primary?.name,archetypes[0].name);
   counts.add(i);tails.add(tail.join(','));
   break;
  }
  assert.ok(i<SHORT_MAX);assert.ok(!Object.hasOwn(responses,q.item.id));
  elements.add(q.element);
  if(i>=SHORT_MIN)tail.push(q.item.id);
  const it=q.item;
  responses[it.id]=it.type==='scale'?1+draw(7):it.type==='rank'?[...it.options.keys()].slice(0,it.max||5):it.type==='multi'?[draw(it.options.length)]:draw(it.options.length);
 }
}
assert.equal(nextItem({}).target_min,41);
assert.ok(counts.has(SHORT_MIN));assert.ok(counts.has(SHORT_MAX));assert.ok(tails.size>5);
console.log('PASS: 240 synthetic short-form paths; lengths:',[...counts].sort((a,b)=>a-b).join(', '),'distinct follow-up sequences:',tails.size);
