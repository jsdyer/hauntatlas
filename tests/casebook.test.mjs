import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {casebook, caseLink, nextCase, readCase, score} from '../web/casebook.mjs';

const read=name=>readFileSync(new URL('../web/'+name,import.meta.url),'utf8');
const {stories}=JSON.parse(read('atlas.json'));
const cards=casebook(stories);

test('every story has a single illustrated case, two sources and a distinct set of leads',()=>{
  const page=read('index.html');
  assert.deepEqual(cards.map(q=>q.id).sort(),stories.map(s=>s.id).sort());
  for(const card of cards) {
    assert.ok(page.includes('id="'+card.scene+'"'));
    assert.equal(card.options.length,3);
    assert.equal(new Set(card.options).size,3);
    assert.ok(card.options[card.correct]);
    for(const key of ['tale','ask','clue','finding','evidence'])assert.ok(card[key].trim());
    for(const key of ['recordSource','storySource'])assert.match(card.story[key][1],/^https:/);
  }
});

test('the opening case keeps construction, conversion and the phantom ship separate',()=>{
  const first=cards[0];
  assert.equal(first.id,'west-point');
  assert.match(first.tale,/sails/);
  assert.match(first.options[first.correct],/Construction/);
  assert.match(first.finding,/1875/);
  assert.match(first.evidence,/1984/);
  assert.match(first.evidence,/neither a ship’s name nor a date/);
});

test('questions and answers have separate, stable links with a safe fallback',()=>{
  for(const card of cards)for(const answer of [false,true]) {
    assert.deepEqual(readCase(cards,caseLink(card,answer)),{card,answer});
  }
  assert.equal(caseLink(cards[0],true),'#case=west-point&view=answer');
  assert.deepEqual(readCase(cards,'#case=absent&view=answer'),{card:cards[0],answer:false});
  assert.equal(readCase([],'#case=absent'),null);
});

test('next skips attempted cases, wraps around and scores only the current atlas',()=>{
  const picks=new Map([['absent',1],[cards[0].id,cards[0].correct],[cards[1].id,0]]);
  assert.equal(nextCase(cards,cards.at(-1),picks),cards[2]);
  assert.deepEqual(score(cards,picks),{tried:2,right:1});
  assert.equal(nextCase([cards[0]],cards[0],picks),cards[0]);
  assert.deepEqual(casebook([stories[0]],[{id:'missing'},{id:stories[0].id}]),[{id:stories[0].id,story:stories[0]}]);
});
