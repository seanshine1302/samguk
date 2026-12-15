/**
 * 향가 스킬 데이터 (src/data/hyangga.js)
 * - 전투 중 파티 공용 향가 게이지가 100에 도달하면 영창할 수 있습니다.
 * - 위력은 전역 상태의 기이(gii) 수치에 비례해 증폭됩니다.
 */
export const HYANGGA = {
  seodongyo: {
    id: 'seodongyo',
    name: '서동요',
    hanja: '薯童謠',
    era: '백제 무왕 · 신라 진평왕 대',
    icon: '/assets/hyangga/seodongyo.jpg',
    effectType: 'debuff_damage',
    basePower: 42,
    verse: '선화공주님은 남몰래 정을 두고, 맛둥방 을 밤에 몰래 안고 가다.',
    description:
      '아이들의 노래가 민심을 움직여 천지간에 울려 퍼집니다. 적 전체에 주술 피해를 입히고 2턴간 혼란(아군 공격)과 공격력 감소를 부여합니다.',
  },

  hyeseongga: {
    id: 'hyeseongga',
    name: '혜성가',
    hanja: '彗星歌',
    era: '신라 진평왕 대 · 융천사',
    icon: '/assets/hyangga/hyeseongga.jpg',
    effectType: 'aoe_purge_damage',
    basePower: 72,
    verse: '동해 물가에 건달파의 논 놀던 성을 바라보며, 왜군을 물리치고 살별도 사라졌도다.',
    description:
      '융천사의 별빛 노래로 불길한 요기를 쓸어냅니다. 적 전체에 강력한 주술 피해를 주고 화상(2턴)을 입히며 아군을 정화합니다.',
  },

  haega: {
    id: 'haega',
    name: '해가(海歌)',
    hanja: '海歌詞',
    era: '신라 성덕왕 대 · 강릉',
    icon: '/assets/hyangga/haega.jpg',
    effectType: 'aoe_stun_wave',
    basePower: 58,
    verse: '거북아 거북아 수로를 내놓아라. 남의 부녀 훔친 죄 그 얼마나 크뇨.',
    description:
      '만인의 합창이 바다를 갈라 해룡을 굴복시킵니다. 적 전체에 큰 피해를 주고 공포(1턴 행동 불가)를 부여합니다.',
  },

  dosolga: {
    id: 'dosolga',
    name: '도솔가',
    hanja: '兜率歌',
    era: '신라 경덕왕 대 · 월명사',
    icon: '/assets/hyangga/dosolga.jpg',
    effectType: 'miracle_heal_damage',
    basePower: 54,
    healAmount: 55,
    verse: '오늘 이에 산화가를 불러 뿌리는 꽃아, 너는 곧은 마음의 명을 받들어 미륵좌주를 모셔라.',
    description:
      '두 개의 해를 하나로 돌려세운 꽃비의 노래. 아군 전체 체력을 크게 회복(55)하고 방어막을 두르며, 적 전체에 찬란한 빛 피해를 입힙니다.',
  },
};

export const HYANGGA_LIST = Object.values(HYANGGA);
