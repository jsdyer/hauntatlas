import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {matches,step,paired} from '../web/model.mjs';

const {stories,start}=JSON.parse(readFileSync(new URL('../web/atlas.json',import.meta.url)));
const find=(query,theme)=>matches(stories,query,theme).map(s=>s.id);
const get=id=>stories.find(s=>s.id===id);

test('find a place by common spelling, language or theme',()=>{
  assert.equal(start,'garry');
  assert.deepEqual(find('QUEBEC'),['montmorency']);
  assert.deepEqual(find('St. John\'s'),['signal-hill']);
  assert.deepEqual(find('Dame Blanche'),['montmorency']);
  assert.deepEqual(find('ON'),['niagara']);
  assert.deepEqual(find('bride on the stairs'),['banff']);
  assert.deepEqual(find('ghost ship'),['chaleur','west-point']);
  assert.deepEqual(find('banff','Lights'),[]);
  assert.deepEqual(find('<script>'),[]);
  assert.deepEqual(find(''),stories.map(s=>s.id));
});

test('step through a filtered selection and wrap at either edge',()=>{
  const subset=matches(stories,'','Brides');
  assert.equal(step(subset,'montmorency',1).id,'banff');
  assert.equal(step(subset,'banff',-1).id,'montmorency');
  assert.equal(step([subset[0]],'banff',1),subset[0]);
});

test('curated pairs never compare a story with itself',()=>{
  for(const s of stories){
    assert.notEqual(s.related,s.id);
    assert.equal(paired(stories,s,s.id).other,get(s.related));
    assert.equal(paired(stories,s,'missing').intro,s.prompt);
  }
  assert.equal(paired(stories,get('banff'),'victoria').other.place,'Parliament Buildings');
});

test('an additional region joins search and comparison without changing a constant',()=>{
  const example={...stories[0],code:'NT',province:'Northwest Territories',id:'example',place:'Example Test',related:start};
  const extra=[...stories,example];
  assert.deepEqual(matches(extra,'northwest'),[example]);
  assert.equal(paired(extra,stories[0],example.id).other,example);
});

test('source handoffs use the reviewed records for the map examples',()=>{
  assert.match(get('garry').storySource[1],/effrayante-spooky$/);
  assert.match(get('banff').answer,/no written confirmation/);
  assert.equal(get('banff').history[0][0],'1888');
  assert.match(get('signal-hill').storySource[1],/#page=64$/);
  assert.match(get('montmorency').recordSource[1],/#page=34$/);
});

test('guide topics and multi-word searches adapt to another place',async()=>{
  const {guideMatches}=await import('../web/model.mjs');
  const records=[{category:'places',text:'Joe Batt’s Arm on Fogo Island'},
                 {category:'legends',text:'Ghost ships'}];
  assert.deepEqual(guideMatches(records,'places'),[records[0]]);
  assert.deepEqual(guideMatches(records,'legends',"batt's FOGO"),[records[0]]);
  assert.deepEqual(guideMatches(records,'all','xyz'),[]);
  records.push({category:'places',text:'Gaspé'});
  assert.equal(guideMatches(records,'places').length,2);
  assert.deepEqual(guideMatches(records,'all','gaspe'),[records[2]]);
});
