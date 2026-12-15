import { Sparkles, Swords, ArrowRight, Lock, CheckCircle } from 'lucide-react';
import OrientalImage from './OrientalImage.jsx';

function getTagStyle(tag) {
  if (tag.includes('정사')) {
    return 'bg-[#C8A45D]/20 text-[#C8A45D] border-[#C8A45D]/50';
  }
  if (tag.includes('기이')) {
    return 'bg-[#3BA99C]/20 text-[#3BA99C] border-[#3BA99C]/50';
  }
  if (tag.includes('전투')) {
    return 'bg-[#9E2A2B]/30 text-[#F2B5B5] border-[#9E2A2B]/70';
  }
  if (tag.includes('히든')) {
    return 'bg-amber-400/20 text-amber-300 border-amber-400/60';
  }
  return 'bg-white/10 text-[#E8DEC8] border-white/25';
}

export default function EventModal({
  event,
  flags,
  result,
  onSelectChoice,
  onContinue,
  onCancel,
  allowCancel = false,
}) {
  if (!event) return null;

  return (
    <div className="max-w-4xl mx-auto px-3 sm:px-6 py-6">
      <div className="rounded-2xl border border-[#C8A45D]/40 bg-[#171A1F] overflow-hidden shadow-2xl hanji-surface">
        {/* Scene Illustration Header */}
        <div className="relative h-52 sm:h-64 w-full overflow-hidden">
          <OrientalImage
            src={event.background}
            alt={event.location || event.title}
            hanja={event.hanja || '紀異'}
            variant="background"
            className="w-full h-full"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#171A1F] via-[#121417]/40 to-transparent" />

          {/* Portrait + Title overlay */}
          <div className="absolute bottom-3 left-4 right-4 flex items-end gap-4">
            {event.speakerPortrait && (
              <OrientalImage
                src={event.speakerPortrait}
                alt={event.speaker}
                hanja={event.hanja}
                variant="character"
                className="w-20 h-24 sm:w-24 sm:h-28 rounded-xl border-2 border-[#C8A45D]/60 bg-[#121417]/90 shadow-xl shrink-0"
                imgClassName="object-cover object-top"
              />
            )}
            <div className="pb-1">
              <div className="text-xs text-[#C8A45D] font-medium tracking-wide">
                {event.location} · {event.hanja}
              </div>
              <h2 className="font-serif-kr text-xl sm:text-2xl font-bold text-[#E8DEC8] drop-shadow">
                {event.title}
              </h2>
              {event.speaker && (
                <span className="inline-block mt-1 text-xs px-2 py-0.5 rounded bg-[#121417]/80 border border-[#C8A45D]/35 text-[#E8DEC8]">
                  화자: {event.speaker}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-7 space-y-6">
          {!result ? (
            <>
              <div className="p-4 sm:p-5 rounded-xl bg-[#121417]/80 border border-[#C8A45D]/20 font-serif-kr text-sm sm:text-base leading-relaxed text-[#E8DEC8] whitespace-pre-line">
                {event.text}
              </div>

              {/* Choices */}
              <div className="space-y-3">
                <div className="text-xs text-[#B6AA92] font-medium flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#C8A45D]" />
                  사관의 선택을 내리십시오
                </div>

                {event.choices.map((choice) => {
                  const isHidden = Boolean(choice.requiredFlag);
                  const unlocked = !isHidden || flags.includes(choice.requiredFlag);

                  if (!unlocked) {
                    return (
                      <div
                        key={choice.id}
                        className="p-3.5 rounded-xl border border-white/10 bg-[#121417]/50 opacity-55 flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-2.5 text-xs text-[#B6AA92]">
                          <Lock className="w-4 h-4 shrink-0 text-[#C8A45D]/60" />
                          <span>
                            [히든 선택지] 특정 야사의 인연(플래그: {choice.requiredFlag})이 필요합니다.
                          </span>
                        </div>
                      </div>
                    );
                  }

                  const hasBattle = Boolean(choice.triggerBattle);
                  return (
                    <button
                      key={choice.id}
                      type="button"
                      onClick={() => onSelectChoice(event, choice)}
                      className={`w-full text-left p-4 rounded-xl border transition-all cursor-pointer group ${
                        isHidden
                          ? 'border-[#3BA99C]/70 bg-gradient-to-r from-[#132624] to-[#171A1F] hover:border-[#3BA99C]'
                          : hasBattle
                          ? 'border-[#9E2A2B]/60 bg-[#1E1416] hover:border-[#9E2A2B] hover:bg-[#271719]'
                          : 'border-[#C8A45D]/35 bg-[#121417]/90 hover:border-[#C8A45D] hover:bg-[#1C2026]'
                      }`}
                    >
                      <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                        {(choice.tags || []).map((tag) => (
                          <span
                            key={tag}
                            className={`text-[11px] font-medium px-2 py-0.5 rounded border ${getTagStyle(
                              tag
                            )}`}
                          >
                            {tag}
                          </span>
                        ))}
                        {isHidden && (
                          <span className="text-[11px] text-[#3BA99C] font-medium">
                            ✦ 기이한 인연 해금
                          </span>
                        )}
                      </div>

                      <div className="flex items-center justify-between gap-3">
                        <span className="font-serif-kr text-sm sm:text-base text-[#E8DEC8] group-hover:text-[#C8A45D] transition">
                          {choice.label}
                        </span>
                        {hasBattle ? (
                          <Swords className="w-4 h-4 text-[#E06D6E] shrink-0" />
                        ) : (
                          <ArrowRight className="w-4 h-4 text-[#C8A45D] group-hover:translate-x-1 transition shrink-0" />
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>

              {allowCancel && (
                <div className="pt-2 flex justify-end">
                  <button
                    type="button"
                    onClick={onCancel}
                    className="text-xs text-[#B6AA92] hover:text-[#E8DEC8] px-3 py-1.5 rounded border border-white/10 cursor-pointer"
                  >
                    지도로 돌아가기
                  </button>
                </div>
              )}
            </>
          ) : (
            /* Outcome Summary Screen */
            <div className="space-y-5">
              <div className="p-5 rounded-xl bg-[#121417]/90 border border-[#C8A45D]/40 space-y-3">
                <div className="flex items-center gap-2 text-[#3BA99C] text-xs font-bold uppercase tracking-wider">
                  <CheckCircle className="w-4 h-4" />
                  편찬 기록 완료
                </div>
                <p className="font-serif-kr text-sm sm:text-base leading-relaxed text-[#E8DEC8]">
                  {result.outcomeText}
                </p>

                {result.highlights && result.highlights.length > 0 && (
                  <div className="pt-2 flex flex-wrap gap-2">
                    {result.highlights.map((h, idx) => (
                      <span
                        key={idx}
                        className="text-xs px-2.5 py-1 rounded-md bg-[#C8A45D]/15 border border-[#C8A45D]/40 text-[#C8A45D] font-medium"
                      >
                        {h}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={onContinue}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#8E6F32] to-[#C8A45D] text-[#121417] font-serif-kr font-bold text-base hover:brightness-110 transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>{result.isPrologue ? '제1막 〈신화의 여명〉 시작하기' : '지도로 돌아가기'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
