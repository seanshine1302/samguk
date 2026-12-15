/**
 * 신물/유물 및 소비 아이템 데이터 (src/data/items.js)
 * - 유물(relic)은 보유만으로 아군 전체 패시브 스탯 및 보스 기믹 대응 효과가 자동 적용됩니다.
 */
export const ITEMS = {
  // === 유물 (Relics) ===
  gi_brush: {
    id: 'gi_brush',
    name: '기이의 붓',
    hanja: '紀異之筆',
    type: 'relic',
    icon: '/assets/items/gi_brush.jpg',
    price: 0,
    stats: { spd: 2, atk: 2 },
    description: '일연 선사가 비서랑에게 전한 신필. 모든 아군의 속도와 공격력을 조금 높여 주며, 전투에서 적의 약점과 수수를 꿰뚫어 봅니다.',
  },

  tiger_armor: {
    id: 'tiger_armor',
    name: '백호피 갑옷',
    hanja: '虎皮甲',
    type: 'relic',
    icon: '/assets/items/tiger_armor.jpg',
    price: 95,
    stats: { def: 7, maxHp: 25 },
    description: '태백산 대호의 가죽으로 지은 갑옷. 아군 전체의 최대 체력(+25)과 방어력(+7)을 크게 높입니다.',
  },

  hwandu_sword: {
    id: 'hwandu_sword',
    name: '가야 환두대도',
    hanja: '環頭大刀',
    type: 'relic',
    icon: '/assets/items/hwandu_sword.jpg',
    price: 95,
    stats: { atk: 8 },
    description: '김수로왕이 하사한 쇠검. 아군 전체의 공격력(+8)을 높여 정사 물리 전투에서 위력을 발휘합니다.',
  },

  transform_charm: {
    id: 'transform_charm',
    name: '변신의 부적',
    hanja: '幻身符',
    type: 'relic',
    icon: '/assets/items/transform_charm.jpg',
    price: 110,
    stats: { spd: 5, atk: 4 },
    description: '매와 용의 기운이 깃든 영부. 아군 전체의 속도(+5)와 공격력(+4)을 높이고 상태이상 저항을 보강합니다.',
  },

  seo_silk: {
    id: 'seo_silk',
    name: '세오의 비단',
    hanja: '細烏之絹',
    type: 'relic',
    icon: '/assets/items/seo_silk.jpg',
    price: 120,
    stats: { maxHp: 20, def: 4 },
    specialEffect: 'antiBulgaeHalve',
    description: '세오녀가 짠 해와 달의 비단. 아군 방어(+4)·체력(+20)을 높이며, 불개의 [일식 화염] 피해를 반감하고 화상을 막아 줍니다.',
  },

  sun_moon_orb: {
    id: 'sun_moon_orb',
    name: '일월옥',
    hanja: '日月玉',
    type: 'relic',
    icon: '/assets/items/sun_moon_orb.jpg',
    price: 130,
    stats: { atk: 6 },
    specialEffect: 'hyanggaBoost',
    description: '해와 달의 정기가 서린 구슬. 아군 공격력(+6), 향가 영창 위력 +20%, 전투 개시 시 향가 게이지 +25로 시작합니다.',
  },

  bronze_mirror: {
    id: 'bronze_mirror',
    name: '다뉴세문경',
    hanja: '多紐細文鏡',
    type: 'relic',
    icon: '/assets/items/bronze_mirror.jpg',
    price: 85,
    stats: { def: 5 },
    specialEffect: 'antiBulgaeReflect',
    description: '천 개의 빗살 무늬가 빛나는 청동 거울. 방어력(+5)을 높이고, 불개의 [일식 화염] 피해를 반감하며 화염의 일부를 불개에게 되돌립니다.',
  },

  // 확장 막용 유물
  manpasikjeok: {
    id: 'manpasikjeok',
    name: '만파식적',
    hanja: '萬波息笛',
    type: 'relic',
    icon: '/assets/items/manpasikjeok.jpg',
    price: 200,
    stats: { maxHp: 30, spd: 4, def: 4 },
    description: '불면 나라의 모든 근심이 잦아든다는 신라의 보물 피리.',
  },

  cheoyong_mask: {
    id: 'cheoyong_mask',
    name: '처용의 탈',
    hanja: '處容面',
    type: 'relic',
    icon: '/assets/items/cheoyong_mask.jpg',
    price: 140,
    stats: { def: 6, spd: 2 },
    description: '문설주에 걸어 두기만 해도 역신이 물러간다는 벽사의 가면.',
  },

  bipa_lute: {
    id: 'bipa_lute',
    name: '향가 비파',
    hanja: '鄕歌琵琶',
    type: 'relic',
    icon: '/assets/items/bipa_lute.jpg',
    price: 115,
    stats: { spd: 4, atk: 3 },
    description: '향가의 가락을 실어 나르는 명기. 아군 전체의 속도(+4)와 공격력(+3)을 높입니다.',
  },

  golden_beads: {
    id: 'golden_beads',
    name: '원효의 황금 염주',
    hanja: '黃金念珠',
    type: 'relic',
    icon: '/assets/items/golden_beads.jpg',
    price: 90,
    stats: { maxHp: 20, def: 4 },
    description: '일심의 법력이 서린 염주. 아군 전체의 최대 체력(+20)과 방어력(+4)을 높여 줍니다.',
  },

  // === 소비 아이템 (Consumables) ===
  herb_decoction: {
    id: 'herb_decoction',
    name: '산삼 약초 탕약',
    hanja: '靈藥湯',
    type: 'consumable',
    icon: '/assets/items/herb_decoction.jpg',
    price: 30,
    targetType: 'ally',
    effect: { heal: 65 },
    description: '전투 중 아군 1명의 체력을 즉시 65 회복합니다.',
  },

  mugwort_garlic: {
    id: 'mugwort_garlic',
    name: '쑥과 마늘 다발',
    hanja: '艾蒜束',
    type: 'consumable',
    icon: '/assets/items/mugwort_garlic.jpg',
    price: 35,
    targetType: 'ally',
    effect: { heal: 40, cleanse: true },
    description: '단군 신화의 영초. 아군 1명의 체력을 40 회복하고 상태이상을 정화합니다.',
  },

  ward_talisman: {
    id: 'ward_talisman',
    name: '벽사 부적',
    hanja: '辟邪符',
    type: 'consumable',
    icon: '/assets/items/ward_talisman.jpg',
    price: 45,
    targetType: 'all_allies',
    effect: { cleanse: true, shield: 25 },
    description: '전투 중 아군 전체의 상태이상을 모두 해제하고 방어막 25를 부여합니다.',
  },

  spirit_incense: {
    id: 'spirit_incense',
    name: '영혼의 향',
    hanja: '招魂香',
    type: 'consumable',
    icon: '/assets/items/spirit_incense.jpg',
    price: 40,
    targetType: 'self',
    effect: { hyanggaGauge: 45 },
    description: '전투 중 파티 공용 향가 게이지를 즉시 45 채웁니다.',
  },

  dosolga_scroll: {
    id: 'dosolga_scroll',
    name: '월명사 도솔가 고사본',
    hanja: '兜率歌古本',
    type: 'learn_hyangga',
    hyanggaId: 'dosolga',
    icon: '/assets/hyangga/dosolga.jpg',
    price: 85,
    description: '구매 즉시 향가 [도솔가(兜率歌)]를 습득하여 전투에서 영창할 수 있습니다.',
  },
};
