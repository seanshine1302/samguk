import { useState } from 'react';
import { X, Users, Shield, Music, ArrowLeftRight } from 'lucide-react';
import OrientalImage from './OrientalImage.jsx';
import { CHARACTERS } from '../data/characters.js';
import { ITEMS } from '../data/items.js';
import { HYANGGA_LIST } from '../data/hyangga.js';
import { getEffectiveStats } from '../engine/gameReducer.js';

export default function PartyInventory({ state, onClose, onSwapMember }) {
  const [tab, setTab] = useState('party'); // 'party' | 'relics' | 'hyangga'

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6">
      <div className="max-w-4xl w-full max-h-[90vh] flex flex-col rounded-2xl border border-[#C8A45D]/50 bg-[#171A1F] overflow-hidden shadow-2xl hanji-surface">
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#C8A45D]/25 flex items-center justify-between bg-[#14171C]">
          <h2 className="font-serif-kr text-lg sm:text-xl font-bold text-[#E8DEC8]">
            일행 · 신물 유물 · 향가집
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-[#1C2026] hover:bg-[#262B33] text-[#B6AA92] hover:text-[#E8DEC8] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-white/10 bg-[#14171C]/60 px-4 gap-2">
          {[
            { id: 'party', label: `동료 (${state.party.length}/4)`, icon: Users },
            {
              id: 'relics',
              label: `신물·유물 (${state.inventory.relics.length})`,
              icon: Shield,
            },
            {
              id: 'hyangga',
              label: `향가 (${state.hyanggaList.length}/4)`,
              icon: Music,
            },
          ].map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`flex items-center gap-1.5 px-4 py-3 text-xs sm:text-sm font-medium border-b-2 transition cursor-pointer ${
                  active
                    ? 'border-[#C8A45D] text-[#C8A45D]'
                    : 'border-transparent text-[#B6AA92] hover:text-[#E8DEC8]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* Content */}
        <div className="p-5 overflow-y-auto space-y-4">
          {tab === 'party' && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {state.party.map((member, partyIdx) => {
                  const charDef = CHARACTERS[member.id];
                  const eff = getEffectiveStats(
                    member,
                    state.inventory.relics,
                    state.jeongsa
                  );
                  return (
                    <div
                      key={member.id}
                      className="rounded-xl border border-[#C8A45D]/30 bg-[#121417]/90 p-4 space-y-3"
                    >
                      <div className="flex items-start gap-3">
                        <OrientalImage
                          src={charDef.portrait}
                          alt={charDef.name}
                          hanja={charDef.hanja}
                          variant="character"
                          className="w-16 h-20 rounded-lg border border-[#C8A45D]/40 shrink-0"
                          imgClassName="object-cover object-top"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="font-serif-kr font-bold text-base text-[#E8DEC8]">
                              {charDef.name}{' '}
                              <span className="text-xs text-[#C8A45D] font-normal">
                                {charDef.hanja}
                              </span>
                            </h3>
                            <span className="text-[11px] text-[#3BA99C]">
                              {charDef.role}
                            </span>
                          </div>
                          <p className="text-xs text-[#B6AA92] mt-1">{charDef.lore}</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-4 gap-1.5 text-center text-xs bg-[#171A1F] rounded-lg p-2 border border-white/5">
                        <div>
                          <div className="text-[10px] text-[#B6AA92]">HP</div>
                          <div className="font-bold text-[#3BA99C]">
                            {member.hp}/{eff.maxHp}
                          </div>
                        </div>
                        <div>
                          <div className="text-[10px] text-[#B6AA92]">공격력</div>
                          <div className="font-bold text-[#E8DEC8]">{eff.atk}</div>
                        </div>
                        <div>
                          <div className="text-[10px] text-[#B6AA92]">방어력</div>
                          <div className="font-bold text-[#E8DEC8]">{eff.def}</div>
                        </div>
                        <div>
                          <div className="text-[10px] text-[#B6AA92]">속도</div>
                          <div className="font-bold text-[#C8A45D]">{eff.spd}</div>
                        </div>
                      </div>

                      <div className="space-y-1.5 text-xs">
                        <div className="px-2.5 py-1.5 rounded bg-[#1C2026] border border-[#C8A45D]/20">
                          <strong className="text-[#C8A45D]">
                            패시브 · {charDef.passive.name}:
                          </strong>{' '}
                          <span className="text-[#B6AA92]">
                            {charDef.passive.description}
                          </span>
                        </div>
                        {charDef.skills.map((sk) => (
                          <div
                            key={sk.id}
                            className="px-2.5 py-1.5 rounded bg-[#171A1F] border border-white/5"
                          >
                            <strong className="text-[#3BA99C]">{sk.name}:</strong>{' '}
                            <span className="text-[#B6AA92]">{sk.description}</span>
                          </div>
                        ))}
                      </div>

                      {state.reserve.length > 0 && !charDef.isProtagonist && (
                        <div className="pt-1 flex flex-wrap gap-1.5">
                          {state.reserve.map((resM, resIdx) => (
                            <button
                              key={resM.id}
                              type="button"
                              onClick={() => onSwapMember(partyIdx, resIdx)}
                              className="inline-flex items-center gap-1 text-[11px] px-2.5 py-1 rounded bg-[#1C2026] hover:bg-[#2A303A] border border-[#C8A45D]/40 text-[#C8A45D] cursor-pointer"
                            >
                              <ArrowLeftRight className="w-3 h-3" />
                              {CHARACTERS[resM.id].name}와(과) 교대
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {state.reserve.length > 0 && (
                <div className="p-3 rounded-xl border border-white/10 bg-[#121417]/70 text-xs text-[#B6AA92]">
                  대기 중인 동료:{' '}
                  {state.reserve.map((r) => CHARACTERS[r.id]?.name).join(', ')}
                </div>
              )}
            </>
          )}

          {tab === 'relics' && (
            <div className="space-y-5">
              <div>
                <h3 className="font-serif-kr font-bold text-sm text-[#C8A45D] mb-2.5">
                  보유 신물 · 유물 (자동 패시브 적용)
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {state.inventory.relics.map((relicId) => {
                    const item = ITEMS[relicId];
                    if (!item) return null;
                    return (
                      <div
                        key={relicId}
                        className="p-3.5 rounded-xl border border-[#C8A45D]/35 bg-[#121417]/90 flex items-start gap-3"
                      >
                        <OrientalImage
                          src={item.icon}
                          alt={item.name}
                          hanja={item.hanja}
                          variant="item"
                          className="w-14 h-14 rounded-lg border border-[#C8A45D]/45 shrink-0"
                        />
                        <div>
                          <div className="font-serif-kr font-bold text-sm text-[#E8DEC8]">
                            {item.name}{' '}
                            <span className="text-xs text-[#C8A45D] font-normal">
                              {item.hanja}
                            </span>
                          </div>
                          <p className="text-xs text-[#B6AA92] mt-1">
                            {item.description}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <h3 className="font-serif-kr font-bold text-sm text-[#3BA99C] mb-2.5">
                  소비 아이템 (전투 중 사용)
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {Object.entries(state.inventory.consumables)
                    .filter(([, qty]) => qty > 0)
                    .map(([itemId, qty]) => {
                      const item = ITEMS[itemId];
                      if (!item) return null;
                      return (
                        <div
                          key={itemId}
                          className="p-3 rounded-xl border border-white/10 bg-[#121417]/80 flex items-center gap-2.5"
                        >
                          <OrientalImage
                            src={item.icon}
                            alt={item.name}
                            hanja={item.hanja}
                            variant="item"
                            className="w-10 h-10 rounded border border-white/15 shrink-0"
                          />
                          <div>
                            <div className="text-xs font-bold text-[#E8DEC8]">
                              {item.name} ×{qty}
                            </div>
                            <div className="text-[11px] text-[#B6AA92] line-clamp-2">
                              {item.description}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
            </div>
          )}

          {tab === 'hyangga' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {HYANGGA_LIST.map((h) => {
                const learned = state.hyanggaList.includes(h.id);
                return (
                  <div
                    key={h.id}
                    className={`p-4 rounded-xl border transition ${
                      learned
                        ? 'border-[#3BA99C]/60 bg-[#132120]'
                        : 'border-white/10 bg-[#121417]/60 opacity-55'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <OrientalImage
                        src={h.icon}
                        alt={h.name}
                        hanja={h.hanja}
                        variant="hyangga"
                        className="w-14 h-14 rounded-lg border border-[#3BA99C]/50 shrink-0"
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-serif-kr font-bold text-base text-[#E8DEC8]">
                            {h.name}
                          </h4>
                          <span className="text-xs text-[#3BA99C]">{h.hanja}</span>
                          {!learned && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/10 text-[#B6AA92]">
                              미습득
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-[#C8A45D] mt-0.5">{h.era}</div>
                      </div>
                    </div>
                    <p className="mt-3 text-xs font-serif-kr italic text-[#E8DEC8]/90 border-l-2 border-[#C8A45D]/50 pl-2.5">
                      "{h.verse}"
                    </p>
                    <p className="mt-2 text-xs text-[#B6AA92]">{h.description}</p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
