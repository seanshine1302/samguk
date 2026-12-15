/**
 * 2막 〈황룡의 그림자〉 이벤트 데이터 템플릿 (src/data/events_act2.js)
 *
 * [확장 가이드]
 * 1. nodes 배열에 새 거점을 추가하고, events 객체에 동일 eventId의 데이터를 작성하세요.
 * 2. 이미지 파일은 public/assets/backgrounds/, public/assets/enemies/ 경로에 넣으면 자동 연결됩니다.
 * 3. gameReducer나 React 컴포넌트 수정 없이 actsRegistry.js에서 자동으로 불러와집니다.
 */
export const ACT2_DATA = {
  act: 2,
  title: '황룡의 그림자',
  hanja: '黃龍之陰影',
  subtitle: '여왕의 예지(豫知)와 옥문지 매복',
  isTemplate: true,
  mapBackground: '/assets/maps/map_act2.jpg',
  loreIntro:
    '삼국의 기틀이 다져지던 시기, 선덕여왕의 지기삼사(知幾三事)와 황룡사 구층목탑의 비원이 요동칩니다. (현재 샘플 이벤트 1종이 탑재된 확장 템플릿입니다.)',
  nodes: [
    {
      id: 'node_act2_frogs',
      title: '옥문지의 개구리 떼',
      hanja: '玉門池蛙鳴',
      type: 'event',
      x: 45,
      y: 52,
      eventId: 'act2_seondeok_frogs',
      summary: '겨울 영묘사 옥문지에 모여든 개구리 떼와 여왕의 기이한 예언.',
    },
  ],
  events: {
    act2_seondeok_frogs: {
      id: 'act2_seondeok_frogs',
      title: '옥문지의 개구리 떼와 여왕의 지기삼사',
      hanja: '知幾三事 · 玉門池',
      location: '서라벌 영묘사 옥문지 앞',
      background: '/assets/backgrounds/bg_marsh_fortress.jpg',
      speaker: '선덕여왕',
      speakerPortrait: '/assets/characters/queen_seondeok.png',
      text:
        '한겨울 얼음장 밑에서 개구리 떼가 사흘 밤낮을 울부짖고 있습니다. 선덕여왕이 옥문지 너머 서쪽 여근곡을 가리키며 나직이 말합니다.\n\n"성난 눈은 병사를 뜻하고, 옥문은 여인의 근원이니 서쪽 골짜기에 적이 숨었음이 분명하오. 사관, 그대는 이 기이한 징조를 어떻게 다스리겠소?"',
      choices: [
        {
          id: 'act2_frogs_ambush',
          label: '여왕의 예지를 믿고 정예 군사를 매복시켜 적을 포위한다.',
          tags: ['[정사]', '[원전]'],
          effects: { jeongsa: 12, wangkwon: 10 },
          addFlags: ['act2_seondeok_trust'],
          chronicleSummary:
            '선덕여왕의 지기삼사에 따라 여근곡 매복에 성공하여 백제 복병을 물리치고 왕도의 위엄을 빛냈다.',
          outcomeText:
            '여왕의 말씀대로 매복해 있던 적병이 일망타진되었습니다. (2막 확장 데이터 템플릿 체험 완료!)',
        },
        {
          id: 'act2_frogs_spirit',
          label: '개구리 떼에 깃든 지맥의 도깨비불을 진정시키는 기도를 올린다.',
          tags: ['[기이]'],
          effects: { gii: 12, bulsim: 10 },
          addFlags: ['act2_marsh_spirit_calmed'],
          chronicleSummary:
            '옥문지에 피어오른 도깨비불을 가라앉혀 땅의 혼령과 화해하고 불심을 키웠다.',
          outcomeText:
            '옥빛 불꽃이 잦아들며 연못이 거울처럼 맑아졌습니다. (2막 확장 데이터 템플릿 체험 완료!)',
        },
      ],
    },
  },
};
