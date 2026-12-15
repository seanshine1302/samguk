import assert from 'node:assert/strict';
import {
  createInitialState,
  gameReducer,
  getShopPriceMultiplier,
  evaluateEnding,
  PROLOGUE_EVENT,
  ACT1_DATA,
} from '../src/engine/gameReducer.js';
import {
  initBattleState,
  executePlayerAction,
  executeEnemyTurn,
} from '../src/engine/battleEngine.js';
import { getActData } from '../src/data/actsRegistry.js';

// 1. Start new game & Prologue [기이] choice
let s = createInitialState();
s = gameReducer(s, { type: 'START_NEW_GAME' });
assert.equal(s.screen, 'prologue');
assert.equal(s.party.length, 2);

const giiChoice = PROLOGUE_EVENT.choices.find((c) => c.id === 'prologue_c_gii');
s = gameReducer(s, { type: 'RESOLVE_CHOICE', event: PROLOGUE_EVENT, choice: giiChoice });
assert.ok(s.flags.includes('prologue_gii'));
assert.ok(s.hyanggaList.includes('seodongyo'));
assert.equal(s.gii, 65);
assert.equal(s.jeongsa, 40);
s = gameReducer(s, { type: 'CLOSE_RESULT_TO_MAP' });
assert.equal(s.screen, 'map');

// 2. Act 1 Event 1: Hidden choice unlocked by prologue_gii -> honyeo recruited & tiger_pact
s = gameReducer(s, { type: 'OPEN_NODE', nodeId: 'node_tiger' });
const tigerEvent = ACT1_DATA.events.act1_tiger;
const hiddenTiger = tigerEvent.choices.find((c) => c.requiredFlag === 'prologue_gii');
assert.ok(hiddenTiger);
s = gameReducer(s, { type: 'RESOLVE_CHOICE', event: tigerEvent, choice: hiddenTiger });
assert.ok(s.flags.includes('tiger_pact'));
assert.ok(s.party.some((m) => m.id === 'honyeo'));
s = gameReducer(s, { type: 'CLOSE_RESULT_TO_MAP' });

// 3. Act 1 Event 2: 석탈해 지지 -> shop discount flag
s = gameReducer(s, { type: 'OPEN_NODE', nodeId: 'node_suro_talhae' });
const suroEvent = ACT1_DATA.events.act1_suro_talhae;
const talhaeChoice = suroEvent.choices.find((c) => c.id === 'support_talhae');
s = gameReducer(s, { type: 'RESOLVE_CHOICE', event: suroEvent, choice: talhaeChoice });
assert.ok(s.flags.includes('seoktalhae_favor'));
const shopPrice = getShopPriceMultiplier(s.minsim, s.flags);
assert.ok(shopPrice.multiplier < 1.0, 'seoktalhae_favor & high minsim should discount shop');
s = gameReducer(s, { type: 'CLOSE_RESULT_TO_MAP' });

// 4. Act 1 Event 3: Hidden tiger_pact choice -> seo_silk + sun_moon_orb + haega
s = gameReducer(s, { type: 'OPEN_NODE', nodeId: 'node_yeono_seo' });
const yeonoEvent = ACT1_DATA.events.act1_yeono_seo;
const hiddenYeono = yeonoEvent.choices.find((c) => c.requiredFlag === 'tiger_pact');
s = gameReducer(s, { type: 'RESOLVE_CHOICE', event: yeonoEvent, choice: hiddenYeono });
assert.ok(s.inventory.relics.includes('seo_silk'));
assert.ok(s.inventory.relics.includes('sun_moon_orb'));
assert.ok(s.hyanggaList.includes('haega'));
s = gameReducer(s, { type: 'CLOSE_RESULT_TO_MAP' });

// 5. Battle Engine: 기이의 붓 (reveal + turn advance) & 불개 2-turn 일식 화염 + 세오의 비단/다뉴세문경
let battle = initBattleState({
  party: s.party,
  enemyIds: ['bulgae'],
  relics: ['gi_brush', 'seo_silk', 'bronze_mirror', 'sun_moon_orb'],
  consumables: { spirit_incense: 2 },
  hyanggaList: ['seodongyo', 'haega'],
  jeongsa: 50,
  gii: 80,
});
assert.equal(battle.hyanggaGauge, 25, 'sun_moon_orb starts gauge at 25');

// Force activeUid to biseorang to test gi_brush
const biseorangUid = battle.combatants.find((c) => c.id === 'biseorang').uid;
const honyeoUid = battle.combatants.find((c) => c.id === 'honyeo').uid;
battle = { ...battle, activeUid: biseorangUid };
battle = executePlayerAction(battle, {
  type: 'skill',
  skillId: 'gi_brush',
  targetUid: honyeoUid,
});
assert.ok(
  battle.combatants.find((c) => c.id === 'bulgae').revealed,
  'gi_brush must reveal enemy weakness & intent'
);
assert.equal(battle.activeUid, honyeoUid, 'gi_brush must immediately advance chosen ally');

// Test Bulgae Turn 1 (normal fang) & Turn 2 (일식 화염 countered by seo_silk + bronze_mirror)
const bulgaeUid = battle.combatants.find((c) => c.id === 'bulgae').uid;
battle = { ...battle, activeUid: bulgaeUid };
battle = executeEnemyTurn(battle); // turnCount 0 -> 1
battle = { ...battle, activeUid: bulgaeUid };
const hpBeforeReflect = battle.combatants.find((c) => c.id === 'bulgae').hp;
battle = executeEnemyTurn(battle); // turnCount 1 -> 2 (boss_eclipse_fire!)
const bulgaeAfter = battle.combatants.find((c) => c.id === 'bulgae');
assert.ok(
  battle.gimmickBanner && battle.gimmickBanner.includes('세오의 비단'),
  'Bulgae 2nd turn should trigger seo_silk + bronze_mirror counter gimmick'
);
assert.ok(bulgaeAfter.hp < hpBeforeReflect, 'bronze_mirror should reflect fire damage onto Bulgae');

// Test Hyangga chant at 100 gauge
battle = { ...battle, activeUid: biseorangUid, hyanggaGauge: 100 };
const bulgaeBeforeHyangga = battle.combatants.find((c) => c.id === 'bulgae').hp;
battle = executePlayerAction(battle, { type: 'hyangga', hyanggaId: 'haega' });
assert.equal(battle.hyanggaGauge, 0);
assert.ok(
  battle.combatants.find((c) => c.id === 'bulgae').hp < bulgaeBeforeHyangga,
  'Hyangga chant must damage enemies'
);

// 6. Test all 4 Ending evaluations
assert.equal(
  evaluateEnding({ jeongsa: 75, gii: 25, party: [{}, {}], hyanggaList: ['seodongyo'], flags: [] }).title,
  '차가운 사서(史書)'
);
assert.equal(
  evaluateEnding({ jeongsa: 25, gii: 75, party: [{}, {}], hyanggaList: ['seodongyo'], flags: [] }).title,
  '신화가 살아 숨 쉬는 반도'
);
assert.equal(
  evaluateEnding({ jeongsa: 55, gii: 45, party: [{}, {}], hyanggaList: ['seodongyo'], flags: [] }).title,
  '삼국유사의 완성'
);
assert.equal(
  evaluateEnding({
    jeongsa: 50,
    gii: 50,
    party: [{}, {}, {}, {}],
    hyanggaList: ['seodongyo', 'hyeseongga', 'haega', 'dosolga'],
    flags: ['tiger_pact'],
  }).title,
  '기록은 영원하다'
);

// 7. Verify Act 2-4 templates load cleanly from actsRegistry
assert.equal(getActData(2).act, 2);
assert.equal(getActData(3).act, 3);
assert.equal(getActData(4).act, 4);

console.log('ALL ENGINE & DATA ASSERTIONS PASSED!');
