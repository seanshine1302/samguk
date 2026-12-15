import { CHARACTERS } from '../data/characters.js';
import { ITEMS } from '../data/items.js';
import { PROLOGUE_EVENT, ACT1_DATA } from '../data/events_act1.js';
import { getActData } from '../data/actsRegistry.js';
import { HYANGGA } from '../data/hyangga.js';

export function clamp(val, min = 0, max = 100) {
  return Math.max(min, Math.min(max, val));
}

/**
 * 정사/기이 세계관 축에 따른 전투 보너스 계산
 * - 정사(jeongsa): 물리 공격력 & 방어력 보너스
 * - 기이(gii): 주술 공격력 & 향가 위력 보너스
 */
export function getWorldviewBonuses(jeongsa, gii) {
  const physBonusPct = Math.max(0, Math.round((jeongsa - 30) * 0.5));
  const defBonusPct = Math.max(0, Math.round((jeongsa - 30) * 0.35));
  const mysticBonusPct = Math.max(0, Math.round((gii - 30) * 0.6));
  return { physBonusPct, defBonusPct, mysticBonusPct };
}

/**
 * 보유 유물 + 정사 보너스를 반영한 캐릭터 실효 스탯 계산
 */
export function getEffectiveStats(member, relics = [], jeongsa = 50) {
  const base = CHARACTERS[member.id]?.baseStats || {
    maxHp: member.maxHp || 100,
    atk: member.atk || 15,
    def: member.def || 10,
    spd: member.spd || 12,
  };

  let bonusHp = 0;
  let bonusAtk = 0;
  let bonusDef = 0;
  let bonusSpd = 0;

  for (const relicId of relics) {
    const item = ITEMS[relicId];
    if (!item?.stats) continue;
    bonusHp += item.stats.maxHp || 0;
    bonusAtk += item.stats.atk || 0;
    bonusDef += item.stats.def || 0;
    bonusSpd += item.stats.spd || 0;
  }

  const { physBonusPct, defBonusPct } = getWorldviewBonuses(jeongsa, 50);
  const rawAtk = base.atk + bonusAtk;
  const rawDef = base.def + bonusDef;

  return {
    maxHp: base.maxHp + bonusHp,
    atk: Math.round(rawAtk * (1 + physBonusPct / 100)),
    def: Math.round(rawDef * (1 + defBonusPct / 100)),
    spd: base.spd + bonusSpd,
    bonusHp,
    bonusAtk,
    bonusDef,
    bonusSpd,
  };
}

/**
 * 민심 및 석탈해 우호 플래그에 따른 저잣거리 물가 배율 계산
 */
export function getShopPriceMultiplier(minsim, flags = []) {
  let multiplier = 1.0;
  let reasons = [];

  if (minsim >= 65) {
    multiplier -= 0.2;
    reasons.push('민심 안정 (-20%)');
  } else if (minsim <= 35) {
    multiplier += 0.25;
    reasons.push('민심 이반 (+25%)');
  }

  if (flags.includes('seoktalhae_favor')) {
    multiplier -= 0.25;
    reasons.push('석탈해의 비호 (-25%)');
  }

  multiplier = Math.max(0.55, Math.min(1.4, Number(multiplier.toFixed(2))));
  return {
    multiplier,
    label: reasons.length > 0 ? reasons.join(' · ') : '표준 시세',
  };
}

function buildPartyMember(charId) {
  const def = CHARACTERS[charId];
  return {
    id: charId,
    hp: def.baseStats.maxHp,
    maxHp: def.baseStats.maxHp,
  };
}

export function createInitialState() {
  return {
    screen: 'title', // 'title' | 'prologue' | 'map' | 'event' | 'battle' | 'shop' | 'act_clear' | 'ending'
    act: 1,
    turn: 1,
    maxTurnsPerAct: 10,
    jeongsa: 50,
    gii: 50,
    wangkwon: 50,
    minsim: 50,
    bulsim: 50,
    gold: 100,
    flags: [],
    completedNodes: [],
    party: [buildPartyMember('biseorang'), buildPartyMember('cheoyong')],
    reserve: [],
    inventory: {
      relics: ['gi_brush'],
      consumables: {
        herb_decoction: 2,
      },
    },
    hyanggaList: [],
    chronicleLog: [],
    activeNodeId: null,
    activeEventId: PROLOGUE_EVENT.id,
    pendingBattle: null,
    lastEventResult: null,
    returnScreenAfterEnding: 'map',
    toast: null,
  };
}

function applyEffectsToState(state, effects = {}) {
  const next = { ...state };
  if (effects.jeongsa) next.jeongsa = clamp(next.jeongsa + effects.jeongsa);
  if (effects.gii) next.gii = clamp(next.gii + effects.gii);
  if (effects.wangkwon) next.wangkwon = clamp(next.wangkwon + effects.wangkwon);
  if (effects.minsim) next.minsim = clamp(next.minsim + effects.minsim);
  if (effects.bulsim) next.bulsim = clamp(next.bulsim + effects.bulsim);
  if (effects.gold) next.gold = Math.max(0, next.gold + effects.gold);
  return next;
}

function applyRewards(state, rewards = {}) {
  let next = applyEffectsToState(state, rewards.effects || {});

  // Flags
  const flags = new Set(next.flags);
  (rewards.addFlags || []).forEach((f) => flags.add(f));
  next.flags = Array.from(flags);

  // Relics
  const relics = new Set(next.inventory.relics);
  const oldRelics = Array.from(relics);
  (rewards.grantRelics || []).forEach((r) => relics.add(r));
  const newRelicIds = Array.from(relics).filter((r) => !oldRelics.includes(r));

  // Consumables
  const consumables = { ...next.inventory.consumables };
  if (rewards.grantItems) {
    Object.entries(rewards.grantItems).forEach(([itemId, qty]) => {
      consumables[itemId] = (consumables[itemId] || 0) + qty;
    });
  }

  next.inventory = {
    relics: Array.from(relics),
    consumables,
  };

  // Sync party maxHp if new relics add maxHp
  if (newRelicIds.length > 0) {
    next.party = next.party.map((m) => {
      const eff = getEffectiveStats(m, next.inventory.relics, next.jeongsa);
      const hpGain = Math.max(0, eff.maxHp - m.maxHp);
      return {
        ...m,
        maxHp: eff.maxHp,
        hp: Math.min(eff.maxHp, m.hp + hpGain),
      };
    });
  }

  // Hyangga
  const hyanggaSet = new Set(next.hyanggaList);
  (rewards.learnHyangga || []).forEach((h) => {
    if (HYANGGA[h]) hyanggaSet.add(h);
  });
  next.hyanggaList = Array.from(hyanggaSet);

  // Recruit Character
  if (rewards.recruitCharacter && CHARACTERS[rewards.recruitCharacter]) {
    const alreadyInParty = next.party.some((m) => m.id === rewards.recruitCharacter);
    const alreadyInReserve = next.reserve.some((m) => m.id === rewards.recruitCharacter);
    if (!alreadyInParty && !alreadyInReserve) {
      const newMember = buildPartyMember(rewards.recruitCharacter);
      const eff = getEffectiveStats(newMember, next.inventory.relics, next.jeongsa);
      newMember.maxHp = eff.maxHp;
      newMember.hp = eff.maxHp;
      if (next.party.length < 4) {
        next.party = [...next.party, newMember];
      } else {
        next.reserve = [...next.reserve, newMember];
      }
    }
  }

  return next;
}

function appendChronicle(state, { title, choiceLabel, summary }) {
  const entry = {
    id: `chr_${Date.now()}_${state.chronicleLog.length + 1}`,
    act: state.act,
    turn: state.turn,
    title,
    choiceLabel,
    summary,
  };
  return {
    ...state,
    chronicleLog: [...state.chronicleLog, entry],
  };
}

function formatRewardHighlights(rewards = {}) {
  const notes = [];
  if (rewards.effects) {
    const map = {
      jeongsa: '정사',
      gii: '기이',
      wangkwon: '왕권',
      minsim: '민심',
      bulsim: '불심',
      gold: '엽전',
    };
    Object.entries(rewards.effects).forEach(([k, v]) => {
      if (v) notes.push(`${map[k] || k} ${v > 0 ? `+${v}` : v}`);
    });
  }
  (rewards.grantRelics || []).forEach((r) => {
    if (ITEMS[r]) notes.push(`유물 [${ITEMS[r].name}]`);
  });
  if (rewards.grantItems) {
    Object.entries(rewards.grantItems).forEach(([id, q]) => {
      if (ITEMS[id]) notes.push(`${ITEMS[id].name} x${q}`);
    });
  }
  (rewards.learnHyangga || []).forEach((h) => {
    if (HYANGGA[h]) notes.push(`향가 [${HYANGGA[h].name}]`);
  });
  if (rewards.recruitCharacter && CHARACTERS[rewards.recruitCharacter]) {
    notes.push(`동료 [${CHARACTERS[rewards.recruitCharacter].name}] 합류`);
  }
  return notes;
}

/**
 * 엔딩 편찬 판정 (4가지 엔딩 타이틀)
 */
export function evaluateEnding(state) {
  const { jeongsa, gii, party, hyanggaList, flags } = state;
  const hasTrueFlag =
    flags.includes('tiger_pact') ||
    flags.includes('bulgae_tamed_by_tiger') ||
    flags.includes('act4_manpasikjeok') ||
    flags.includes('act1_cleared');

  // 4. 진(眞) 엔딩: 특수 플래그 + 향가 4종 + 동료 4인
  if (hasTrueFlag && hyanggaList.length >= 4 && party.length >= 4) {
    return {
      id: 'true_ending',
      title: '기록은 영원하다',
      hanja: '記錄永存 · 眞',
      subtitle: '네 수의 향가와 네 명의 영걸이 함께 엮은 불멸의 삼국유사',
      isTrueEnding: true,
      epilogue:
        '정사의 엄정함과 기이의 신비, 그리고 시대의 민심이 부른 네 수의 향가가 한 권의 서책 안에서 하나로 어우러졌습니다. 비서랑의 붓이 마지막 마침표를 찍는 순간, 잿더미였던 서고에 천 년을 밝힐 옥색 등불이 타올랐습니다.',
    };
  }

  // 1. jeongsa >= 70
  if (jeongsa >= 70) {
    return {
      id: 'cold_history',
      title: '차가운 사서(史書)',
      hanja: '冷徹正史',
      subtitle: '신화와 환상을 걷어낸 엄정한 왕조의 연대기',
      isTrueEnding: false,
      epilogue:
        '당신의 붓끝은 모든 기담과 요괴의 흔적을 지워 내고, 오직 왕조의 흥망과 검증된 사실만을 기록했습니다. 백성들의 입에서 신화는 서서히 잊혀 갔으나, 서고에 남은 사서는 칼날처럼 맑고 냉엄하게 후대에 전해졌습니다.',
    };
  }

  // 2. gii >= 70
  if (gii >= 70) {
    return {
      id: 'myth_peninsula',
      title: '신화가 살아 숨 쉬는 반도',
      hanja: '神話活現',
      subtitle: '산천과 도깨비, 용과 호랑이가 인간과 함께 숨 쉬는 땅',
      isTrueEnding: false,
      epilogue:
        '비서랑이 정사의 틀을 부수고 백성과 산신의 노래를 받아 적자, 잠들어 있던 삼한의 영물들이 다시 깨어났습니다. 이 땅은 이제 연대기로 묶을 수 없는 거대한 신화의 바다가 되어 영원히 숨 쉬기 시작했습니다.',
    };
  }

  // 3. |jeongsa - gii| <= 20 (혹은 균형)
  if (Math.abs(jeongsa - gii) <= 20) {
    return {
      id: 'samguk_yusa_complete',
      title: '삼국유사의 완성',
      hanja: '三國遺事完編',
      subtitle: '왕조의 뼈대 위에 기이한 설화의 혼을 입힌 일연의 원전',
      isTrueEnding: false,
      epilogue:
        '정사로도 다 담지 못하고, 기담으로도 흘려보낼 수 없었던 삼한의 모든 이야기가 균형을 이루어 한 권에 담겼습니다. 후세의 사람들은 이 책을 〈삼국유사〉라 부르며 민족의 뿌리를 되찾을 때마다 펼칠 것입니다.',
    };
  }

  // Fallback for intermediate gaps (e.g., 60 vs 30)
  return jeongsa > gii
    ? {
        id: 'cold_history_lean',
        title: '차가운 사서(史書)',
        hanja: '正史優位',
        subtitle: '질서와 기록의 기틀을 다진 사관의 편찬',
        isTrueEnding: false,
        epilogue:
          '아직 모든 갈래가 완성되지는 않았으나, 비서랑의 붓은 기담보다 역사적 실재와 왕도의 질서 쪽으로 힘 있게 기울었습니다.',
      }
    : {
        id: 'myth_peninsula_lean',
        title: '신화가 살아 숨 쉬는 반도',
        hanja: '紀異優位',
        subtitle: '기이한 설화의 불씨가 타오르는 여명의 서책',
        isTrueEnding: false,
        epilogue:
          '정사의 울타리 너머에서 들려온 민초의 노래와 영물들의 속삭임이 서책을 물들였습니다. 신화는 아직 끝나지 않았습니다.',
      };
}

export function gameReducer(state, action) {
  switch (action.type) {
    case 'START_NEW_GAME': {
      const fresh = createInitialState();
      return {
        ...fresh,
        screen: 'prologue',
        activeEventId: PROLOGUE_EVENT.id,
      };
    }

    case 'LOAD_GAME': {
      if (!action.savedState) return state;
      return {
        ...action.savedState,
        toast: { message: '저장된 연대기를 불러왔습니다.', tone: 'gold' },
      };
    }

    case 'RETURN_TO_TITLE': {
      return {
        ...state,
        screen: 'title',
      };
    }

    case 'OPEN_NODE': {
      const actData = getActData(state.act);
      const node = actData.nodes.find((n) => n.id === action.nodeId);
      if (!node) return state;
      if (node.type === 'shop') {
        return {
          ...state,
          screen: 'shop',
          activeNodeId: node.id,
          lastEventResult: null,
        };
      }
      return {
        ...state,
        screen: 'event',
        activeNodeId: node.id,
        activeEventId: node.eventId,
        lastEventResult: null,
      };
    }

    case 'RESOLVE_CHOICE': {
      const { event, choice } = action;
      if (!event || !choice) return state;

      // If choice triggers battle, store pendingBattle & pre-apply immediate effects
      if (choice.triggerBattle) {
        const nextAfterEffects = applyEffectsToState(state, choice.effects || {});
        return {
          ...nextAfterEffects,
          screen: 'battle',
          pendingBattle: {
            eventId: event.id,
            eventTitle: event.title,
            choiceLabel: choice.label,
            nodeId: state.activeNodeId,
            enemyIds: choice.triggerBattle.enemyIds,
            background: choice.triggerBattle.background || event.background,
            weakenBoss: Boolean(choice.triggerBattle.weakenBoss),
            victoryRewards: choice.triggerBattle.victoryRewards || {},
          },
        };
      }

      // Immediate non-battle resolution
      let next = applyRewards(state, {
        effects: choice.effects,
        addFlags: choice.addFlags,
        grantRelics: choice.grantRelics,
        grantItems: choice.grantItems,
        learnHyangga: choice.learnHyangga,
        recruitCharacter: choice.recruitCharacter,
      });

      const isPrologue = event.id === PROLOGUE_EVENT.id;
      if (!isPrologue && state.activeNodeId && !next.completedNodes.includes(state.activeNodeId)) {
        next.completedNodes = [...next.completedNodes, state.activeNodeId];
        next.turn = Math.min(next.maxTurnsPerAct, next.turn + 1);
      }

      next = appendChronicle(next, {
        title: event.title,
        choiceLabel: choice.label,
        summary: choice.chronicleSummary || choice.outcomeText,
      });

      const highlights = formatRewardHighlights({
        effects: choice.effects,
        grantRelics: choice.grantRelics,
        grantItems: choice.grantItems,
        learnHyangga: choice.learnHyangga,
        recruitCharacter: choice.recruitCharacter,
      });

      return {
        ...next,
        lastEventResult: {
          title: event.title,
          outcomeText: choice.outcomeText,
          highlights,
          isPrologue,
        },
      };
    }

    case 'CLOSE_RESULT_TO_MAP': {
      return {
        ...state,
        screen: 'map',
        activeNodeId: null,
        activeEventId: null,
        lastEventResult: null,
      };
    }

    case 'COMPLETE_BATTLE_VICTORY': {
      const { partyHpMap, consumablesRemaining } = action;
      const pending = state.pendingBattle;
      if (!pending) return { ...state, screen: 'map' };

      let next = {
        ...state,
        party: state.party.map((m) => ({
          ...m,
          hp: Math.max(1, Math.min(m.maxHp, partyHpMap[m.id] ?? m.hp)),
        })),
        inventory: {
          ...state.inventory,
          consumables: consumablesRemaining || state.inventory.consumables,
        },
      };

      const rewards = pending.victoryRewards || {};
      next = applyRewards(next, rewards);

      if (pending.nodeId && !next.completedNodes.includes(pending.nodeId)) {
        next.completedNodes = [...next.completedNodes, pending.nodeId];
      }

      next.turn = Math.min(next.maxTurnsPerAct, next.turn + 1);

      if (rewards.chronicleSummary) {
        next = appendChronicle(next, {
          title: pending.eventTitle,
          choiceLabel: pending.choiceLabel,
          summary: rewards.chronicleSummary,
        });
      }

      const isBossVictory =
        Boolean(rewards.isActBoss) || (rewards.addFlags || []).includes('act1_cleared');

      const highlights = formatRewardHighlights(rewards);

      return {
        ...next,
        pendingBattle: null,
        activeNodeId: null,
        activeEventId: null,
        screen: isBossVictory ? 'act_clear' : 'map',
        toast: isBossVictory
          ? null
          : {
              message: `전투 승리! ${highlights.length ? highlights.join(', ') : ''}`,
              tone: 'jade',
            },
      };
    }

    case 'BATTLE_RETREAT': {
      // Recover party to 50% HP at camp and return to map without completing node
      return {
        ...state,
        screen: 'map',
        pendingBattle: null,
        activeNodeId: null,
        activeEventId: null,
        party: state.party.map((m) => ({
          ...m,
          hp: Math.max(Math.round(m.maxHp * 0.5), m.hp),
        })),
        toast: {
          message: '전열을 가다듬고 거점으로 물러났습니다. (체력 50% 회복)',
          tone: 'crimson',
        },
      };
    }

    case 'BUY_ITEM': {
      const { itemId, price } = action;
      const item = ITEMS[itemId];
      if (!item || state.gold < price) return state;

      let next = {
        ...state,
        gold: state.gold - price,
      };

      if (item.type === 'relic') {
        if (next.inventory.relics.includes(itemId)) return state;
        next = applyRewards(next, { grantRelics: [itemId] });
      } else if (item.type === 'learn_hyangga') {
        if (next.hyanggaList.includes(item.hyanggaId)) return state;
        next = applyRewards(next, { learnHyangga: [item.hyanggaId] });
      } else {
        next = applyRewards(next, { grantItems: { [itemId]: 1 } });
      }

      return {
        ...next,
        toast: { message: `[${item.name}] 구매 완료!`, tone: 'gold' },
      };
    }

    case 'REST_AT_MARKET': {
      const healedParty = state.party.map((m) => {
        const eff = getEffectiveStats(m, state.inventory.relics, state.jeongsa);
        return { ...m, maxHp: eff.maxHp, hp: eff.maxHp };
      });
      const healedReserve = state.reserve.map((m) => {
        const eff = getEffectiveStats(m, state.inventory.relics, state.jeongsa);
        return { ...m, maxHp: eff.maxHp, hp: eff.maxHp };
      });
      return {
        ...state,
        party: healedParty,
        reserve: healedReserve,
        turn: Math.min(state.maxTurnsPerAct, state.turn + 1),
        toast: { message: '주막에서 휴식을 취해 모든 동료의 체력이 회복되었습니다.', tone: 'jade' },
      };
    }

    case 'RECRUIT_WONHYO_AT_MARKET': {
      if (state.flags.includes('wonhyo_recruited')) return state;
      let next = applyRewards(state, {
        effects: { bulsim: 8, minsim: 6 },
        addFlags: ['wonhyo_recruited'],
        recruitCharacter: 'wonhyo',
        learnHyangga: state.hyanggaList.includes('hyeseongga') ? [] : ['hyeseongga'],
      });
      next = appendChronicle(next, {
        title: '서라벌 달밤 저잣거리: 원효와의 조우',
        choiceLabel: '해골 물의 깨달음을 듣고 무애가 동행을 청하다',
        summary:
          '저잣거리에서 춤추던 파계승 원효와 뜻을 나누어 일행으로 맞이하고 천문과 노래의 이치를 배웠다.',
      });
      return {
        ...next,
        toast: { message: '동료 [원효]가 합류했습니다!', tone: 'jade' },
      };
    }

    case 'SWAP_PARTY_MEMBER': {
      const { partyIndex, reserveIndex } = action;
      if (
        partyIndex < 0 ||
        partyIndex >= state.party.length ||
        reserveIndex < 0 ||
        reserveIndex >= state.reserve.length
      ) {
        return state;
      }
      // Keep 비서랑 in party if possible, or allow swap freely except protagonist if desired
      if (state.party[partyIndex].id === 'biseorang') {
        return {
          ...state,
          toast: { message: '주인공 비서랑은 편성에서 제외할 수 없습니다.', tone: 'crimson' },
        };
      }
      const nextParty = [...state.party];
      const nextReserve = [...state.reserve];
      const temp = nextParty[partyIndex];
      nextParty[partyIndex] = nextReserve[reserveIndex];
      nextReserve[reserveIndex] = temp;
      return {
        ...state,
        party: nextParty,
        reserve: nextReserve,
      };
    }

    case 'ADVANCE_NEXT_ACT': {
      const nextAct = Math.min(4, state.act + 1);
      const actData = getActData(nextAct);
      return {
        ...state,
        act: nextAct,
        turn: 1,
        completedNodes: [],
        screen: 'map',
        toast: {
          message: `제${nextAct}막 〈${actData.title}〉으로 이동했습니다.`,
          tone: 'gold',
        },
      };
    }

    case 'OPEN_ENDING_PREVIEW': {
      return {
        ...state,
        returnScreenAfterEnding: action.returnTo || state.screen || 'map',
        screen: 'ending',
      };
    }

    case 'RETURN_FROM_ENDING': {
      const target =
        state.returnScreenAfterEnding === 'ending' ? 'map' : state.returnScreenAfterEnding || 'map';
      return {
        ...state,
        screen: target,
      };
    }

    case 'RETURN_TO_MAP': {
      return {
        ...state,
        screen: 'map',
        activeNodeId: null,
        activeEventId: null,
        lastEventResult: null,
      };
    }

    case 'CLEAR_TOAST': {
      return { ...state, toast: null };
    }

    default:
      return state;
  }
}

export { ACT1_DATA, PROLOGUE_EVENT };
