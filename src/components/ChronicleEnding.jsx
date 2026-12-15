import { ArrowLeft, RotateCcw, Award, Sparkles } from 'lucide-react';
import { evaluateEnding } from '../engine/gameReducer.js';
import { CHARACTERS } from '../data/characters.js';
import { HYANGGA } from '../data/hyangga.js';

export default function ChronicleEnding({ state, onBack, onNewGame }) {
  const ending = evaluateEnding(state);

  return (
    <div className="min-h-screen bg-[#121417] py-6 px-3 sm:px-6">
      <div className="max-w-5xl mx-auto space-y-5">
        {/* Top Action Bar */}
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1C2026] hover:bg-[#262B33] border border-[#C8A45D]/40 text-xs sm:text-sm text-[#E8DEC8] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-[#C8A45D]" />
            돌아가기
          </button>

          <button
            type="button"
            onClick={onNewGame}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#9E2A2B]/80 hover:bg-[#9E2A2B] text-xs sm:text-sm text-[#E8DEC8] cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            새 연대기 집필하기
          </button>
        </div>

        {/* Ancient Parchment Book Container */}
        <article className="parchment-book rounded-2xl border-4 border-[#8A6A32]/70 shadow-[0_20px_60px_rgba(0,0,0,0.65)] overflow-hidden">
          <div className="p-6 sm:p-10 grid grid-cols-1 md:grid-cols-12 gap-8">
            {/* Right-hand / Spine Title Block (Vertical Writing on md+) */}
            <div className="md:col-span-3 md:order-2 flex md:flex-col items-center justify-between md:justify-start gap-4 border-b md:border-b-0 md:border-l border-[#8A6A32]/35 pb-5 md:pb-0 md:pl-6">
              <div className="vertical-rl-md font-serif-kr text-2xl sm:text-3xl font-black tracking-[0.2em] text-[#1E1A14]">
                삼국유사 · 기이편
              </div>

              <div className="flex flex-col items-center gap-2">
                {/* Crimson Traditional Stamp */}
                <div className="w-16 h-16 border-2 border-[#9E2A2B] text-[#9E2A2B] flex items-center justify-center font-serif-kr font-black text-sm leading-tight text-center rotate-[-3deg] bg-[#9E2A2B]/5">
                  遺事
                  <br />
                  編纂
                </div>
                <span className="text-[11px] font-serif-kr text-[#5C4B2C]">
                  사관 비서랑 撰
                </span>
              </div>
            </div>

            {/* Main Chronicle Content */}
            <div className="md:col-span-9 md:order-1 space-y-6">
              {/* Determined Ending Title Banner */}
              <header className="space-y-2 border-b-2 border-[#8A6A32]/40 pb-5">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#9E2A2B]/15 border border-[#9E2A2B]/40 text-xs font-bold text-[#9E2A2B]">
                  {ending.isTrueEnding ? (
                    <Sparkles className="w-3.5 h-3.5" />
                  ) : (
                    <Award className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {ending.isTrueEnding ? '진(眞) 엔딩 달성' : '편찬 판정 결과'} ·{' '}
                    {ending.hanja}
                  </span>
                </div>

                <h1 className="font-serif-kr text-2xl sm:text-4xl font-black text-[#1E1A14]">
                  〈{ending.title}〉
                </h1>
                <p className="font-serif-kr text-sm sm:text-base font-semibold text-[#5C4B2C]">
                  {ending.subtitle}
                </p>
                <p className="font-serif-kr text-sm leading-relaxed text-[#2C251B] pt-1">
                  {ending.epilogue}
                </p>
              </header>

              {/* Quantitative Evaluation Snapshot */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                <div className="p-2.5 rounded-lg bg-[#E0D2B4] border border-[#8A6A32]/30">
                  <div className="text-[#5C4B2C]">정사 / 기이</div>
                  <div className="font-bold text-sm text-[#1E1A14]">
                    {state.jeongsa} : {state.gii}
                  </div>
                </div>
                <div className="p-2.5 rounded-lg bg-[#E0D2B4] border border-[#8A6A32]/30">
                  <div className="text-[#5C4B2C]">왕권 · 민심 · 불심</div>
                  <div className="font-bold text-sm text-[#1E1A14]">
                    {state.wangkwon} / {state.minsim} / {state.bulsim}
                  </div>
                </div>
                <div className="p-2.5 rounded-lg bg-[#E0D2B4] border border-[#8A6A32]/30">
                  <div className="text-[#5C4B2C]">함께한 동료 ({state.party.length}/4)</div>
                  <div className="font-bold text-xs text-[#1E1A14] truncate">
                    {state.party.map((m) => CHARACTERS[m.id]?.name).join(', ')}
                  </div>
                </div>
                <div className="p-2.5 rounded-lg bg-[#E0D2B4] border border-[#8A6A32]/30">
                  <div className="text-[#5C4B2C]">전승 향가 ({state.hyanggaList.length}/4)</div>
                  <div className="font-bold text-xs text-[#1E1A14] truncate">
                    {state.hyanggaList.length > 0
                      ? state.hyanggaList.map((h) => HYANGGA[h]?.name).join(', ')
                      : '없음'}
                  </div>
                </div>
              </div>

              {/* Chronological Yasa Records */}
              <section className="space-y-3">
                <h2 className="font-serif-kr text-lg font-bold text-[#1E1A14] border-l-4 border-[#9E2A2B] pl-3">
                  사초 편찬 본문 ({state.chronicleLog.length}장)
                </h2>

                {state.chronicleLog.length === 0 ? (
                  <p className="font-serif-kr text-sm text-[#5C4B2C] italic">
                    아직 기록된 야사가 없습니다.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {state.chronicleLog.map((entry, idx) => (
                      <div
                        key={entry.id}
                        className="p-4 rounded-xl bg-[#E4D7BA]/70 border border-[#8A6A32]/30 space-y-1"
                      >
                        <div className="flex items-center justify-between text-xs text-[#7A5926] font-semibold">
                          <span>
                            제{idx + 1}절 · 제{entry.act}막 ({entry.turn}턴)
                          </span>
                          <span>선택: {entry.choiceLabel}</span>
                        </div>
                        <h3 className="font-serif-kr font-bold text-base text-[#1E1A14]">
                          {entry.title}
                        </h3>
                        <p className="font-serif-kr text-sm leading-relaxed text-[#2A2319]">
                          {entry.summary}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
          </div>
        </article>
      </div>
    </div>
  );
}
