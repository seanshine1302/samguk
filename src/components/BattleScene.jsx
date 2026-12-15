import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Swords,
  Sparkles,
  Shield,
  Backpack,
  Music,
  Eye,
  Flame,
  Zap,
  AlertTriangle,
  Trophy,
  RotateCcw,
} from 'lucide-react';
import OrientalImage from './OrientalImage.jsx';
import { ITEMS } from '../data/items.js';
import { HYANGGA } from '../data/hyangga.js';
import {
  initBattleState,
  getTurnOrderPreview,
  prepareAllyTurnIfNeeded,
  executePlayerAction,
  executeEnemyTurn,
  getEnemyNextPattern,
} from '../engine/battleEngine.js';

const STATUS_META = {
  burn: { label: '화상', cls: 'bg-[#9E2A2B]/40 text-amber-200 border-[#9E2A2B]' },
  confusion: { label: '혼란', cls: 'bg-purple-900/40 text-purple-200 border-purple-500/60' },
  fear: { label: '공포', cls: 'bg-slate-800/80 text-slate-200 border-slate-400/50' },
  atkUp: { label: '공↑', cls: 'bg-[#C8A45D]/25 text-[#C8A45D] border-[#C8A45D]/60' },
  atkDown: { label: '공↓', cls: 'bg-[#3BA99C]/25 text-[#3BA99C] border-[#3BA99C]/60' },
};

export default function BattleScene({ state, pendingBattle, onVictory, onRetreat }) {
  const [battle, setBattle] = useState(() =>
    prepareAllyTurnIfNeeded(
      initBattleState({
        party: state.party,
        enemyIds: pendingBattle.enemyIds,
        relics: state.inventory.relics,
        consumables: state.inventory.consumables,
        hyanggaList: state.hyanggaList,
        jeongsa: state.jeongsa,
        gii: state.gii,
        battleMeta: { weakenBoss: pendingBattle.weakenBoss },
      })
    )
  );

  const [commandMode, setCommandMode] = useState('root'); // 'root' | 'skill' | 'item' | 'hyangga'
  const [selectedEnemyUid, setSelectedEnemyUid] = useState(() => {
    const first = battle.combatants.find((c) => c.side === 'enemy' && c.hp > 0);
    return first?.uid || null;
  });
  const [pendingAllyTargetAction, setPendingAllyTargetAction] = useState(null);
  const logEndRef = useRef(null);

  const allies = useMemo(
    () => battle.combatants.filter((c) => c.side === 'ally'),
    [battle.combatants]
  );
  const enemies = useMemo(
    () => battle.combatants.filter((c) => c.side === 'enemy'),
    [battle.combatants]
  );

  const activeActor = useMemo(
    () => battle.combatants.find((c) => c.uid === battle.activeUid),
    [battle.combatants, battle.activeUid]
  );

  const turnOrder = useMemo(() => getTurnOrderPreview(battle, 8), [battle]);

  // Keep selected enemy pointing at a living enemy
  useEffect(() => {
    const currentValid = enemies.some((e) => e.uid === selectedEnemyUid && e.hp > 0);
    if (!currentValid) {
      const nextAlive = enemies.find((e) => e.hp > 0);
      if (nextAlive) setSelectedEnemyUid(nextAlive.uid);
    }
  }, [enemies, selectedEnemyUid]);

  // Auto-scroll combat log
  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [battle.logs.length]);

  // Enemy turn automated runner
  useEffect(() => {
    if (battle.status !== 'ongoing') return;
    if (!activeActor || activeActor.side !== 'enemy') return;

    const timer = setTimeout(() => {
      setBattle((prev) => {
        const afterEnemy = executeEnemyTurn(prev);
        return prepareAllyTurnIfNeeded(afterEnemy);
      });
    }, 650);

    return () => clearTimeout(timer);
  }, [battle.status, activeActor]);

  const isPlayerTurn = battle.status === 'ongoing' && activeActor?.side === 'ally';

  const handleAction = (action) => {
    if (!isPlayerTurn) return;
    setCommandMode('root');
    setPendingAllyTargetAction(null);
    setBattle((prev) => {
      const next = executePlayerAction(prev, action);
      return prepareAllyTurnIfNeeded(next);
    });
  };

  const handleSelectAllyTarget = (allyUid) => {
    if (!pendingAllyTargetAction) return;
    handleAction({
      ...pendingAllyTargetAction,
      targetUid: allyUid,
    });
  };

  const handleFinishVictory = () => {
    const partyHpMap = {};
    allies.forEach((a) => {
      partyHpMap[a.id] = a.hp;
    });
    onVictory({
      partyHpMap,
      consumablesRemaining: battle.consumables,
    });
  };

  const usableConsumables = Object.entries(battle.consumables || {}).filter(
    ([id, qty]) => qty > 0 && ITEMS[id]?.type === 'consumable'
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#121417]">
      {/* Top Turn-Order Timeline Bar */}
      <div className="border-b border-[#C8A45D]/30 bg-[#14171C]/95 px-3 sm:px-6 py-2.5">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-serif-kr font-bold text-[#C8A45D] shrink-0">
              행동 순서 (SPD)
            </span>
            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
              {turnOrder.map((unit, idx) => (
                <div
                  key={`${unit.uid}_${idx}`}
                  className={`flex items-center gap-1.5 px-2 py-1 rounded-lg border text-xs shrink-0 transition ${
                    unit.isCurrent
                      ? unit.side === 'ally'
                        ? 'border-[#3BA99C] bg-[#3BA99C]/20 text-[#E8DEC8] ring-1 ring-[#3BA99C]'
                        : 'border-[#9E2A2B] bg-[#9E2A2B]/30 text-[#E8DEC8] ring-1 ring-[#9E2A2B]'
                      : 'border-white/10 bg-[#1C2026] text-[#B6AA92]'
                  }`}
                >
                  <OrientalImage
                    src={unit.portrait}
                    alt={unit.name}
                    hanja={unit.name.slice(0, 1)}
                    variant={unit.side === 'ally' ? 'character' : 'enemy'}
                    className="w-5 h-5 rounded object-cover object-top"
                  />
                  <span className="font-medium whitespace-nowrap">
                    {unit.name.split(' ')[0]}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="text-xs text-[#B6AA92] shrink-0">
            전투: <strong className="text-[#E8DEC8]">{pendingBattle.eventTitle}</strong>
          </div>
        </div>
      </div>

      {/* Main Battlefield Stage */}
      <div className="relative flex-1 flex flex-col justify-between max-w-7xl w-full mx-auto px-3 sm:px-6 py-4 gap-4">
        {/* Background Atmospheric Layer */}
        <div className="relative rounded-2xl border border-[#C8A45D]/30 overflow-hidden bg-[#171A1F] p-4 sm:p-6 shadow-2xl">
          <div className="pointer-events-none absolute inset-0 opacity-30">
            <OrientalImage
              src={pendingBattle.background}
              alt="전장 배경"
              hanja="戰場"
              variant="background"
              className="w-full h-full"
            />
          </div>
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#121417]/75 via-[#121417]/60 to-[#121417]/90" />

          {/* Gimmick / Hyangga Alert Banner */}
          {battle.gimmickBanner && (
            <div className="relative z-10 mb-4 px-4 py-2 rounded-xl border border-[#C8A45D]/60 bg-[#231D12]/90 text-center text-xs sm:text-sm font-serif-kr font-bold text-[#C8A45D] shadow-lg">
              ✦ {battle.gimmickBanner}
            </div>
          )}

          {/* Ally Selection Prompt Banner */}
          {pendingAllyTargetAction && (
            <div className="relative z-10 mb-4 px-4 py-2.5 rounded-xl border border-[#3BA99C] bg-[#132624]/95 flex items-center justify-between gap-3 text-xs sm:text-sm text-[#E8DEC8]">
              <span>
                ✦ 적용할 <strong>아군 카드</strong>를 아래에서 클릭하세요.
              </span>
              <button
                type="button"
                onClick={() => setPendingAllyTargetAction(null)}
                className="px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 text-xs cursor-pointer"
              >
                취소
              </button>
            </div>
          )}

          {/* Enemies Row */}
          <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mb-6">
            {enemies.map((enemy) => {
              const alive = enemy.hp > 0;
              const isSelected = enemy.uid === selectedEnemyUid;
              const isActive = activeActor?.uid === enemy.uid;
              const hpPct = Math.round((enemy.hp / enemy.maxHp) * 100);
              const nextPattern = getEnemyNextPattern(enemy);
              const showIntel = enemy.revealed || enemy.bossGimmick;

              return (
                <button
                  key={enemy.uid}
                  type="button"
                  disabled={!alive}
                  onClick={() => setSelectedEnemyUid(enemy.uid)}
                  className={`text-left p-3.5 rounded-xl border transition-all flex items-center gap-3.5 cursor-pointer ${
                    !alive
                      ? 'opacity-35 border-white/10 bg-[#121417]/60 grayscale cursor-default'
                      : isActive
                      ? 'border-[#9E2A2B] bg-[#281517]/95 ring-2 ring-[#9E2A2B]/80'
                      : isSelected
                      ? 'border-[#C8A45D] bg-[#1D1819]/95 shadow-[0_0_20px_rgba(200,164,93,0.2)]'
                      : 'border-[#9E2A2B]/40 bg-[#171416]/90 hover:border-[#C8A45D]/60'
                  }`}
                >
                  <OrientalImage
                    src={enemy.portrait}
                    alt={enemy.name}
                    hanja={enemy.hanja}
                    variant="enemy"
                    className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl border border-[#9E2A2B]/50 shrink-0"
                  />
                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="font-serif-kr font-bold text-sm sm:text-base text-[#E8DEC8] truncate">
                        {enemy.name}
                      </div>
                      {enemy.isBoss && (
                        <span className="text-[10px] px-2 py-0.5 rounded bg-[#9E2A2B] text-[#E8DEC8] font-bold shrink-0">
                          우두머리
                        </span>
                      )}
                    </div>

                    {/* HP Bar */}
                    <div>
                      <div className="flex justify-between text-[11px] text-[#B6AA92] mb-0.5">
                        <span>
                          체력 {enemy.hp}/{enemy.maxHp}
                          {enemy.shield > 0 && (
                            <span className="ml-1.5 text-sky-300">(방어막 +{enemy.shield})</span>
                          )}
                        </span>
                        <span>속도 {enemy.spd}</span>
                      </div>
                      <div className="h-2 rounded-full bg-[#121417] overflow-hidden border border-white/10">
                        <div
                          className="h-full bg-gradient-to-r from-[#9E2A2B] to-[#D94E4F] transition-all duration-300"
                          style={{ width: `${Math.max(0, hpPct)}%` }}
                        />
                      </div>
                    </div>

                    {/* Statuses */}
                    {enemy.statuses.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {enemy.statuses.map((s) => (
                          <span
                            key={s.id}
                            className={`text-[10px] px-1.5 py-0.5 rounded border ${
                              STATUS_META[s.id]?.cls || 'bg-white/10 text-white'
                            }`}
                          >
                            {STATUS_META[s.id]?.label || s.id} ({s.duration})
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Revealed Intel (기이의 붓) or Boss Telegraph */}
                    {alive && showIntel ? (
                      <div className="mt-1 p-1.5 rounded bg-[#121417]/80 border border-[#3BA99C]/40 text-[11px] space-y-0.5">
                        {enemy.revealed && (
                          <div className="text-[#3BA99C] flex items-center gap-1">
                            <Eye className="w-3 h-3 shrink-0" />
                            <span>약점: {enemy.weakness}</span>
                          </div>
                        )}
                        <div className="text-amber-300 flex items-center gap-1">
                          <AlertTriangle className="w-3 h-3 shrink-0" />
                          <span className="truncate">
                            예고: [{nextPattern.name}] — {nextPattern.intentLabel}
                          </span>
                        </div>
                      </div>
                    ) : (
                      alive && (
                        <div className="text-[11px] text-[#B6AA92]/75">
                          [기이의 붓]으로 약점과 다음 수를 간파할 수 있습니다.
                        </div>
                      )
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Allies Row */}
          <div className="relative z-10 grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
            {allies.map((ally) => {
              const alive = ally.hp > 0;
              const isActive = activeActor?.uid === ally.uid;
              const selectableAsTarget = Boolean(pendingAllyTargetAction) && alive;
              const hpPct = Math.round((ally.hp / ally.maxHp) * 100);

              return (
                <div
                  key={ally.uid}
                  onClick={() => selectableAsTarget && handleSelectAllyTarget(ally.uid)}
                  className={`p-3 rounded-xl border transition-all ${
                    !alive
                      ? 'opacity-40 border-white/10 bg-[#121417]/70 grayscale'
                      : selectableAsTarget
                      ? 'border-[#3BA99C] bg-[#132624]/95 ring-2 ring-[#3BA99C] cursor-pointer hover:scale-[1.02]'
                      : isActive
                      ? 'border-[#C8A45D] bg-[#211E17]/95 ring-2 ring-[#C8A45D]/80'
                      : 'border-white/15 bg-[#121417]/85'
                  }`}
                >
                  <div className="flex items-center gap-2.5 mb-2">
                    <OrientalImage
                      src={ally.portrait}
                      alt={ally.name}
                      hanja={ally.hanja}
                      variant="character"
                      className="w-12 h-14 rounded-lg border border-[#C8A45D]/40 shrink-0"
                      imgClassName="object-cover object-top"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="font-serif-kr font-bold text-sm text-[#E8DEC8] truncate">
                          {ally.name}
                        </span>
                        {isActive && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#C8A45D] text-[#121417] font-bold">
                            행동
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-[#B6AA92]">
                        공 {ally.atk} · 방 {ally.def} · 속 {ally.spd}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] text-[#B6AA92]">
                      <span>체력</span>
                      <span>
                        {ally.hp}/{ally.maxHp}
                        {ally.shield > 0 && (
                          <span className="ml-1 text-sky-300">(+{ally.shield})</span>
                        )}
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-[#1C2026] overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-[#2B8278] to-[#3BA99C] transition-all duration-300"
                        style={{ width: `${Math.max(0, hpPct)}%` }}
                      />
                    </div>
                  </div>

                  {ally.statuses.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {ally.statuses.map((s) => (
                        <span
                          key={s.id}
                          className={`text-[10px] px-1.5 py-0.5 rounded border ${
                            STATUS_META[s.id]?.cls || 'bg-white/10 text-white'
                          }`}
                        >
                          {STATUS_META[s.id]?.label || s.id} ({s.duration})
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom Control Deck + Combat Log */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Command Panel */}
          <div className="lg:col-span-7 rounded-xl border border-[#C8A45D]/35 bg-[#171A1F] p-4 flex flex-col justify-between gap-3">
            {/* Shared Hyangga Gauge */}
            <div>
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="font-serif-kr font-bold text-[#3BA99C] flex items-center gap-1.5">
                  <Music className="w-3.5 h-3.5" />
                  파티 공용 향가 영창 게이지
                </span>
                <span className="font-bold text-[#E8DEC8]">
                  {battle.hyanggaGauge} / 100
                </span>
              </div>
              <div className="h-2.5 rounded-full bg-[#121417] border border-[#3BA99C]/40 overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 ${
                    battle.hyanggaGauge >= 100
                      ? 'bg-gradient-to-r from-[#3BA99C] to-[#C8A45D]'
                      : 'bg-[#3BA99C]'
                  }`}
                  style={{ width: `${battle.hyanggaGauge}%` }}
                />
              </div>
            </div>

            {!isPlayerTurn ? (
              <div className="py-6 text-center text-sm font-serif-kr text-[#B6AA92]">
                {battle.status === 'ongoing'
                  ? `${activeActor?.name || '적'}이(가) 움직이고 있습니다...`
                  : '전투가 종료되었습니다.'}
              </div>
            ) : commandMode === 'root' ? (
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                <button
                  type="button"
                  onClick={() =>
                    handleAction({ type: 'attack', targetUid: selectedEnemyUid })
                  }
                  className="p-3 rounded-xl border border-[#C8A45D]/40 bg-[#121417] hover:bg-[#1E2229] hover:border-[#C8A45D] flex flex-col items-center gap-1.5 transition cursor-pointer"
                >
                  <Swords className="w-5 h-5 text-[#C8A45D]" />
                  <span className="text-xs font-serif-kr font-bold">일반 공격</span>
                </button>

                <button
                  type="button"
                  onClick={() => setCommandMode('skill')}
                  className="p-3 rounded-xl border border-[#3BA99C]/45 bg-[#121417] hover:bg-[#152424] hover:border-[#3BA99C] flex flex-col items-center gap-1.5 transition cursor-pointer"
                >
                  <Zap className="w-5 h-5 text-[#3BA99C]" />
                  <span className="text-xs font-serif-kr font-bold">고유 스킬</span>
                </button>

                <button
                  type="button"
                  onClick={() => setCommandMode('item')}
                  className="p-3 rounded-xl border border-white/20 bg-[#121417] hover:bg-[#1E2229] flex flex-col items-center gap-1.5 transition cursor-pointer"
                >
                  <Backpack className="w-5 h-5 text-[#E8DEC8]" />
                  <span className="text-xs font-serif-kr font-bold">유물/아이템</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleAction({ type: 'defend' })}
                  className="p-3 rounded-xl border border-sky-400/35 bg-[#121417] hover:bg-[#16202B] flex flex-col items-center gap-1.5 transition cursor-pointer"
                >
                  <Shield className="w-5 h-5 text-sky-300" />
                  <span className="text-xs font-serif-kr font-bold">방어</span>
                </button>

                <button
                  type="button"
                  disabled={battle.hyanggaGauge < 100 || battle.hyanggaList.length === 0}
                  onClick={() => setCommandMode('hyangga')}
                  className={`col-span-2 sm:col-span-1 p-3 rounded-xl border flex flex-col items-center gap-1.5 transition ${
                    battle.hyanggaGauge >= 100 && battle.hyanggaList.length > 0
                      ? 'border-[#3BA99C] bg-gradient-to-b from-[#1A3835] to-[#121417] text-[#E8DEC8] animate-jade-pulse cursor-pointer'
                      : 'border-white/10 bg-[#121417]/50 text-[#B6AA92]/40 cursor-not-allowed'
                  }`}
                >
                  <Sparkles className="w-5 h-5 text-[#3BA99C]" />
                  <span className="text-xs font-serif-kr font-bold">향가 영창</span>
                </button>
              </div>
            ) : commandMode === 'skill' ? (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-[#B6AA92]">
                  <span>{activeActor.name}의 고유 스킬 선택</span>
                  <button
                    type="button"
                    onClick={() => setCommandMode('root')}
                    className="text-[#C8A45D] hover:underline cursor-pointer"
                  >
                    ← 뒤로
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {activeActor.skills.map((skill) => {
                    const cd = activeActor.cooldowns?.[skill.id] || 0;
                    return (
                      <button
                        key={skill.id}
                        type="button"
                        disabled={cd > 0}
                        onClick={() => {
                          if (skill.targetType === 'ally') {
                            setPendingAllyTargetAction({
                              type: 'skill',
                              skillId: skill.id,
                            });
                            setCommandMode('root');
                          } else {
                            handleAction({
                              type: 'skill',
                              skillId: skill.id,
                              targetUid: selectedEnemyUid,
                            });
                          }
                        }}
                        className={`text-left p-3 rounded-xl border transition ${
                          cd > 0
                            ? 'border-white/10 bg-[#121417]/50 opacity-50 cursor-not-allowed'
                            : 'border-[#3BA99C]/50 bg-[#121417] hover:border-[#3BA99C] cursor-pointer'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-serif-kr font-bold text-sm text-[#E8DEC8]">
                            {skill.name}{' '}
                            <span className="text-[11px] font-normal text-[#C8A45D]">
                              {skill.hanja}
                            </span>
                          </span>
                          {cd > 0 && (
                            <span className="text-[11px] text-[#E06D6E]">
                              재사용 {cd}턴
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-[#B6AA92] mt-1">
                          {skill.description}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : commandMode === 'item' ? (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-[#B6AA92]">
                  <span>사용할 소비 아이템 선택</span>
                  <button
                    type="button"
                    onClick={() => setCommandMode('root')}
                    className="text-[#C8A45D] hover:underline cursor-pointer"
                  >
                    ← 뒤로
                  </button>
                </div>
                {usableConsumables.length === 0 ? (
                  <div className="text-xs text-[#B6AA92] py-4 text-center">
                    사용 가능한 소비 아이템이 없습니다.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {usableConsumables.map(([itemId, qty]) => {
                      const item = ITEMS[itemId];
                      return (
                        <button
                          key={itemId}
                          type="button"
                          onClick={() => {
                            if (item.targetType === 'ally') {
                              setPendingAllyTargetAction({ type: 'item', itemId });
                              setCommandMode('root');
                            } else {
                              handleAction({ type: 'item', itemId });
                            }
                          }}
                          className="text-left p-2.5 rounded-xl border border-[#C8A45D]/40 bg-[#121417] hover:border-[#C8A45D] flex items-center gap-2.5 cursor-pointer"
                        >
                          <OrientalImage
                            src={item.icon}
                            alt={item.name}
                            hanja={item.hanja}
                            variant="item"
                            className="w-10 h-10 rounded border border-[#C8A45D]/30 shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-[#E8DEC8]">
                              {item.name} (x{qty})
                            </div>
                            <div className="text-[11px] text-[#B6AA92] line-clamp-1">
                              {item.description}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            ) : (
              /* Hyangga Selection */
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-[#B6AA92]">
                  <span>영창할 향가(鄕歌) 선택 — 기이(紀異) 수치에 따라 위력 증폭</span>
                  <button
                    type="button"
                    onClick={() => setCommandMode('root')}
                    className="text-[#C8A45D] hover:underline cursor-pointer"
                  >
                    ← 뒤로
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {battle.hyanggaList.map((hId) => {
                    const h = HYANGGA[hId];
                    if (!h) return null;
                    return (
                      <button
                        key={hId}
                        type="button"
                        onClick={() => handleAction({ type: 'hyangga', hyanggaId: hId })}
                        className="text-left p-2.5 rounded-xl border border-[#3BA99C]/60 bg-[#132423] hover:border-[#3BA99C] flex items-center gap-2.5 cursor-pointer"
                      >
                        <OrientalImage
                          src={h.icon}
                          alt={h.name}
                          hanja={h.hanja}
                          variant="hyangga"
                          className="w-11 h-11 rounded border border-[#3BA99C]/50 shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="font-serif-kr font-bold text-sm text-[#E8DEC8]">
                            {h.name}{' '}
                            <span className="text-[11px] text-[#3BA99C]">{h.hanja}</span>
                          </div>
                          <p className="text-[11px] text-[#B6AA92] line-clamp-2">
                            {h.description}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Classical Chronicle Battle Log */}
          <div className="lg:col-span-5 rounded-xl border border-[#C8A45D]/30 bg-[#14171C] p-3.5 flex flex-col">
            <div className="text-xs font-serif-kr font-bold text-[#C8A45D] mb-2 flex items-center gap-1.5">
              <Flame className="w-3.5 h-3.5" />
              전투 사초 기록
            </div>
            <div className="h-36 overflow-y-auto space-y-1.5 pr-1 font-serif-kr text-xs leading-relaxed">
              {battle.logs.map((entry, idx) => (
                <p
                  key={idx}
                  className={`border-l-2 pl-2 ${
                    entry.includes('향가 영창') || entry.includes('보스 기믹')
                      ? 'border-[#3BA99C] text-[#E8DEC8]'
                      : entry.includes('일식 화염') || entry.includes('공포')
                      ? 'border-[#9E2A2B] text-amber-200'
                      : 'border-[#C8A45D]/40 text-[#B6AA92]'
                  }`}
                >
                  {entry}
                </p>
              ))}
              <div ref={logEndRef} />
            </div>
          </div>
        </div>
      </div>

      {/* Victory / Defeat Modal Overlay */}
      {battle.status !== 'ongoing' && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-md w-full rounded-2xl border border-[#C8A45D]/60 bg-[#171A1F] p-6 text-center space-y-4 shadow-2xl hanji-surface">
            {battle.status === 'victory' ? (
              <>
                <div className="w-14 h-14 mx-auto rounded-full bg-[#3BA99C]/20 border border-[#3BA99C] flex items-center justify-center">
                  <Trophy className="w-7 h-7 text-[#C8A45D]" />
                </div>
                <h3 className="font-serif-kr text-2xl font-bold text-[#E8DEC8]">
                  전투 승리
                </h3>
                <p className="text-sm text-[#B6AA92]">
                  어둠의 무리를 물리치고 전장의 기록을 사서에 새겼습니다.
                </p>
                <button
                  type="button"
                  onClick={handleFinishVictory}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-[#8E6F32] to-[#C8A45D] text-[#121417] font-serif-kr font-bold hover:brightness-110 transition cursor-pointer"
                >
                  전리품 수령 및 계속하기
                </button>
              </>
            ) : (
              <>
                <div className="w-14 h-14 mx-auto rounded-full bg-[#9E2A2B]/25 border border-[#9E2A2B] flex items-center justify-center">
                  <RotateCcw className="w-7 h-7 text-[#E06D6E]" />
                </div>
                <h3 className="font-serif-kr text-2xl font-bold text-[#E8DEC8]">
                  전열 붕괴
                </h3>
                <p className="text-sm text-[#B6AA92]">
                  일행이 큰 부상을 입어 거점으로 물러납니다. 저잣거리에서 전열을 가다듬은 뒤 다시 도전하세요.
                </p>
                <button
                  type="button"
                  onClick={onRetreat}
                  className="w-full py-3 rounded-xl bg-[#9E2A2B] text-[#E8DEC8] font-serif-kr font-bold hover:brightness-110 transition cursor-pointer"
                >
                  거점으로 후퇴 (체력 50% 회복)
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
