import { useState } from 'react';
import { Scroll, Sparkles, Shield, Flame, User, Mountain } from 'lucide-react';

const VARIANT_ICONS = {
  background: Mountain,
  character: User,
  enemy: Flame,
  item: Shield,
  hyangga: Sparkles,
};

/**
 * 이미지 에셋 렌더러 + 고풍스러운 동양화풍 CSS 폴백(Fallback) 컴포넌트
 * - public/assets/ 이미지가 없거나 로드 실패 시 수묵 그라데이션·한자 문양·아이콘 플레이스홀더를 자동 표시합니다.
 */
export default function OrientalImage({
  src,
  alt = '',
  hanja = '遺事',
  variant = 'background',
  className = '',
  imgClassName = 'object-cover',
}) {
  const [failed, setFailed] = useState(false);
  const Icon = VARIANT_ICONS[variant] || Scroll;

  if (!src || failed) {
    const toneMap = {
      background:
        'from-[#1B2228] via-[#14181D] to-[#0E1014] border-[#C8A45D]/30',
      character:
        'from-[#1E252B] via-[#161B20] to-[#121417] border-[#3BA99C]/35',
      enemy:
        'from-[#281618] via-[#1A1315] to-[#121417] border-[#9E2A2B]/40',
      item:
        'from-[#231F16] via-[#181613] to-[#121417] border-[#C8A45D]/40',
      hyangga:
        'from-[#132423] via-[#151A1E] to-[#121417] border-[#3BA99C]/40',
    };

    return (
      <div
        className={`relative overflow-hidden bg-gradient-to-br ${
          toneMap[variant] || toneMap.background
        } border flex flex-col items-center justify-center select-none ${className}`}
        aria-label={alt}
      >
        {/* Subtle Oriental corner ornaments */}
        <div className="pointer-events-none absolute inset-2 border border-[#C8A45D]/15" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(200,164,93,0.12),transparent_65%)]" />

        {/* Hanja calligraphy watermark */}
        <span className="font-serif-kr pointer-events-none text-3xl sm:text-5xl font-black tracking-widest text-[#C8A45D]/15 leading-none">
          {hanja}
        </span>

        <div className="relative z-10 mt-1 flex flex-col items-center gap-1 px-2 text-center">
          <Icon className="w-5 h-5 text-[#C8A45D]/70" />
          {alt && (
            <span className="text-[11px] font-serif-kr text-[#E8DEC8]/75 line-clamp-1">
              {alt}
            </span>
          )}
        </div>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      onError={() => setFailed(true)}
      className={`${imgClassName} ${className}`}
      loading="lazy"
    />
  );
}
