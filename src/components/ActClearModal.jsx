import { BookOpen, Sparkles, ArrowRight, Compass } from 'lucide-react';
import { getActData } from '../data/actsRegistry.js';

export default function ActClearModal({
  state,
  onOpenChronicle,
  onAdvanceNextAct,
  onReturnToMap,
}) {
  const actData = getActData(state.act);
  const nextAct = Math.min(4, state.act + 1);
  const nextActData = getActData(nextAct);

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <div className="rounded-2xl border-2 border-[#C8A45D]/60 bg-[#171A1F] p-6 sm:p-8 text-center space-y-6 shadow-2xl hanji-surface">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#C8A45D]/15 border border-[#C8A45D]/50 text-xs font-bold text-[#C8A45D]">
          <Sparkles className="w-4 h-4" />
          제{state.act}막 〈{actData.title}〉 정산 완료
        </div>

        <h2 className="font-serif-kr text-2xl sm:text-3xl font-bold text-[#E8DEC8]">
          해와 달이 삼한의 하늘로 돌아왔습니다
        </h2>

        <p className="font-serif-kr text-sm sm:text-base text-[#B6AA92] leading-relaxed max-w-xl mx-auto">
          어둠을 삼킨 불개를 격파하고 신화의 여명을 지켜냈습니다. 지금까지 비서랑이
          기록한 {state.chronicleLog.length}편의 야사를 엮어 중간 편찬서 〈나만의 삼국유사〉를
          열람하거나, 다음 막의 시범 거점으로 나아갈 수 있습니다.
        </p>

        {/* Summary Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 text-xs">
          {[
            { label: '정사(正史)', value: state.jeongsa, color: 'text-[#C8A45D]' },
            { label: '기이(紀異)', value: state.gii, color: 'text-[#3BA99C]' },
            { label: '왕권', value: state.wangkwon, color: 'text-[#E8DEC8]' },
            { label: '민심', value: state.minsim, color: 'text-[#E8DEC8]' },
            { label: '불심', value: state.bulsim, color: 'text-[#E8DEC8]' },
          ].map((stat) => (
            <div
              key={stat.label}
              className="p-3 rounded-xl bg-[#121417] border border-white/10"
            >
              <div className="text-[#B6AA92]">{stat.label}</div>
              <div className={`text-lg font-bold mt-0.5 ${stat.color}`}>
                {stat.value}
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button
            type="button"
            onClick={onOpenChronicle}
            className="flex-1 py-3.5 px-5 rounded-xl bg-gradient-to-r from-[#8E6F32] to-[#C8A45D] text-[#121417] font-serif-kr font-bold text-sm sm:text-base hover:brightness-110 transition flex items-center justify-center gap-2 cursor-pointer"
          >
            <BookOpen className="w-4 h-4" />
            <span>나만의 삼국유사 편찬서 열람</span>
          </button>

          {state.act < 4 && (
            <button
              type="button"
              onClick={onAdvanceNextAct}
              className="flex-1 py-3.5 px-5 rounded-xl border border-[#3BA99C]/60 bg-[#132423] text-[#E8DEC8] font-serif-kr font-bold text-sm sm:text-base hover:bg-[#19302E] transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>
                제{nextAct}막 〈{nextActData.title}〉 체험
              </span>
              <ArrowRight className="w-4 h-4 text-[#3BA99C]" />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={onReturnToMap}
          className="inline-flex items-center gap-1.5 text-xs text-[#B6AA92] hover:text-[#E8DEC8] cursor-pointer"
        >
          <Compass className="w-3.5 h-3.5" />
          1막 지도로 돌아가 미탐색 거점 마저 둘러보기
        </button>
      </div>
    </div>
  );
}
