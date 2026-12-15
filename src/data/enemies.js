/**
 * 적 및 보스 데이터 (src/data/enemies.js)
 * - 추후 2~4막 적군 추가 시 이 객체에 항목만 추가하면 battleEngine이 자동 처리합니다.
 */
export const ENEMIES = {
  wild_yokai: {
    id: 'wild_yokai',
    name: '산중 도깨비',
    hanja: '山中魑魅',
    portrait: '/assets/enemies/wild_goblin.png',
    maxHp: 85,
    atk: 15,
    def: 7,
    spd: 12,
    weakness: '정사 물리',
    goldReward: 25,
    patterns: [
      { name: '어둠의 손톱', type: 'single', multiplier: 1.0, intentLabel: '단일 물리 공격' },
      { name: '먹물 안개', type: 'single', multiplier: 0.85, applyStatus: { id: 'confusion', duration: 1, chance: 0.45 }, intentLabel: '혼란 저주 공격' },
    ],
  },

  cave_tiger: {
    id: 'cave_tiger',
    name: '동굴의 대호(大虎)',
    hanja: '太白大虎',
    portrait: '/assets/enemies/cave_tiger.jpg',
    maxHp: 150,
    atk: 21,
    def: 10,
    spd: 15,
    weakness: '기이 주술 · 향가',
    goldReward: 45,
    patterns: [
      { name: '맹수의 할퀴기', type: 'single', multiplier: 1.15, intentLabel: '강력한 단일 발톱' },
      { name: '태백산의 포효', type: 'aoe', multiplier: 0.75, applyStatus: { id: 'fear', duration: 1, chance: 0.45 }, intentLabel: '전체 공격 + 공포' },
    ],
  },

  kim_suro: {
    id: 'kim_suro',
    name: '김수로왕 (황금 변신)',
    hanja: '金首露',
    portrait: '/assets/npcs/kim_suro.png',
    maxHp: 135,
    atk: 20,
    def: 13,
    spd: 14,
    weakness: '혼란 · 향가',
    goldReward: 40,
    patterns: [
      { name: '금관의 검기', type: 'single', multiplier: 1.15, intentLabel: '예리한 단일 검격' },
      { name: '황금 알의 수호', type: 'self_shield', shieldAmount: 26, multiplier: 0.8, intentLabel: '방어막 형성 + 공격' },
    ],
  },

  seok_talhae: {
    id: 'seok_talhae',
    name: '석탈해 (매의 환신)',
    hanja: '昔脫解',
    portrait: '/assets/npcs/seok_talhae.png',
    maxHp: 120,
    atk: 22,
    def: 9,
    spd: 17,
    weakness: '정사 물리',
    goldReward: 40,
    patterns: [
      { name: '창공의 급습', type: 'single', multiplier: 1.2, intentLabel: '고속 급습 공격' },
      { name: '변신 환술', type: 'single', multiplier: 0.9, applyStatus: { id: 'confusion', duration: 2, chance: 0.6 }, intentLabel: '혼란 상태이상 공격' },
    ],
  },

  sea_yokai: {
    id: 'sea_yokai',
    name: '동해의 묵은 요괴',
    hanja: '東海海妖',
    portrait: '/assets/enemies/sea_yokai.jpg',
    maxHp: 155,
    atk: 22,
    def: 11,
    spd: 13,
    weakness: '화염 · 향가',
    goldReward: 50,
    patterns: [
      { name: '검은 파도', type: 'aoe', multiplier: 0.8, intentLabel: '아군 전체 수격' },
      { name: '원한의 저주', type: 'single', multiplier: 1.1, applyStatus: { id: 'burn', duration: 2, value: 10, chance: 0.7 }, intentLabel: '단일 강타 + 화상' },
    ],
  },

  ember_wisp: {
    id: 'ember_wisp',
    name: '일식의 불씨',
    hanja: '蝕火精',
    portrait: '/assets/enemies/eclipse_fiend.jpg',
    maxHp: 75,
    atk: 15,
    def: 6,
    spd: 15,
    weakness: '정사 물리 · 정화',
    goldReward: 20,
    patterns: [
      { name: '도깨비 불꽃', type: 'single', multiplier: 0.95, applyStatus: { id: 'burn', duration: 2, value: 9, chance: 0.75 }, intentLabel: '화염 탄환 (화상)' },
    ],
  },

  bulgae: {
    id: 'bulgae',
    name: '어둠을 삼킨 불개(火犬)',
    hanja: '食暗火犬',
    portrait: '/assets/enemies/bulgae.jpg',
    isBoss: true,
    maxHp: 265,
    atk: 25,
    def: 13,
    spd: 15,
    weakness: '일월 유물 · 향가',
    bossGimmick: 'bulgae_eclipse_fire',
    goldReward: 120,
    patterns: [
      {
        name: '어둠의 송곳니',
        type: 'single',
        multiplier: 1.15,
        intentLabel: '단일 강타 (다음 턴 일식 화염 예고)',
      },
      {
        name: '일식 화염(日蝕火焰)',
        type: 'boss_eclipse_fire',
        multiplier: 1.05,
        applyStatus: { id: 'burn', duration: 2, value: 14, chance: 1.0 },
        intentLabel: '⚠ 2턴 주기 전체 화염 + 화상 (일월 유물로 반감/반사)',
      },
    ],
  },

  // --- 2막~4막 확장용 적 템플릿 ---
  plague_spirit: {
    id: 'plague_spirit',
    name: '역병의 원귀',
    hanja: '疫神',
    portrait: '/assets/enemies/plague_spirit.jpg',
    maxHp: 170,
    atk: 23,
    def: 12,
    spd: 14,
    weakness: '처용무 · 향가',
    goldReward: 55,
    patterns: [
      { name: '역병의 숨결', type: 'aoe', multiplier: 0.85, applyStatus: { id: 'burn', duration: 2, value: 12, chance: 0.6 }, intentLabel: '전체 독염 공격' },
    ],
  },

  nine_tail_fox: {
    id: 'nine_tail_fox',
    name: '야사의 구미호',
    hanja: '九尾狐',
    portrait: '/assets/enemies/nine_tail_fox.jpg',
    maxHp: 210,
    atk: 26,
    def: 12,
    spd: 18,
    weakness: '기이 주술 · 원효 법력',
    goldReward: 80,
    patterns: [
      { name: '여우 홀림', type: 'single', multiplier: 1.1, applyStatus: { id: 'confusion', duration: 2, chance: 0.75 }, intentLabel: '혼란 부여' },
    ],
  },

  ghost_maiden: {
    id: 'ghost_maiden',
    name: '소복 원귀',
    hanja: '素服怨鬼',
    portrait: '/assets/enemies/ghost_maiden.png',
    maxHp: 145,
    atk: 21,
    def: 10,
    spd: 16,
    weakness: '벽사 · 향가',
    goldReward: 50,
    patterns: [
      { name: '한 맺힌 손길', type: 'single', multiplier: 1.05, applyStatus: { id: 'fear', duration: 1, chance: 0.5 }, intentLabel: '공포 부여' },
    ],
  },

  skeleton_soldier: {
    id: 'skeleton_soldier',
    name: '고분 해골병사',
    hanja: '古墳骸兵',
    portrait: '/assets/enemies/skeleton_soldier.png',
    maxHp: 130,
    atk: 19,
    def: 13,
    spd: 12,
    weakness: '둔기 · 주술',
    goldReward: 40,
    patterns: [
      { name: '녹슨 창격', type: 'single', multiplier: 1.1, intentLabel: '단일 관통 공격' },
    ],
  },

  tiger_beast: {
    id: 'tiger_beast',
    name: '산군 맹호',
    hanja: '山君猛虎',
    portrait: '/assets/enemies/tiger_beast.png',
    maxHp: 165,
    atk: 24,
    def: 11,
    spd: 17,
    weakness: '화염 · 향가',
    goldReward: 60,
    patterns: [
      { name: '호왕의 일격', type: 'single', multiplier: 1.2, intentLabel: '강력한 발톱' },
    ],
  },

  bear_warrior: {
    id: 'bear_warrior',
    name: '웅족 광전사',
    hanja: '熊族戰士',
    portrait: '/assets/enemies/bear_warrior.png',
    maxHp: 180,
    atk: 23,
    def: 14,
    spd: 11,
    weakness: '기이 주술',
    goldReward: 55,
    patterns: [
      { name: '도끼 내려찍기', type: 'single', multiplier: 1.25, intentLabel: '묵직한 도끼 강타' },
    ],
  },

  bandit: {
    id: 'bandit',
    name: '황야 도적',
    hanja: '山賊',
    portrait: '/assets/enemies/bandit.png',
    maxHp: 110,
    atk: 18,
    def: 9,
    spd: 15,
    weakness: '정사 물리',
    goldReward: 35,
    patterns: [
      { name: '기습 도검', type: 'single', multiplier: 1.05, intentLabel: '단일 기습' },
    ],
  },
};
