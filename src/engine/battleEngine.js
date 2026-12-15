import { CHARACTERS } from '../data/characters.js';
import { ENEMIES } from '../data/enemies.js';
import { ITEMS } from '../data/items.js';
import { HYANGGA } from '../data/hyangga.js';
import { getEffectiveStats, getWorldviewBonuses } from './gameReducer.js';

function calcBaseInterval(spd) {
  return Math.max(25, Math.round(1000 / Math.max(1, spd)));
}

function createAllyCombatant(member, relics, jeongsa) {
  const charDef = CHARACTERS[member.id];
  const eff = getEffectiveStats(member, relics, jeongsa);
  return {
    uid: `ally_${member.id}`,
    id: member.id,
    side: 'ally',
    name: charDef.name,
    hanja: charDef.hanja,
    portrait: charDef.portrait,
    hp: Math.min(eff.maxHp, member.hp),
    maxHp: eff.maxHp,
    atk: eff.atk,
    def: eff.def,
    spd: eff.spd,
    passive: charDef.passive,
    skills: charDef.skills,
    shield: 0,
    statuses: [], // { id: 'burn'|'confusion'|'fear'|'atkUp'|'atkDown', duration, value }
    cooldowns: {},
    defending: false,
    actionValue: calcBaseInterval(eff.spd),
  };
}

function createEnemyCombatant(enemyId, index, weakenBoss = false) {
  const def = ENEMIES[enemyId];
  const uid = `enemy_${enemyId}_${index}`;
  const statuses = [];
  if (weakenBoss && def.isBoss) {
    statuses.push({ id: 'atkDown', duration: 2, value: 0.25 });
  }
  return {
    uid,
    id: enemyId,
    side: 'enemy',
    name: index > 0 && def.id !== 'bulgae' ? `${def.name}` : def.name,
    hanja: def.hanja,
    portrait: def.portrait,
    isBoss: Boolean(def.isBoss),
    bossGimmick: def.bossGimmick || null,
    weakness: def.weakness,
    patterns: def.patterns,
    hp: def.maxHp,
    maxHp: def.maxHp,
    atk: def.atk,
    def: def.def,
    spd: def.spd,
    shield: 0,
    statuses,
    defending: false,
    revealed: false,
    turnCount: 0,
    actionValue: calcBaseInterval(def.spd) + index * 4,
  };
}

export function getEnemyNextPattern(enemy) {
  const patterns = enemy.patterns || [];
  if (patterns.length === 0) {
    return { name: '어둠의 일격', type: 'single', multiplier: 1.0, intentLabel: '단일 공격' };
  }
  return patterns[enemy.turnCount % patterns.length];
}

function getEffectiveCombatAtk(unit) {
  let atk = unit.atk;
  if (unit.passive?.lowHpAtkBonus && unit.hp <= unit.maxHp * 0.5) {
    atk *= 1 + unit.passive.lowHpAtkBonus;
  }
  const atkUp = unit.statuses.find((s) => s.id === 'atkUp');
  const atkDown = unit.statuses.find((s) => s.id === 'atkDown');
  if (atkUp) atk *= 1 + (atkUp.value || 0.2);
  if (atkDown) atk *= 1 - (atkDown.value || 0.2);
  return Math.max(1, Math.round(atk));
}

function computeDamage(rawAttack, targetDef, defending = false, ignoreDef = 0) {
  const effDef = targetDef * (1 - ignoreDef);
  const mitigated = Math.max(4, Math.round(rawAttack - effDef * 0.45));
  return defending ? Math.max(2, Math.round(mitigated * 0.5)) : mitigated;
}

function applyDamageToUnit(unit, amount) {
  let remaining = Math.max(0, Math.round(amount));
  let absorbed = 0;
  let nextShield = unit.shield || 0;
  if (nextShield > 0) {
    absorbed = Math.min(nextShield, remaining);
    nextShield -= absorbed;
    remaining -= absorbed;
  }
  const nextHp = Math.max(0, unit.hp - remaining);
  return {
    unit: {
      ...unit,
      shield: nextShield,
      hp: nextHp,
    },
    hpDamage: remaining,
    shieldAbsorbed: absorbed,
  };
}

function addStatus(unit, statusObj, hasTransformCharm = false) {
  if (!statusObj) return { unit, applied: false };
  // Check resist
  const resist =
    (unit.passive?.statusResist || 0) + (unit.side === 'ally' && hasTransformCharm ? 0.15 : 0);
  if (['burn', 'confusion', 'fear'].includes(statusObj.id) && Math.random() < resist) {
    return { unit, applied: false, resisted: true };
  }
  const existingIdx = unit.statuses.findIndex((s) => s.id === statusObj.id);
  const nextStatuses = [...unit.statuses];
  const newEntry = {
    id: statusObj.id,
    duration: statusObj.duration || 2,
    value: statusObj.value || 0,
  };
  if (existingIdx >= 0) {
    nextStatuses[existingIdx] = newEntry;
  } else {
    nextStatuses.push(newEntry);
  }
  return { unit: { ...unit, statuses: nextStatuses }, applied: true };
}

function advanceTimelineToNextLivingActor(combatants) {
  const alive = combatants.filter((c) => c.hp > 0);
  if (alive.length === 0) return { combatants, activeUid: null };

  // Find smallest actionValue
  let minAv = Infinity;
  for (const c of alive) {
    if (c.actionValue < minAv) minAv = c.actionValue;
  }
  const delta = Math.max(0, minAv);
  const stepped = combatants.map((c) =>
    c.hp > 0 ? { ...c, actionValue: Math.max(0, c.actionValue - delta) } : c
  );

  // Pick actor with actionValue === 0 (ally tie-break first, then higher spd)
  const candidates = stepped
    .filter((c) => c.hp > 0 && c.actionValue === 0)
    .sort((a, b) => {
      if (a.side !== b.side) return a.side === 'ally' ? -1 : 1;
      return b.spd - a.spd;
    });

  const active = candidates[0] || stepped.find((c) => c.hp > 0);
  return { combatants: stepped, activeUid: active ? active.uid : null };
}

function checkBattleOutcome(combatants) {
  const alliesAlive = combatants.some((c) => c.side === 'ally' && c.hp > 0);
  const enemiesAlive = combatants.some((c) => c.side === 'enemy' && c.hp > 0);
  if (!enemiesAlive) return 'victory';
  if (!alliesAlive) return 'defeat';
  return 'ongoing';
}

function updateCombatant(combatants, uid, updater) {
  return combatants.map((c) => (c.uid === uid ? updater(c) : c));
}

function tickDownCooldownsAndStatuses(unit) {
  const nextCooldowns = {};
  Object.entries(unit.cooldowns || {}).forEach(([k, v]) => {
    if (v > 1) nextCooldowns[k] = v - 1;
  });
  const nextStatuses = (unit.statuses || [])
    .map((s) => ({ ...s, duration: s.duration - 1 }))
    .filter((s) => s.duration > 0);
  return {
    ...unit,
    defending: false,
    cooldowns: nextCooldowns,
    statuses: nextStatuses,
  };
}

function processStartOfTurnEffects(unit, logs) {
  let updated = { ...unit, defending: false };
  const burn = updated.statuses.find((s) => s.id === 'burn');
  if (burn && updated.hp > 0) {
    const burnDmg = burn.value || 10;
    const res = applyDamageToUnit(updated, burnDmg);
    updated = res.unit;
    logs.push(`화상의 불길이 ${updated.name}을(를) 태워 ${res.hpDamage}의 피해를 입혔다.`);
  }
  const hasFear = updated.statuses.some((s) => s.id === 'fear');
  const hasConfusion = updated.statuses.some((s) => s.id === 'confusion');
  return { unit: updated, hasFear, hasConfusion };
}

function addHyanggaCharge(state, amount) {
  const hasInsight = state.combatants.some(
    (c) => c.side === 'ally' && c.hp > 0 && c.passive?.gaugeBonusPct
  );
  const multiplier = hasInsight ? 1.2 : 1.0;
  return Math.min(100, state.hyanggaGauge + Math.round(amount * multiplier));
}

export function initBattleState({
  party,
  enemyIds,
  relics = [],
  consumables = {},
  hyanggaList = [],
  jeongsa = 50,
  gii = 50,
  battleMeta = {},
}) {
  const allies = party.map((m) => createAllyCombatant(m, relics, jeongsa));
  const enemies = enemyIds.map((eid, idx) =>
    createEnemyCombatant(eid, idx, Boolean(battleMeta.weakenBoss))
  );

  const initialGauge = relics.includes('sun_moon_orb') ? 25 : 0;
  const { combatants, activeUid } = advanceTimelineToNextLivingActor([...allies, ...enemies]);

  const introLog = [
    `전운이 감도는 가운데 ${enemies.map((e) => e.name).join(', ')}이(가) 앞길을 막아섰다!`,
  ];
  if (battleMeta.weakenBoss) {
    introLog.push(`호녀의 산군 기백이 불개를 위압하여 적 우두머리의 공격력이 약화되었다!`);
  }
  if (initialGauge > 0) {
    introLog.push(`[일월옥]의 영험으로 향가 영창 게이지 ${initialGauge}을(를) 머금고 개전한다.`);
  }

  return {
    combatants,
    activeUid,
    round: 1,
    hyanggaGauge: initialGauge,
    relics,
    consumables: { ...consumables },
    hyanggaList,
    jeongsa,
    gii,
    status: 'ongoing', // 'ongoing' | 'victory' | 'defeat'
    gimmickBanner: null,
    logs: introLog,
  };
}

/**
 * 상단 행동 순서 타임라인 미리보기 (상태 변경 없음)
 */
export function getTurnOrderPreview(battleState, count = 8) {
  let sim = battleState.combatants
    .filter((c) => c.hp > 0)
    .map((c) => ({
      uid: c.uid,
      id: c.id,
      name: c.name,
      side: c.side,
      portrait: c.portrait,
      spd: c.spd,
      actionValue: c.actionValue,
    }));

  if (sim.length === 0) return [];
  const order = [];

  for (let i = 0; i < count; i++) {
    let minAv = Infinity;
    for (const u of sim) {
      if (u.actionValue < minAv) minAv = u.actionValue;
    }
    sim = sim.map((u) => ({ ...u, actionValue: Math.max(0, u.actionValue - minAv) }));
    sim.sort((a, b) => {
      if (a.actionValue !== b.actionValue) return a.actionValue - b.actionValue;
      if (a.side !== b.side) return a.side === 'ally' ? -1 : 1;
      return b.spd - a.spd;
    });
    const next = sim[0];
    order.push({ ...next, isCurrent: i === 0 });
    next.actionValue = calcBaseInterval(next.spd);
  }
  return order;
}

/**
 * 아군 턴 시작 시 화상/공포/혼란 자동 처리 (UI에서 아군 턴 진입 전 1회 호출 가능)
 */
export function prepareAllyTurnIfNeeded(battleState) {
  const actor = battleState.combatants.find((c) => c.uid === battleState.activeUid);
  if (!actor || actor.side !== 'ally' || battleState.status !== 'ongoing') {
    return battleState;
  }

  const logs = [...battleState.logs];
  const { unit: tickedActor, hasFear } = processStartOfTurnEffects(actor, logs);
  let combatants = updateCombatant(battleState.combatants, actor.uid, () => tickedActor);

  if (tickedActor.hp <= 0) {
    const outcome = checkBattleOutcome(combatants);
    const adv = advanceTimelineToNextLivingActor(combatants);
    return {
      ...battleState,
      combatants: adv.combatants,
      activeUid: adv.activeUid,
      status: outcome,
      logs,
    };
  }

  if (hasFear) {
    logs.push(`${tickedActor.name}은(는) 공포에 질려 이번 턴을 움직이지 못하였다!`);
    const resetActor = tickDownCooldownsAndStatuses({
      ...tickedActor,
      actionValue: calcBaseInterval(tickedActor.spd),
    });
    combatants = updateCombatant(combatants, actor.uid, () => resetActor);
    const adv = advanceTimelineToNextLivingActor(combatants);
    return {
      ...battleState,
      combatants: adv.combatants,
      activeUid: adv.activeUid,
      logs,
    };
  }

  return {
    ...battleState,
    combatants,
    logs,
  };
}

/**
 * 아군 커맨드 실행
 * action = { type: 'attack'|'skill'|'item'|'defend'|'hyangga', targetUid?, skillId?, itemId?, hyanggaId? }
 */
export function executePlayerAction(battleState, action) {
  if (battleState.status !== 'ongoing') return battleState;

  let combatants = [...battleState.combatants];
  const actor = combatants.find((c) => c.uid === battleState.activeUid);
  if (!actor || actor.side !== 'ally' || actor.hp <= 0) return battleState;

  const logs = [...battleState.logs];
  let hyanggaGauge = battleState.hyanggaGauge;
  const consumables = { ...battleState.consumables };
  const hasTransformCharm = battleState.relics.includes('transform_charm');
  const { mysticBonusPct } = getWorldviewBonuses(battleState.jeongsa, battleState.gii);
  const hasSunMoonOrb = battleState.relics.includes('sun_moon_orb');

  let forcedNextActorUid = null;
  let gimmickBanner = null;

  const firstAliveEnemy = combatants.find((c) => c.side === 'enemy' && c.hp > 0);
  const targetEnemy =
    combatants.find((c) => c.uid === action.targetUid && c.hp > 0) || firstAliveEnemy;

  if (action.type === 'attack' && targetEnemy) {
    const atk = getEffectiveCombatAtk(actor);
    const isCrit = actor.passive?.critBonus && Math.random() < actor.passive.critBonus;
    const raw = isCrit ? Math.round(atk * 1.45) : atk;
    const dmg = computeDamage(raw, targetEnemy.def, targetEnemy.defending);
    const res = applyDamageToUnit(targetEnemy, dmg);
    combatants = updateCombatant(combatants, targetEnemy.uid, () => res.unit);
    hyanggaGauge = addHyanggaCharge({ combatants, hyanggaGauge }, 15);
    logs.push(
      `${actor.name}이(가) ${targetEnemy.name}을(를) 향해 칼끝을 내질렀다! ${
        isCrit ? '[치명타] ' : ''
      }${dmg}의 피해.`
    );
  } else if (action.type === 'defend') {
    const shieldGain = 16 + Math.round(actor.def * 0.6);
    combatants = updateCombatant(combatants, actor.uid, (u) => ({
      ...u,
      defending: true,
      shield: u.shield + shieldGain,
    }));
    hyanggaGauge = addHyanggaCharge({ combatants, hyanggaGauge }, 10);
    logs.push(`${actor.name}이(가) 태세를 낮추어 방어에 집중하며 방어막(${shieldGain})을 두른다.`);
  } else if (action.type === 'skill') {
    const skill = actor.skills.find((s) => s.id === action.skillId);
    if (!skill) return battleState;

    if (skill.id === 'gi_brush') {
      // 기이의 붓: 모든 적 약점/예고 간파 + 선택한 아군 1인 행동 순서 즉시 앞당김
      combatants = combatants.map((c) =>
        c.side === 'enemy' && c.hp > 0 ? { ...c, revealed: true } : c
      );
      const chosenAlly =
        combatants.find((c) => c.uid === action.targetUid && c.side === 'ally' && c.hp > 0) ||
        combatants.find((c) => c.side === 'ally' && c.hp > 0 && c.uid !== actor.uid) ||
        actor;

      combatants = updateCombatant(combatants, chosenAlly.uid, (u) => ({
        ...u,
        actionValue: 0,
      }));
      forcedNextActorUid = chosenAlly.uid;
      hyanggaGauge = addHyanggaCharge({ combatants, hyanggaGauge }, 14);
      gimmickBanner = `기이의 붓 발동! 적의 약점과 다음 수를 꿰뚫고 ${chosenAlly.name}의 차례를 앞당겼습니다.`;
      logs.push(
        `${actor.name}이(가) [기이의 붓]을 휘둘러 적의 약점과 다음 계책을 만천하에 드러내고, ${chosenAlly.name}에게 즉시 행동할 기운을 불어넣었다!`
      );
    } else if (skill.type === 'mystic_attack' && targetEnemy) {
      const atk = getEffectiveCombatAtk(actor);
      const scaled = Math.round(atk * skill.multiplier * (1 + mysticBonusPct / 100));
      const dmg = computeDamage(scaled, targetEnemy.def, targetEnemy.defending);
      let res = applyDamageToUnit(targetEnemy, dmg);
      let statusNote = '';
      if (skill.applyStatus && (!skill.applyStatus.chance || Math.random() < skill.applyStatus.chance)) {
        const st = addStatus(res.unit, skill.applyStatus, false);
        res.unit = st.unit;
        if (st.applied) {
          statusNote =
            skill.applyStatus.id === 'confusion' ? ' 적이 혼란에 빠졌다!' : ' 적의 공격력이 약화되었다!';
        }
      }
      combatants = updateCombatant(combatants, targetEnemy.uid, () => res.unit);
      hyanggaGauge = addHyanggaCharge({ combatants, hyanggaGauge }, 18);
      logs.push(`${actor.name}의 [${skill.name}]! ${targetEnemy.name}에게 ${dmg}의 주술 피해.${statusNote}`);
    } else if (skill.type === 'physical_attack' && targetEnemy) {
      const atk = getEffectiveCombatAtk(actor);
      let mult = skill.multiplier;
      if (skill.bonusVsStatus && targetEnemy.statuses.length > 0) {
        mult *= 1 + skill.bonusVsStatus;
      }
      const isCrit = actor.passive?.critBonus && Math.random() < actor.passive.critBonus;
      const raw = Math.round(atk * mult * (isCrit ? 1.45 : 1));
      const dmg = computeDamage(raw, targetEnemy.def, targetEnemy.defending, skill.ignoreDef || 0);
      let res = applyDamageToUnit(targetEnemy, dmg);
      if (skill.applyStatus && Math.random() < (skill.applyStatus.chance || 1)) {
        res.unit = addStatus(res.unit, skill.applyStatus).unit;
      }
      combatants = updateCombatant(combatants, targetEnemy.uid, () => res.unit);
      hyanggaGauge = addHyanggaCharge({ combatants, hyanggaGauge }, 18);
      logs.push(
        `${actor.name}이(가) [${skill.name}]을(를) 펼쳐 ${targetEnemy.name}에게 ${
          isCrit ? '[치명타] ' : ''
        }${dmg}의 피해를 입혔다.`
      );
    } else if (skill.type === 'aoe_shield' || skill.type === 'aoe_attack' || skill.type === 'aoe_debuff') {
      const atk = getEffectiveCombatAtk(actor);
      const shieldAmt = skill.shieldAmount || 0;
      if (shieldAmt > 0) {
        combatants = combatants.map((c) =>
          c.side === 'ally' && c.hp > 0 ? { ...c, shield: c.shield + shieldAmt } : c
        );
      }
      let totalHit = 0;
      combatants = combatants.map((c) => {
        if (c.side !== 'enemy' || c.hp <= 0) return c;
        const dmg = computeDamage(Math.round(atk * skill.multiplier), c.def, c.defending);
        totalHit += dmg;
        let res = applyDamageToUnit(c, dmg);
        if (skill.applyStatus && Math.random() < (skill.applyStatus.chance || 1)) {
          res.unit = addStatus(res.unit, skill.applyStatus).unit;
        }
        return res.unit;
      });
      hyanggaGauge = addHyanggaCharge({ combatants, hyanggaGauge }, 20);
      logs.push(
        `${actor.name}의 [${skill.name}]! 적 전체에 도합 ${totalHit}의 피해를 가하고${
          shieldAmt ? ` 아군 전체에 방어막(${shieldAmt})을 세웠다.` : ' 흔적을 남겼다.'
        }`
      );
    } else if (skill.type === 'party_heal') {
      const healBonus = actor.passive?.healBonusPct ? 1 + actor.passive.healBonusPct : 1;
      const healAmt = Math.round(skill.healAmount * healBonus);
      combatants = combatants.map((c) => {
        if (c.side !== 'ally' || c.hp <= 0) return c;
        return {
          ...c,
          hp: Math.min(c.maxHp, c.hp + healAmt),
          statuses: skill.cleanse
            ? c.statuses.filter((s) => !['burn', 'confusion', 'fear', 'atkDown'].includes(s.id))
            : c.statuses,
        };
      });
      hyanggaGauge = addHyanggaCharge({ combatants, hyanggaGauge }, 16);
      logs.push(
        `${actor.name}이(가) [${skill.name}]을(를) 읊어 아군 전체의 체력을 ${healAmt} 회복하고 탁한 기운을 씻어냈다.`
      );
    }

    // Set cooldown on used skill (+1 because tickDown runs at end of actor turn)
    combatants = updateCombatant(combatants, actor.uid, (u) => ({
      ...u,
      cooldowns: { ...u.cooldowns, [skill.id]: (skill.cooldown || 2) + 1 },
    }));
  } else if (action.type === 'item') {
    const item = ITEMS[action.itemId];
    if (!item || (consumables[action.itemId] || 0) <= 0) return battleState;
    consumables[action.itemId] -= 1;

    if (item.effect.heal) {
      const allyTarget =
        combatants.find((c) => c.uid === action.targetUid && c.side === 'ally' && c.hp > 0) ||
        actor;
      combatants = updateCombatant(combatants, allyTarget.uid, (u) => ({
        ...u,
        hp: Math.min(u.maxHp, u.hp + item.effect.heal),
        statuses: item.effect.cleanse
          ? u.statuses.filter((s) => !['burn', 'confusion', 'fear', 'atkDown'].includes(s.id))
          : u.statuses,
      }));
      logs.push(
        `${actor.name}이(가) ${allyTarget.name}에게 [${item.name}]을(를) 먹여 체력 ${item.effect.heal}을(를) 회복${
          item.effect.cleanse ? '하고 상태이상을 정화' : ''
        }시켰다.`
      );
    } else if (item.effect.cleanse || item.effect.shield) {
      combatants = combatants.map((c) => {
        if (c.side !== 'ally' || c.hp <= 0) return c;
        return {
          ...c,
          shield: c.shield + (item.effect.shield || 0),
          statuses: item.effect.cleanse
            ? c.statuses.filter((s) => !['burn', 'confusion', 'fear', 'atkDown'].includes(s.id))
            : c.statuses,
        };
      });
      logs.push(`${actor.name}이(가) [${item.name}]을(를) 펼쳐 아군 전체를 정화하고 방어막(${item.effect.shield})을 세웠다.`);
    } else if (item.effect.hyanggaGauge) {
      hyanggaGauge = Math.min(100, hyanggaGauge + item.effect.hyanggaGauge);
      logs.push(`${actor.name}이(가) [${item.name}]을(를) 피워 향가 영창 게이지가 ${item.effect.hyanggaGauge} 차올랐다.`);
    }
  } else if (action.type === 'hyangga') {
    const hyangga = HYANGGA[action.hyanggaId];
    if (!hyangga || hyanggaGauge < 100) return battleState;

    const giiMult = 1 + mysticBonusPct / 100 + (hasSunMoonOrb ? 0.2 : 0);
    const power = Math.round(hyangga.basePower * giiMult);
    hyanggaGauge = 0;

    if (hyangga.id === 'seodongyo') {
      combatants = combatants.map((c) => {
        if (c.side !== 'enemy' || c.hp <= 0) return c;
        let res = applyDamageToUnit(c, power);
        res.unit = addStatus(res.unit, { id: 'confusion', duration: 2 }).unit;
        res.unit = addStatus(res.unit, { id: 'atkDown', duration: 2, value: 0.2 }).unit;
        return res.unit;
      });
      logs.push(
        `[향가 영창 · 서동요] 동요 소리가 천지를 흔들어 적 전체에 ${power}의 주술 피해와 혼란을 안겼다!`
      );
    } else if (hyangga.id === 'hyeseongga') {
      combatants = combatants.map((c) => {
        if (c.side === 'ally' && c.hp > 0) {
          return {
            ...c,
            statuses: c.statuses.filter((s) => !['burn', 'confusion', 'fear'].includes(s.id)),
          };
        }
        if (c.side === 'enemy' && c.hp > 0) {
          let res = applyDamageToUnit(c, power);
          res.unit = addStatus(res.unit, { id: 'burn', duration: 2, value: 14 }).unit;
          return res.unit;
        }
        return c;
      });
      logs.push(
        `[향가 영창 · 혜성가] 별빛이 요기를 씻어내어 적 전체에 ${power}의 피해와 화상을 입히고 아군을 정화했다!`
      );
    } else if (hyangga.id === 'haega') {
      combatants = combatants.map((c) => {
        if (c.side !== 'enemy' || c.hp <= 0) return c;
        let res = applyDamageToUnit(c, power);
        res.unit = addStatus(res.unit, { id: 'fear', duration: 1 }).unit;
        return res.unit;
      });
      logs.push(
        `[향가 영창 · 해가] 거친 해일 같은 합창이 적 전체를 덮쳐 ${power}의 피해와 공포를 새겼다!`
      );
    } else if (hyangga.id === 'dosolga') {
      const healAmt = Math.round((hyangga.healAmount || 55) * (1 + mysticBonusPct / 200));
      combatants = combatants.map((c) => {
        if (c.side === 'ally' && c.hp > 0) {
          return {
            ...c,
            hp: Math.min(c.maxHp, c.hp + healAmt),
            shield: c.shield + 20,
          };
        }
        if (c.side === 'enemy' && c.hp > 0) {
          return applyDamageToUnit(c, power).unit;
        }
        return c;
      });
      logs.push(
        `[향가 영창 · 도솔가] 하늘에서 꽃비가 내려 아군을 ${healAmt} 회복시키고 적 전체에 ${power}의 성스러운 피해를 입혔다!`
      );
    }
    gimmickBanner = `향가 [${hyangga.name}] 영창 발동!`;
  }

  // Advance actor's actionValue & tick down actor's cooldowns/statuses
  combatants = updateCombatant(combatants, actor.uid, (u) => {
    const ticked = tickDownCooldownsAndStatuses(u);
    return {
      ...ticked,
      // If gi_brush selected self, keep actionValue at 0
      actionValue: forcedNextActorUid === u.uid ? 0 : calcBaseInterval(u.spd),
    };
  });

  const outcome = checkBattleOutcome(combatants);
  if (outcome !== 'ongoing') {
    if (outcome === 'victory') {
      logs.push(`적들이 모두 쓰러져 전장에 맑은 먹향과 고요가 찾아왔다!`);
    } else {
      logs.push(`아군이 모두 쓰러져 급히 전장을 이탈하였다...`);
    }
    return {
      ...battleState,
      combatants,
      hyanggaGauge,
      consumables,
      status: outcome,
      gimmickBanner,
      logs: logs.slice(-24),
    };
  }

  let nextActiveUid = forcedNextActorUid;
  if (!nextActiveUid) {
    const adv = advanceTimelineToNextLivingActor(combatants);
    combatants = adv.combatants;
    nextActiveUid = adv.activeUid;
  }

  return {
    ...battleState,
    combatants,
    activeUid: nextActiveUid,
    hyanggaGauge,
    consumables,
    gimmickBanner,
    logs: logs.slice(-24),
  };
}

/**
 * 적 1체의 턴 실행 (화상/공포/혼란/불개 2턴 일식 화염 + 유물 반감/반사 기믹 포함)
 */
export function executeEnemyTurn(battleState) {
  if (battleState.status !== 'ongoing') return battleState;

  let combatants = [...battleState.combatants];
  const enemy = combatants.find((c) => c.uid === battleState.activeUid);
  if (!enemy || enemy.side !== 'enemy' || enemy.hp <= 0) return battleState;

  const logs = [...battleState.logs];
  let hyanggaGauge = battleState.hyanggaGauge;
  let gimmickBanner = null;
  const hasSeoSilk = battleState.relics.includes('seo_silk');
  const hasBronzeMirror = battleState.relics.includes('bronze_mirror');
  const hasTransformCharm = battleState.relics.includes('transform_charm');

  // 1. Start of turn effects (burn, fear, confusion)
  const { unit: postStartEnemy, hasFear, hasConfusion } = processStartOfTurnEffects(enemy, logs);
  combatants = updateCombatant(combatants, enemy.uid, () => postStartEnemy);

  if (postStartEnemy.hp <= 0) {
    const outcome = checkBattleOutcome(combatants);
    const adv = advanceTimelineToNextLivingActor(combatants);
    return {
      ...battleState,
      combatants: adv.combatants,
      activeUid: adv.activeUid,
      status: outcome,
      logs: logs.slice(-24),
    };
  }

  if (hasFear) {
    logs.push(`${postStartEnemy.name}은(는) 공포에 질려 행동하지 못하였다!`);
  } else if (hasConfusion && Math.random() < 0.65) {
    // Confusion: attacks an enemy (or self if alone)
    const otherEnemies = combatants.filter((c) => c.side === 'enemy' && c.hp > 0 && c.uid !== postStartEnemy.uid);
    const confusedTarget = otherEnemies[0] || postStartEnemy;
    const atk = getEffectiveCombatAtk(postStartEnemy);
    const dmg = computeDamage(Math.round(atk * 0.85), confusedTarget.def, false);
    const res = applyDamageToUnit(confusedTarget, dmg);
    combatants = updateCombatant(combatants, confusedTarget.uid, () => res.unit);
    logs.push(
      `혼란에 빠진 ${postStartEnemy.name}이(가) 분별을 잃고 ${
        confusedTarget.uid === postStartEnemy.uid ? '자기 자신' : confusedTarget.name
      }을(를) 물어뜯어 ${dmg}의 피해!`
    );
  } else {
    // Normal Enemy Pattern Execution
    const pattern = getEnemyNextPattern(postStartEnemy);
    const atk = getEffectiveCombatAtk(postStartEnemy);

    if (pattern.type === 'boss_eclipse_fire') {
      // 불개 2턴 주기 [일식 화염]
      const rawFire = Math.round(atk * (pattern.multiplier || 1.05));
      const protectedByRelic = hasSeoSilk || hasBronzeMirror;
      let totalReflected = 0;

      combatants = combatants.map((c) => {
        if (c.side !== 'ally' || c.hp <= 0) return c;
        let dmg = computeDamage(rawFire, c.def, c.defending);
        if (protectedByRelic) {
          dmg = Math.max(2, Math.round(dmg * 0.5));
        }
        let res = applyDamageToUnit(c, dmg);
        if (!hasSeoSilk && pattern.applyStatus) {
          res.unit = addStatus(res.unit, pattern.applyStatus, hasTransformCharm).unit;
        }
        if (hasBronzeMirror) {
          totalReflected += Math.max(6, Math.round(dmg * 0.6));
        }
        return res.unit;
      });

      hyanggaGauge = addHyanggaCharge({ combatants, hyanggaGauge }, 18);

      if (hasBronzeMirror && totalReflected > 0) {
        const reflectRes = applyDamageToUnit(
          combatants.find((c) => c.uid === postStartEnemy.uid),
          totalReflected
        );
        combatants = updateCombatant(combatants, postStartEnemy.uid, () => reflectRes.unit);
      }

      if (hasSeoSilk && hasBronzeMirror) {
        gimmickBanner =
          '세오의 비단 + 다뉴세문경 공명! 일식 화염 피해 반감·화상 무효 및 화염 반사!';
        logs.push(
          `[보스 기믹] 불개가 [일식 화염]을 내뿜었으나 [세오의 비단]과 [다뉴세문경]이 빛나 피해가 반감되고 ${totalReflected}의 불길이 불개에게 되돌아갔다!`
        );
      } else if (hasSeoSilk) {
        gimmickBanner = '세오의 비단 발동! 일식 화염 피해 반감 및 화상 완전 차단!';
        logs.push(
          `[보스 기믹] 불개가 [일식 화염]을 퍼부었으나 [세오의 비단]이 아군을 감싸 피해가 반감되고 화상을 막아냈다!`
        );
      } else if (hasBronzeMirror) {
        gimmickBanner = `다뉴세문경 발동! 일식 화염 반감 및 ${totalReflected} 반사 피해!`;
        logs.push(
          `[보스 기믹] 불개의 [일식 화염]이 [다뉴세문경]에 부딪혀 반감되고 ${totalReflected}의 화염을 불개에게 반사했다!`
        );
      } else {
        logs.push(
          `불개가 하늘을 덮는 [일식 화염(日蝕火焰)]을 토해 아군 전체가 거센 불길과 화상에 휩싸였다!`
        );
      }
    } else if (pattern.type === 'aoe') {
      const raw = Math.round(atk * (pattern.multiplier || 0.8));
      combatants = combatants.map((c) => {
        if (c.side !== 'ally' || c.hp <= 0) return c;
        const dmg = computeDamage(raw, c.def, c.defending);
        let res = applyDamageToUnit(c, dmg);
        if (pattern.applyStatus && Math.random() < (pattern.applyStatus.chance || 1)) {
          res.unit = addStatus(res.unit, pattern.applyStatus, hasTransformCharm).unit;
        }
        return res.unit;
      });
      hyanggaGauge = addHyanggaCharge({ combatants, hyanggaGauge }, 14);
      logs.push(`${postStartEnemy.name}의 [${pattern.name}]! 아군 전체가 일격을 맞았다.`);
    } else {
      // Single target (or self_shield + single)
      if (pattern.type === 'self_shield' && pattern.shieldAmount) {
        combatants = updateCombatant(combatants, postStartEnemy.uid, (u) => ({
          ...u,
          shield: u.shield + pattern.shieldAmount,
        }));
      }
      const aliveAllies = combatants.filter((c) => c.side === 'ally' && c.hp > 0);
      if (aliveAllies.length > 0) {
        const targetAlly = aliveAllies[Math.floor(Math.random() * aliveAllies.length)];
        const raw = Math.round(atk * (pattern.multiplier || 1.0));
        const dmg = computeDamage(raw, targetAlly.def, targetAlly.defending);
        let res = applyDamageToUnit(targetAlly, dmg);
        let stMsg = '';
        if (pattern.applyStatus && Math.random() < (pattern.applyStatus.chance || 1)) {
          const st = addStatus(res.unit, pattern.applyStatus, hasTransformCharm);
          res.unit = st.unit;
          if (st.applied) stMsg = ' (상태이상 부여!)';
        }
        combatants = updateCombatant(combatants, targetAlly.uid, () => res.unit);
        hyanggaGauge = addHyanggaCharge({ combatants, hyanggaGauge }, 12);
        logs.push(
          `${postStartEnemy.name}이(가) [${pattern.name}]으로 ${targetAlly.name}을(를) 강타하여 ${dmg}의 피해.${stMsg}`
        );
      }
    }
  }

  // Advance enemy turn count & tick statuses
  combatants = updateCombatant(combatants, postStartEnemy.uid, (u) => {
    const ticked = tickDownCooldownsAndStatuses(u);
    return {
      ...ticked,
      turnCount: u.turnCount + 1,
      actionValue: calcBaseInterval(u.spd),
    };
  });

  const outcome = checkBattleOutcome(combatants);
  if (outcome !== 'ongoing') {
    logs.push(
      outcome === 'victory'
        ? `적들이 모두 쓰러져 전장에 고요가 찾아왔다!`
        : `아군이 쓰러져 급히 전장에서 물러났다...`
    );
    return {
      ...battleState,
      combatants,
      hyanggaGauge,
      status: outcome,
      gimmickBanner,
      logs: logs.slice(-24),
    };
  }

  const adv = advanceTimelineToNextLivingActor(combatants);
  return {
    ...battleState,
    combatants: adv.combatants,
    activeUid: adv.activeUid,
    hyanggaGauge,
    round: battleState.round + 1,
    gimmickBanner,
    logs: logs.slice(-24),
  };
}
