/**
 * 동료 및 플레이어 캐릭터 데이터 (src/data/characters.js)
 * - 추후 신규 동료 추가 시 이 객체에 항목만 추가하면 UI와 전투 엔진에 자동 반영됩니다.
 */
export const CHARACTERS = {
  biseorang: {
    id: 'biseorang',
    name: '비서랑',
    hanja: '秘書郎',
    title: '기이의 사관',
    role: '전술 지원 / 주술 딜러',
    portrait: '/assets/characters/biseorang.png',
    isProtagonist: true,
    baseStats: {
      maxHp: 105,
      atk: 18,
      def: 11,
      spd: 16,
    },
    passive: {
      name: '사관의 통찰',
      description: '전투 중 향가 영창 게이지 획득량이 20% 증가합니다.',
      gaugeBonusPct: 0.2,
    },
    skills: [
      {
        id: 'gi_brush',
        name: '기이의 붓',
        hanja: '紀異之筆',
        type: 'tactical_advance',
        targetType: 'ally',
        cooldown: 2,
        description:
          '모든 적의 약점 속성과 다음 턴 예고 패턴을 간파해 드러내고, 선택한 아군 1명의 행동 순서를 즉시 다음 턴으로 앞당깁니다.',
      },
      {
        id: 'ink_slash',
        name: '묵필 파동',
        hanja: '墨筆波動',
        type: 'mystic_attack',
        targetType: 'enemy',
        multiplier: 1.35,
        cooldown: 2,
        applyStatus: { id: 'atkDown', duration: 2, value: 0.2 },
        description:
          '기이(紀異) 수치에 비례한 먹물 검기를 날려 피해를 주고 적의 공격력을 2턴간 20% 약화시킵니다.',
      },
    ],
    lore: '일연 선사에게 기이의 붓을 건네받아 정사의 바깥에 남겨진 삼한의 비사(秘史)를 기록하는 젊은 사관.',
  },

  cheoyong: {
    id: 'cheoyong',
    name: '처용',
    hanja: '處容',
    title: '동해의 벽사 무인',
    role: '수호 전사 / 디버퍼',
    portrait: '/assets/characters/cheoyong.png',
    baseStats: {
      maxHp: 125,
      atk: 20,
      def: 14,
      spd: 13,
    },
    passive: {
      name: '벽사의 춤',
      description: '상태이상(화상·공포·혼란)에 대한 저항 확률이 35% 증가합니다.',
      statusResist: 0.35,
    },
    skills: [
      {
        id: 'cheoyong_dance',
        name: '벽사진경 무(舞)',
        hanja: '辟邪進慶舞',
        type: 'aoe_shield',
        targetType: 'all_enemies',
        multiplier: 0.9,
        shieldAmount: 22,
        cooldown: 3,
        description:
          '신비로운 가락에 맞춰 칼춤을 추어 적 전체에 피해를 주고 아군 전체에 방어막(22)을 두릅니다.',
      },
      {
        id: 'exorcise_blade',
        name: '축귀참',
        hanja: '逐鬼斬',
        type: 'physical_attack',
        targetType: 'enemy',
        multiplier: 1.45,
        bonusVsStatus: 0.35,
        cooldown: 2,
        description:
          '요사한 기운을 베는 일격. 상태이상에 걸린 적에게는 35% 추가 피해를 입힙니다.',
      },
    ],
    lore: '동해 용왕의 아들로 일컬어지며, 가면을 쓰고 역신을 물리친 신라의 수호자.',
  },

  honyeo: {
    id: 'honyeo',
    name: '호녀',
    hanja: '虎女',
    title: '태백산 동굴의 화신',
    role: '고속 암살자 / 물리 딜러',
    portrait: '/assets/characters/honyeo.png',
    baseStats: {
      maxHp: 115,
      atk: 24,
      def: 10,
      spd: 18,
    },
    passive: {
      name: '산군의 기백',
      description: '자신의 HP가 50% 이하일 때 공격력이 25% 상승합니다.',
      lowHpAtkBonus: 0.25,
    },
    skills: [
      {
        id: 'white_tiger_claw',
        name: '백호 열조',
        hanja: '白虎裂爪',
        type: 'physical_attack',
        targetType: 'enemy',
        multiplier: 1.75,
        cooldown: 2,
        description:
          '태백의 서릿발 같은 발톱으로 적 1체를 깊게 베어 높은 물리 피해를 입힙니다.',
      },
      {
        id: 'mountain_roar',
        name: '산군의 포효',
        hanja: '山君咆哮',
        type: 'aoe_debuff',
        targetType: 'all_enemies',
        multiplier: 0.8,
        applyStatus: { id: 'fear', duration: 1, chance: 0.6 },
        cooldown: 3,
        description:
          '산천을 울리는 포효로 적 전체에 피해를 주고, 높은 확률로 공포(1턴 행동 불가)를 부여합니다.',
      },
    ],
    lore: '동굴 속 백일의 기도를 끝내지 못한 채 숲으로 돌아갔으나, 인간과의 맹약을 잊지 않고 칼을 맞댄 호랑이의 화신.',
  },

  wonhyo: {
    id: 'wonhyo',
    name: '원효',
    hanja: '元曉',
    title: '무애가의 파계승',
    role: '치유사 / 상태이상 제어',
    portrait: '/assets/characters/wonhyo.png',
    baseStats: {
      maxHp: 105,
      atk: 15,
      def: 12,
      spd: 14,
    },
    passive: {
      name: '화쟁의 지혜',
      description: '회복 및 아군 지원 스킬의 효율이 20% 증가합니다.',
      healBonusPct: 0.2,
    },
    skills: [
      {
        id: 'muae_chant',
        name: '무애가 염불',
        hanja: '無碍歌',
        type: 'party_heal',
        targetType: 'all_allies',
        healAmount: 36,
        cleanse: true,
        cooldown: 2,
        description:
          '박을 두드리며 무애가를 읊어 아군 전체의 HP를 회복하고 모든 해로운 상태이상을 정화합니다.',
      },
      {
        id: 'ilshim_wave',
        name: '일심 파동',
        hanja: '一心波動',
        type: 'mystic_attack',
        targetType: 'enemy',
        multiplier: 1.2,
        applyStatus: { id: 'confusion', duration: 2, chance: 0.75 },
        cooldown: 2,
        description:
          '모든 분별을 허무는 법력으로 피해를 주고, 높은 확률로 적을 혼란(아군 공격)에 빠뜨립니다.',
      },
    ],
    lore: '해골 물을 마시고 일체유심조를 깨달은 뒤, 저잣거리에서 민초와 함께 춤추는 자유로운 대사.',
  },

  geotaji: {
    id: 'geotaji',
    name: '거타지',
    hanja: '居陀知',
    title: '서해를 뚫는 신궁',
    role: '원거리 치명타 딜러',
    portrait: '/assets/characters/geotaji.png',
    baseStats: {
      maxHp: 98,
      atk: 25,
      def: 9,
      spd: 19,
    },
    passive: {
      name: '신궁의 눈',
      description: '치명타 확률이 25% 증가합니다.',
      critBonus: 0.25,
    },
    skills: [
      {
        id: 'dragon_arrow',
        name: '파마의 화살',
        hanja: '破魔矢',
        type: 'physical_attack',
        targetType: 'enemy',
        multiplier: 1.6,
        ignoreDef: 0.4,
        cooldown: 2,
        description:
          '적의 방어력을 40% 관통하는 예리한 화살을 쏘아 요괴의 급소를 꿰뚫습니다.',
      },
      {
        id: 'starfall_volley',
        name: '유성 화살비',
        hanja: '流星矢',
        type: 'aoe_attack',
        targetType: 'all_enemies',
        multiplier: 1.0,
        applyStatus: { id: 'burn', duration: 2, value: 12, chance: 0.65 },
        cooldown: 3,
        description:
          '하늘에서 불화살을 퍼부어 적 전체에 피해를 주고 화상(매 턴 지속 피해)을 입힙니다.',
      },
    ],
    lore: '서해 용왕의 청을 받아 노승으로 변한 요괴를 화살 한 발로 쏘아 맞힌 신라 제일의 궁수.',
  },

  gildal: {
    id: 'gildal',
    name: '길달',
    hanja: '吉達',
    title: '도깨비불의 화신',
    role: '화염 반격 탱커',
    portrait: '/assets/characters/gildal.png',
    baseStats: {
      maxHp: 135,
      atk: 22,
      def: 15,
      spd: 11,
    },
    passive: {
      name: '도깨비불의 보은',
      description: '피격 시 공격자에게 도깨비 화상을 되돌립니다.',
      thornsBurn: true,
    },
    skills: [
      {
        id: 'goblin_club',
        name: '도깨비 철퇴',
        hanja: '鬼神棒',
        type: 'physical_attack',
        targetType: 'enemy',
        multiplier: 1.55,
        applyStatus: { id: 'fear', duration: 1, chance: 0.45 },
        cooldown: 2,
        description:
          '푸른 도깨비불이 감돈 철퇴로 내려쳐 강한 피해를 주고 확률적으로 공포를 유발합니다.',
      },
      {
        id: 'blue_flame_ward',
        name: '청화 결계',
        hanja: '靑火結界',
        type: 'aoe_shield',
        targetType: 'all_enemies',
        multiplier: 0.75,
        shieldAmount: 26,
        applyStatus: { id: 'burn', duration: 2, value: 10, chance: 0.7 },
        cooldown: 3,
        description:
          '아군 전체에 단단한 방어막(26)을 세우고 적들에게 푸른 불씨를 흩뿌립니다.',
      },
    ],
    lore: '비형랑의 부름을 받아 하루아침에 다리를 놓고 길달문을 세웠다는 충직한 도깨비 장수.',
  },
};

export const CHARACTER_LIST = Object.values(CHARACTERS);
