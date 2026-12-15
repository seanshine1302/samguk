import { Store, BedDouble, Coins, UserPlus, Check, ArrowLeft } from 'lucide-react';
import OrientalImage from './OrientalImage.jsx';
import { ITEMS } from '../data/items.js';
import { getShopPriceMultiplier } from '../engine/gameReducer.js';

const SHOP_STOCK = [
  'herb_decoction',
  'mugwort_garlic',
  'ward_talisman',
  'spirit_incense',
  'bronze_mirror',
  'golden_beads',
  'dosolga_scroll',
];

export default function ShopRestModal({
  state,
  onBuyItem,
  onRest,
  onRecruitWonhyo,
  onBackToMap,
}) {
  const { multiplier, label } = getShopPriceMultiplier(state.minsim, state.flags);
  const wonhyoRecruited = state.flags.includes('wonhyo_recruited');

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-6 py-6">
      <div className="rounded-2xl border border-[#C8A45D]/40 bg-[#171A1F] overflow-hidden shadow-2xl hanji-surface">
        {/* Header */}
        <div className="relative h-44 sm:h-52 w-full">
          <OrientalImage
            src="/assets/backgrounds/bg_market.jpg"
            alt="서라벌 달밤 저잣거리"
            hanja="徐羅伐夜市"
            variant="background"
            className="w-full h-full"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#171A1F] via-[#121417]/40 to-transparent" />
          <div className="absolute bottom-4 left-5 right-5 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
            <div>
              <span className="text-xs text-[#C8A45D] font-medium">
                거점 휴식 · 상단 거래
              </span>
              <h2 className="font-serif-kr text-2xl font-bold text-[#E8DEC8]">
                서라벌 달밤 저잣거리
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-3 py-1.5 rounded-lg bg-[#121417]/90 border border-[#C8A45D]/40 text-xs text-[#C8A45D] flex items-center gap-1.5">
                <Coins className="w-3.5 h-3.5" />
                보유: <strong>{state.gold} 냥</strong>
              </span>
              <span className="px-3 py-1.5 rounded-lg bg-[#121417]/90 border border-[#3BA99C]/40 text-xs text-[#3BA99C]">
                시세: {label} ({Math.round(multiplier * 100)}%)
              </span>
            </div>
          </div>
        </div>

        <div className="p-5 sm:p-6 space-y-6">
          {/* Rest & Wonhyo Encounter Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Rest Inn */}
            <div className="p-4 rounded-xl border border-[#3BA99C]/35 bg-[#121417]/80 flex flex-col justify-between gap-3">
              <div>
                <h3 className="font-serif-kr font-bold text-base text-[#E8DEC8] flex items-center gap-2">
                  <BedDouble className="w-4 h-4 text-[#3BA99C]" />
                  달빛 주막 휴식
                </h3>
                <p className="text-xs text-[#B6AA92] mt-1">
                  따뜻한 약탕을 나누며 일행 전체의 체력을 100% 회복합니다. (1턴 경과)
                </p>
              </div>
              <button
                type="button"
                onClick={onRest}
                className="w-full py-2.5 rounded-lg bg-[#3BA99C]/20 hover:bg-[#3BA99C]/30 border border-[#3BA99C]/60 text-xs sm:text-sm font-medium text-[#E8DEC8] transition cursor-pointer"
              >
                일행 전원 체력 완전 회복
              </button>
            </div>

            {/* Wonhyo Encounter */}
            <div className="p-4 rounded-xl border border-[#C8A45D]/35 bg-[#121417]/80 flex items-center gap-3.5">
              <OrientalImage
                src="/assets/characters/wonhyo.png"
                alt="원효"
                hanja="元曉"
                variant="character"
                className="w-16 h-20 rounded-lg border border-[#C8A45D]/40 shrink-0"
                imgClassName="object-cover object-top"
              />
              <div className="flex-1 min-w-0 space-y-2">
                <div>
                  <h3 className="font-serif-kr font-bold text-sm text-[#E8DEC8]">
                    박을 두드리며 노래하는 파계승 · 원효
                  </h3>
                  <p className="text-xs text-[#B6AA92] mt-0.5">
                    "일체유심조(一切唯心造)라! 사관, 불개와 싸우러 가는 길에 이 중의 염불이 필요치 않겠소?"
                  </p>
                </div>
                {wonhyoRecruited ? (
                  <div className="inline-flex items-center gap-1 text-xs text-[#3BA99C]">
                    <Check className="w-3.5 h-3.5" />
                    이미 동행을 수락했습니다.
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={onRecruitWonhyo}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#C8A45D] text-[#121417] font-bold text-xs hover:brightness-110 transition cursor-pointer"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    원효를 동료로 맞이하기 (불심 +8)
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Shop Goods */}
          <div>
            <h3 className="font-serif-kr font-bold text-base text-[#E8DEC8] flex items-center gap-2 mb-3">
              <Store className="w-4 h-4 text-[#C8A45D]" />
              서라벌 신물·약재 상단
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {SHOP_STOCK.map((itemId) => {
                const item = ITEMS[itemId];
                const finalPrice = Math.max(5, Math.round(item.price * multiplier));
                const alreadyOwned =
                  (item.type === 'relic' && state.inventory.relics.includes(itemId)) ||
                  (item.type === 'learn_hyangga' &&
                    state.hyanggaList.includes(item.hyanggaId));
                const canAfford = state.gold >= finalPrice;

                return (
                  <div
                    key={itemId}
                    className="p-3.5 rounded-xl border border-white/10 bg-[#121417]/85 flex items-center gap-3"
                  >
                    <OrientalImage
                      src={item.icon}
                      alt={item.name}
                      hanja={item.hanja}
                      variant={item.type === 'learn_hyangga' ? 'hyangga' : 'item'}
                      className="w-14 h-14 rounded-lg border border-[#C8A45D]/40 shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-serif-kr font-bold text-sm text-[#E8DEC8] truncate">
                          {item.name}
                        </span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/5 text-[#C8A45D]">
                          {item.type === 'relic'
                            ? '유물'
                            : item.type === 'learn_hyangga'
                            ? '향가'
                            : `보유 ${state.inventory.consumables[itemId] || 0}`}
                        </span>
                      </div>
                      <p className="text-xs text-[#B6AA92] mt-0.5 line-clamp-2">
                        {item.description}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={alreadyOwned || !canAfford}
                      onClick={() => onBuyItem(itemId, finalPrice)}
                      className={`shrink-0 px-3 py-2 rounded-lg text-xs font-bold transition ${
                        alreadyOwned
                          ? 'bg-white/5 text-[#B6AA92] border border-white/10 cursor-default'
                          : canAfford
                          ? 'bg-[#C8A45D] text-[#121417] hover:brightness-110 cursor-pointer'
                          : 'bg-[#1C2026] text-[#B6AA92]/50 border border-white/10 cursor-not-allowed'
                      }`}
                    >
                      {alreadyOwned ? '습득됨' : `${finalPrice} 냥`}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="button"
              onClick={onBackToMap}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#1C2026] hover:bg-[#252A32] border border-[#C8A45D]/40 text-sm text-[#E8DEC8] transition cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4 text-[#C8A45D]" />
              월드맵으로 돌아가기
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
