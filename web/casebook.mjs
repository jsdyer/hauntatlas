// Each question belongs to one reviewed atlas entry. The dates and both
// source destinations stay with the entry so the map and game agree.
export const files = [
  {
    id:'west-point', scene:'beacon',
    tale:'Sailors tell of white sails blazing off the coast of Prince Edward Island.',
    ask:'What does the year 1875 actually date?',
    options:['A sighting of the ship','Construction of the lighthouse','Opening of the museum'],
    correct:1,
    clue:'The inn and museum opened 109 years later.',
    finding:'The lighthouse was built in 1875.',
    evidence:'It became a museum and inn in 1984. The tale gives neither a ship’s name nor a date for the encounter.'
  },
  {
    id:'banff', scene:'hotel',
    tale:'A bride falls on the stairs in the late 1920s. In later tellings she glides across the ballroom.',
    ask:'Which event can the hotel date?',
    options:['The bride’s wedding','Her fall on the stairs','Rebuilding after a fire'],
    correct:2,
    clue:'The building in the story has changed since its early days.',
    finding:'The hotel took its present form in 1928.',
    evidence:'A fire destroyed the wooden hotel. Fairmont says it has found no written confirmation of a bride’s injury or death.'
  },
  {
    id:'garry', scene:'cottage',
    tale:'Gravel crunches. A step creaks. Footsteps sound on the floor of the blacksmith’s bedroom. Nobody is there.',
    ask:'Which place on the fort tour fits the story?',
    options:['The Men’s House','The blacksmith shop','The powder magazine'],
    correct:0,
    clue:'Where did he sleep after work?',
    finding:'The sound leads to the Men’s House.',
    evidence:'Parks Canada places the residence at stop 13. Stop 6 is the workshop. The guide helps locate the room but leaves the sound unexplained.'
  },
  {
    id:'st-louis', scene:'tracks',
    tale:'A light moves along a former railway line. A tale links the glow to a conductor who died on the tracks.',
    ask:'What can a 2014 Canadian stamp establish?',
    options:['When the tracks came out','What caused the light','That the tale was in circulation'],
    correct:2,
    clue:'Think about the difference between a picture and a measurement.',
    finding:'The tale had reached a national audience.',
    evidence:'Canada Post featured the story in 2014. Interviews in 2018 describe lights and discuss car headlights. The stamp alone can’t explain the glow.'
  },
  {
    id:'victoria', scene:'dome',
    tale:'According to a Victoria legend, the architect returns to the legislature seeking recognition.',
    ask:'Where was Francis Rattenbury on opening day?',
    options:['Speaking in the chamber','In England','At the entrance in Victoria'],
    correct:1,
    clue:'The architect had another project involving steamboats.',
    finding:'He was in England on 10 February 1898.',
    evidence:'The Assembly records a fundraising trip. That explains his absence at the opening. It leaves the motive for a ghostly return to the storyteller.'
  },
  {
    id:'niagara', scene:'bastion',
    tale:'A young girl and a figure called the Watcher haunt stories about Fort George.',
    ask:'Which original building survived the 1813 bombardment?',
    options:['The powder magazine','The guardhouse','The barracks'],
    correct:0,
    clue:'The surviving building stored an explosive supply.',
    finding:'Only the powder magazine survived.',
    evidence:'American artillery destroyed the other buildings in May 1813. When a story mentions a room, check which version of the fort it describes.'
  },
  {
    id:'montmorency', scene:'falls',
    tale:'Mathilde loses Louis in battle. Her bridal veil becomes a thin cascade beside Montmorency Falls.',
    ask:'What can military history place near the falls on 31 July 1759?',
    options:['A wedding','A British landing','A woman in white'],
    correct:1,
    clue:'Army records follow the movements of troops.',
    finding:'British troops landed near the falls.',
    evidence:'The military account locates the action during the siege of Québec. The city preserves the romance as a legend. The record does not name the couple.'
  },
  {
    id:'dawson', scene:'theatre',
    tale:'A late-night performer from beyond the grave is said to join the cast of Dawson’s Palace Grand.',
    ask:'How does Parks Canada describe today’s theatre?',
    options:['A reproduction','An untouched 1899 theatre','A converted train station'],
    correct:0,
    clue:'An old arrangement can survive even when the floorboards change.',
    finding:'The present theatre is a reproduction.',
    evidence:'The original Palace Grand opened in July 1899. The buildings table in the management plan distinguishes it from today’s theatre.'
  },
  {
    id:'chaleur', scene:'flotilla',
    tale:'A ball of fire offshore warns of a storm. In some tellings it takes the shape of a burning vessel.',
    ask:'What do the two dates in the 1760 naval account track?',
    options:['Sightings of a burning ship','Storms in the bay','A French flotilla'],
    correct:2,
    clue:'The second entry describes ships being blocked in.',
    finding:'The dates track the French flotilla.',
    evidence:'It sheltered in the bay in May and was blocked in by 22 June. Sharing the same water does not link a particular vessel to the phantom ship.'
  },
  {
    id:'halifax', scene:'citadel',
    tale:'An investigator describes a glow sweeping across a room at Citadel Hill. Her team interprets it as a presence.',
    ask:'How many earlier forts stood on this hill before the stone Citadel?',
    options:['None','Three','Six'],
    correct:1,
    clue:'Parks Canada calls the present fort the fourth.',
    finding:'Three forts came before it.',
    evidence:'Construction on the fourth started in 1828 and ended in 1856. Those dates give the room a historical setting. They cannot identify a light in a video.'
  },
  {
    id:'signal-hill', scene:'tower',
    tale:'In thick fog on Signal Hill a soldier meets a ghost and three strangely familiar pirates.',
    ask:'What does April 1950 on the magazine establish?',
    options:['The publication date','The date inside the story','When Cabot Tower was built'],
    correct:0,
    clue:'The soldier’s story takes place in March 1944.',
    finding:'The story appeared in April 1950.',
    evidence:'Edward Saunig set the tale in March 1944. Read through printed page 70 for the twist. The magazine preserves a work of storytelling.'
  }
];

export function casebook(stories, questions=files) {
  const byId=new Map(stories.map(s=>[s.id,s]));
  return questions.filter(q=>byId.has(q.id)).map(q=>({...q,story:byId.get(q.id)}));
}

export function readCase(cards,hash) {
  if(!cards.length)return null;
  const p=new URLSearchParams(hash.slice(1));
  const card=cards.find(q=>q.id===p.get('case'));
  return {card:card||cards[0],answer:Boolean(card && p.get('view')==='answer')};
}

export function caseLink(card,answered) {
  return '#'+new URLSearchParams({case:card.id,view:answered?'answer':'play'});
}

export function nextCase(cards,current,picks) {
  const at=cards.indexOf(current);
  const others=cards.slice(at+1).concat(cards.slice(0,at));
  return others.find(q=>!picks.has(q.id)) || others[0] || current;
}

export function score(cards,picks) {
  const tried=cards.filter(q=>picks.has(q.id));
  return {tried:tried.length,right:tried.filter(q=>q.correct===picks.get(q.id)).length};
}
