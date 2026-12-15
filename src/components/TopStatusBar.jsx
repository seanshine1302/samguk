import {
  BookOpen,
  Users,
  Save,
  Crown,
  HeartHandshake,
  Sparkles,
  Coins,
  Home,
  Scale,
} from 'lucide-react';
import { getActData } from '../data/actsRegistry.js';
import { getWorldviewBonuses } from '../engine/gameReducer.js';

export default function TopStatusBar({
  state,
  onOpenParty,
  onOpenChronicle,
  onSaveGame,
  onReturnTitle,
}) {
  const actData = getActData(state.act);
  const { physBonusPct, defBonusPct, mysticBonusPct } = getWorldviewBonuses(
    state.jeongsa,
    state.gii
  );
  const totalAxis = Math.max(1, state.jeongsa + state.gii);
  const jeongsaWidth = Math.round((state.jeongsa / totalAxis) * 100);

  return (
    <header className="sticky top-0 z-30 border-b border-[#C8A45D]/30 bg-[#121417]/95 backdrop-blur-md shadow-lg">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2.5">
        {/* Left: Act / Turn / Gold */}
        <div className="flex items-center justify-between lg:justify-start gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded border border-[#C8A45D]/50 bg-[#1C2026] flex items-center justify-center font-serif-kr font-bold text-[#C8A45D] text-sm shadow-inner">
              {state.act}막
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-serif-kr text-sm sm:text-base font-bold text-[#E8DEC8] tracking-tight">
                  〈{actData.title}〉
                </h1>
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#1C2026] border border-[#C8A45D]/30 text-[#C8A45D]">
                  {state.turn}/{state.maxTurnsPerAct}턴
                </span>
              </div>
              <p className="text-[11px] text-[#B6AA92] hidden sm:block">
                {actData.subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#1C2026] border border-[#C8A45D]/35 text-xs font-medium text-[#C8A45D]">
            <Coins className="w-3.5 h-3.5" />
            <span>{state.gold} 냥</span>
          </div>
        </div>

        {/* Center: Dual Worldview Axis (정사 vs 기이) */}
        <div className="flex-1 max-w-md mx-auto w-full">
          <div className="flex items-center justify-between text-[11px] mb-1">
            <span className="text-[#E8DEC8] font-medium flex items-center gap-1">
              <Scale className="w-3 h-3 text-[#C8A45D]" />
              정사(正史) <strong className="text-[#C8A45D]">{state.jeongsa}</strong>
              <span className="text-[#B6AA92] hidden sm:inline">
                (물공+{physBonusPct}% · 방어+{defBonusPct}%)
              </span>
            </span>
            <span className="text-[#E8DEC8] font-medium">
              <span className="text-[#B6AA92] hidden sm:inline">
                (주술·향가+{mysticBonusPct}%)
              </span>{' '}
              <strong className="text-[#3BA99C]">{state.gii}</strong> 기이(紀異)
            </span>
          </div>
          <div className="h-2.5 w-full rounded-full overflow-hidden bg-[#1C2026] border border-[#C8A45D]/30 flex">
            <div
              className="h-full bg-gradient-to-r from-[#8E6F32] to-[#C8A45D] transition-all duration-500"
              style={{ width: `${jeongsaWidth}%` }}
            />
            <div
              className="h-full bg-gradient-to-r from-[#2B8278] to-[#3BA99C] transition-all duration-500 flex-1"
            />
          </div>
        </div>

        {/* Right: 3 Factions & Actions */}
        <div className="flex flex-wrap items-center justify-between lg:justify-end gap-2">
          <div className="flex items-center gap-1.5 text-[11px]">
            <span
              title="왕권 (조정의 위엄)"
              className="flex items-center gap-1 px-2 py-1 rounded bg-[#1C2026] border border-[#C8A45D]/25 text-[#E8DEC8]"
            >
              <Crown className="w-3 h-3 text-[#C8A45D]" />
              왕권 <strong className="text-[#C8A45D]">{state.wangkwon}</strong>
            </span>
            <span
              title="민심 (65 이상 시 저잣거리 할인, 35 이하 시 할증)"
              className="flex items-center gap-1 px-2 py-1 rounded bg-[#1C2026] border border-[#3BA99C]/25 text-[#E8DEC8]"
            >
              <HeartHandshake className="w-3 h-3 text-[#3BA99C]" />
              민심 <strong className="text-[#3BA99C]">{state.minsim}</strong>
            </span>
            <span
              title="불심 (불교적 깨달음과 영험)"
              className="flex items-center gap-1 px-2 py-1 rounded bg-[#1C2026] border border-[#E8DEC8]/20 text-[#E8DEC8]"
            >
              <Sparkles className="w-3 h-3 text-[#E8DEC8]" />
              불심 <strong>{state.bulsim}</strong>
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onOpenParty}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded bg-[#1C2026] hover:bg-[#262B33] border border-[#C8A45D]/40 text-xs text-[#E8DEC8] transition cursor-pointer"
            >
              <Users className="w-3.5 h-3.5 text-[#C8A45D]" />
              <span>동료·유물</span>
            </button>
            <button
              type="button"
              onClick={onOpenChronicle}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded bg-[#1C2026] hover:bg-[#262B33] border border-[#3BA99C]/45 text-xs text-[#E8DEC8] transition cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5 text-[#3BA99C]" />
              <span>연대기</span>
            </button>
            <button
              type="button"
              onClick={onSaveGame}
              title="현재 진행 저장"
              className="flex items-center gap-1 px-2.5 py-1.5 rounded bg-[#1C2026] hover:bg-[#262B33] border border-[#C8A45D]/30 text-xs text-[#C8A45D] transition cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">저장</span>
            </button>
            <button
              type="button"
              onClick={onReturnTitle}
              title="타이틀 화면"
              className="p-1.5 rounded bg-[#1C2026] hover:bg-[#262B33] border border-white/10 text-[#B6AA92] hover:text-[#E8DEC8] transition cursor-pointer"
            >
              <Home className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
