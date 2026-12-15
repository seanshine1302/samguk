/**
 * 4막 〈만파식적의 여운〉 이벤트 데이터 템플릿 (src/data/events_act4.js)
 *
 * [확장 가이드]
 * - 최종 막 데이터 및 진(眞) 엔딩 분기를 담당할 확장 모듈입니다.
 */
export const ACT4_DATA = {
  act: 4,
  title: '만파식적의 여운',
  hanja: '萬波息笛之餘韻',
  subtitle: '거친 파도를 잠재우는 최후의 기록',
  isTemplate: true,
  mapBackground: '/assets/maps/map_act4.jpg',
  loreIntro:
    '감은사 앞바다의 쌍룡이 솟구치고, 대나무 숲의 울림이 하나로 모여 삼국유사의 마지막 장을 채웁니다. (확장용 템플릿)',
  nodes: [
    {
      id: 'node_act4_flute',
      title: '이견대의 대나무 피리',
      hanja: '利見臺萬波息笛',
      type: 'event',
      x: 52,
      y: 45,
      eventId: 'act4_manpasikjeok_finale',
      summary: '바람이 불면 소리를 내는 신비로운 대나무 숲과 최후의 편찬.',
    },
  ],
  events: {
    act4_manpasikjeok_finale: {
      id: 'act4_manpasikjeok_finale',
      title: '만파식적: 천 년의 기록을 닫으며',
      hanja: '萬波息笛 · 終章',
      location: '동해 이견대 대나무 숲',
      background: '/assets/cgs/cg_donkey_ears.jpg',
      speaker: '길달 / 일연 선사',
      speakerPortrait: '/assets/characters/gildal.png',
      text:
        '바람결에 서걱이는 대나무 숲 사이로 검은 용과 호국룡이 빚어낸 옥빛 대나무가 모습을 드러냅니다. 길달이 푸른 도깨비불을 끄며 고개를 숙입니다.\n\n"사관님, 이 피리를 불어 세상의 모든 풍파를 잠재우시겠습니까, 아니면 기이한 기록 그대로 후대에 남기시겠습니까?"',
      choices: [
        {
          id: 'act4_claim_flute',
          label: '만파식적을 거두어 삼한의 모든 풍파를 다스리고 편찬을 마친다.',
          tags: ['[원전]', '[기이]'],
          effects: { gii: 10, jeongsa: 10, minsim: 10, bulsim: 10 },
          grantRelics: ['manpasikjeok'],
          recruitCharacter: 'gildal',
          addFlags: ['act4_manpasikjeok'],
          chronicleSummary:
            '이견대에서 [만파식적]을 얻고 도깨비 장수 길달의 충성을 받아 마지막 연대기를 완성하였다.',
          outcomeText:
            '유물 [만파식적]과 동료 [길달]을 얻었습니다. 이제 우측 상단의 [연대기]에서 완성된 삼국유사를 열람해 보세요!',
        },
      ],
    },
  },
};
