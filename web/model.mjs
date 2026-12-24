function words(value) {
  return value.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase()
    .replace(/[’']/g,'').replace(/[^a-z0-9]+/g,' ').trim().split(/ +/);
}

export function matches(stories, query='', theme='') {
  const terms=words(query);
  return stories.filter(story=>{
    if(theme && story.theme!==theme) return false;
    const {place,town,province,code,title,legend,history,theme:kind}=story;
    const text=words([place,town,province,code,title,legend,kind,...history.flat(),...(story.aliases || [])].join(' '));
    return terms.every(term=>terms.length===1 && term.length===2 && stories.some(s=>s.code.toLowerCase()===term)
      ? term===code.toLowerCase() : text.some(word=>word.includes(term)));
  });
}

export function step(stories, id, direction) {
  const index=stories.findIndex(s=>s.id===id);
  return stories[(index+direction+stories.length)%stories.length];
}

export function paired(stories, primary, requested) {
  const others=stories.filter(s=>s.id!==primary.id);
  const other=others.find(s=>s.id===requested) || others.find(s=>s.id===primary.related) || others[0];
  return {other, intro:other.id===primary.related ? primary.prompt :
    other.theme===primary.theme ? 'Look for the same theme in two settings. Which details change?' :
      'Which parts can a historian date at each site?'};
}

export function guideMatches(entries, topic, query='') {
  const terms=words(query).filter(Boolean);
  return entries.filter(({category,text})=>{
    if (!terms.length) return topic==='all' || category===topic;
    const termsInEntry=words(text);
    return terms.every(term=>termsInEntry.some(word=>word.includes(term)));
  });
}
