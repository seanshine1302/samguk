import {
  ScrollText,
  Store,
  Flame,
  CheckCircle2,
  Compass,
  Shield,
  Sparkles,
  ChevronRight,
} from 'lucide-react';
import OrientalImage from './OrientalImage.jsx';
import { getActData } from '../data/actsRegistry.js';
import { CHARACTERS } from '../data/characters.js';
import { getEffectiveStats } from '../engine/gameReducer.js';

function getNodeStyle(type, isCompleted) {
  if (isCompleted) {
    return {
      badge: 'border-[#C8A45D]/50 bg-[#1C2026]/90 text-[#B6AA92]',
      icon: CheckCircle2,
      label: '탐색 완료',
    };
  }
  if (type === 'boss') {
    return {
      badge: 'border-[#9E2A2B] bg-[#9E2A2B]/90 text-[#E8DEC8] animate-flame shadow-[0_0_20px_rgba(158,42,43,0.6)]',
      icon: Flame,
      label: '보스 관문',
    };
  }
  if (type === 'shop') {
    return {
      badge: 'border-[#C8A45D] bg-[#251E12]/90 text-[#C8A45D] shadow-[0_0_16px_rgba(200,164,93,0.35)]',
      icon: Store,
      label: '저잣거리 · 휴식',
    };
  }
  return {
    badge: 'border-[#3BA99C] bg-[#132423]/90 text-[#E8DEC8] shadow-[0_0_16px_rgba(59,169,156,0.35)]',
    icon: ScrollText,
    label: '야사 설화',
  };
}

export default function WorldMapPanel({
  state,
  onSelectNode,
  onOpenParty,
  onOpenChronicle,
}) {
  const actData = getActData(state.act);
  const completedCount = state.completedNodes.length;
  const totalCount = actData.nodes.length;

  return (
    <main className="max-w-7xl mx-auto px-3 sm:px-6 py-5 space-y-5">
      {/* Act Intro Banner + Interactive Illustrated Map */}
      <section className="rounded-xl border border-[#C8A45D]/35 bg-[#171A1F] overflow-hidden shadow-2xl">
        <div className="px-4 sm:px-6 py-3.5 border-b border-[#C8A45D]/20 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 bg-[#14171C]">
          <div>
            <div className="flex items-center gap-2">
              <Compass className="w-4 h-4 text-[#C8A45D]" />
              <h2 className="font-serif-kr text-lg sm:text-xl font-bold text-[#E8DEC8]">
                제{actData.act}막 · {actData.title}{' '}
                <span className="text-sm font-normal text-[#C8A45D]/80">
                  ({actData.hanja})
                </span>
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-[#B6AA92] mt-0.5">
              {actData.loreIntro}
            </p>
          </div>
          <div className="shrink-0 text-xs px-3 py-1.5 rounded-lg bg-[#1C2026] border border-[#C8A45D]/25 text-[#E8DEC8]">
            거점 진행도:{' '}
            <strong className="text-[#C8A45D]">
              {completedCount} / {totalCount}
            </strong>
          </div>
        </div>

        {/* Desktop Interactive Map Canvas */}
        <div className="relative h-72 sm:h-96 w-full overflow-hidden">
          <OrientalImage
            src={actData.mapBackground}
            alt={actData.title}
            hanja={actData.hanja}
            variant="background"
            className="w-full h-full opacity-80"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#121417]/90 via-[#121417]/15 to-[#121417]/40" />

          {/* Subtle connecting dashed ink lines (visual SVG) */}
          <svg
            className="hidden sm:block absolute inset-0 w-full h-full pointer-events-none opacity-45"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
          >
            {actData.nodes.slice(0, -1).map((node, i) => {
              const next = actData.nodes[i + 1];
              return (
                <line
                  key={`${node.id}-${next.id}`}
                  x1={node.x}
                  y1={node.y}
                  x2={next.x}
                  y2={next.y}
                  stroke="#C8A45D"
                  strokeWidth="0.35"
                  strokeDasharray="1.5 1.5"
                />
              );
            })}
          </svg>

          {/* Map Pins (hidden on extra-small screens where card grid is cleaner, visible sm+) */}
          <div className="hidden sm:block absolute inset-0">
            {actData.nodes.map((node) => {
              const isCompleted = state.completedNodes.includes(node.id);
              const style = getNodeStyle(node.type, isCompleted);
              const Icon = style.icon;
              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => onSelectNode(node.id)}
                  style={{ left: `${node.x}%`, top: `${node.y}%` }}
                  className="-translate-x-1/2 -translate-y-1/2 absolute group cursor-pointer focus:outline-none"
                >
                  <div
                    className={`flex items-center gap-2 px-3 py-2 rounded-xl border backdrop-blur-md transition-all duration-200 group-hover:scale-105 ${style.badge}`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <div className="text-left">
                      <div className="text-xs font-serif-kr font-bold whitespace-nowrap">
                        {node.title}
                      </div>
                      <div className="text-[10px] opacity-80 whitespace-nowrap">
                        {isCompleted ? '完 · 재방문 가능' : style.label}
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Mobile overlay prompt */}
          <div className="sm:hidden absolute bottom-3 left-3 right-3 text-center">
            <span className="inline-block px-3 py-1 rounded-full bg-[#121417]/80 border border-[#C8A45D]/40 text-xs text-[#C8A45D] font-serif-kr">
              아래 거점 목록에서 이동할 장소를 선택하세요
            </span>
          </div>
        </div>

        {/* Node Cards Grid (Always accessible on mobile & quick-select on PC) */}
        <div className="p-4 sm:p-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 bg-[#14171C]/90">
          {actData.nodes.map((node) => {
            const isCompleted = state.completedNodes.includes(node.id);
            const style = getNodeStyle(node.type, isCompleted);
            const Icon = style.icon;
            return (
              <button
                key={node.id}
                type="button"
                onClick={() => onSelectNode(node.id)}
                className={`text-left p-3.5 rounded-xl border transition-all flex items-start gap-3 cursor-pointer group ${
                  isCompleted
                    ? 'border-[#C8A45D]/25 bg-[#171A1F]/70 hover:border-[#C8A45D]/50'
                    : node.type === 'boss'
                    ? 'border-[#9E2A2B]/70 bg-gradient-to-br from-[#231416] to-[#171A1F] hover:border-[#9E2A2B]'
                    : node.type === 'shop'
                    ? 'border-[#C8A45D]/50 bg-[#1B1914] hover:border-[#C8A45D]'
                    : 'border-[#3BA99C]/40 bg-[#151D1F] hover:border-[#3BA99C]'
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-lg border flex items-center justify-center shrink-0 ${
                    isCompleted
                      ? 'border-[#C8A45D]/30 bg-[#1C2026] text-[#C8A45D]'
                      : node.type === 'boss'
                      ? 'border-[#9E2A2B] bg-[#9E2A2B]/20 text-[#E8DEC8]'
                      : node.type === 'shop'
                      ? 'border-[#C8A45D]/60 bg-[#C8A45D]/15 text-[#C8A45D]'
                      : 'border-[#3BA99C]/60 bg-[#3BA99C]/15 text-[#3BA99C]'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-medium text-[#C8A45D]">
                      {style.label} · {node.hanja}
                    </span>
                    {isCompleted && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#9E2A2B]/25 border border-[#9E2A2B]/50 text-[#E8DEC8] font-serif-kr">
                        完
                      </span>
                    )}
                  </div>
                  <h3 className="font-serif-kr font-bold text-sm text-[#E8DEC8] mt-0.5 group-hover:text-[#C8A45D] transition">
                    {node.title}
                  </h3>
                  <p className="text-xs text-[#B6AA92] mt-1 line-clamp-2">
                    {node.summary}
                  </p>
                </div>
                <ChevronRight className="w-4 h-4 text-[#B6AA92] group-hover:translate-x-0.5 transition shrink-0 mt-1" />
              </button>
            );
          })}
        </div>
      </section>

      {/* Bottom 2-Column Overview: Active Party + Recent Chronicle */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Party Strip */}
        <section className="lg:col-span-7 rounded-xl border border-[#C8A45D]/25 bg-[#171A1F] p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-serif-kr font-bold text-sm text-[#E8DEC8] flex items-center gap-2">
              <Shield className="w-4 h-4 text-[#C8A45D]" />
              동행 일행 ({state.party.length}/4)
            </h3>
            <button
              type="button"
              onClick={onOpenParty}
              className="text-xs text-[#C8A45D] hover:underline cursor-pointer"
            >
              상세 스탯 · 유물 관리 →
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {state.party.map((member) => {
              const charDef = CHARACTERS[member.id];
              const eff = getEffectiveStats(
                member,
                state.inventory.relics,
                state.jeongsa
              );
              const hpPct = Math.round((member.hp / eff.maxHp) * 100);
              return (
                <div
                  key={member.id}
                  className="rounded-lg border border-white/10 bg-[#121417] p-2.5 flex flex-col gap-2"
                >
                  <div className="flex items-center gap-2">
                    <OrientalImage
                      src={charDef.portrait}
                      alt={charDef.name}
                      hanja={charDef.hanja}
                      variant="character"
                      className="w-10 h-10 rounded border border-[#C8A45D]/40 shrink-0"
                      imgClassName="object-cover object-top"
                    />
                    <div className="min-w-0">
                      <div className="font-serif-kr font-bold text-xs text-[#E8DEC8] truncate">
                        {charDef.name}
                      </div>
                      <div className="text-[10px] text-[#B6AA92] truncate">
                        공 {eff.atk} · 속 {eff.spd}
                      </div>
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-[10px] text-[#B6AA92] mb-0.5">
                      <span>체력</span>
                      <span>
                        {member.hp}/{eff.maxHp}
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-[#1C2026] overflow-hidden">
                      <div
                        className="h-full bg-[#3BA99C] transition-all"
                        style={{ width: `${Math.min(100, hpPct)}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Recent Chronicle Feed */}
        <section className="lg:col-span-5 rounded-xl border border-[#3BA99C]/25 bg-[#171A1F] p-4 flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-serif-kr font-bold text-sm text-[#E8DEC8] flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#3BA99C]" />
              최근 편찬 초고 ({state.chronicleLog.length}편)
            </h3>
            <button
              type="button"
              onClick={onOpenChronicle}
              className="text-xs text-[#3BA99C] hover:underline cursor-pointer"
            >
              책자 미리보기 →
            </button>
          </div>
          {state.chronicleLog.length === 0 ? (
            <p className="text-xs text-[#B6AA92] italic my-auto">
              아직 편찬된 야사가 없습니다. 거점을 탐색하여 역사를 기록하세요.
            </p>
          ) : (
            <ul className="space-y-2 max-h-36 overflow-y-auto pr-1">
              {[...state.chronicleLog].reverse().slice(0, 4).map((log) => (
                <li
                  key={log.id}
                  className="text-xs border-l-2 border-[#C8A45D]/50 pl-2.5 py-0.5"
                >
                  <div className="font-serif-kr font-semibold text-[#C8A45D]">
                    {log.title}
                  </div>
                  <div className="text-[#B6AA92] line-clamp-2 mt-0.5">
                    {log.summary}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}
