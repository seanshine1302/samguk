/**
 * 3막 〈대나무 숲의 노래〉 이벤트 데이터 템플릿 (src/data/events_act3.js)
 *
 * [확장 가이드]
 * - events_act1.js의 스키마 규격을 그대로 따릅니다.
 * - nodes 및 events를 채우고 isTemplate을 false로 전환하면 3막이 즉시 플레이 가능해집니다.
 */
export const ACT3_DATA = {
  act: 3,
  title: '대나무 숲의 노래',
  hanja: '竹林之歌',
  subtitle: '처용의 밤과 원효의 해골 물',
  isTemplate: true,
  mapBackground: '/assets/maps/map_act3.jpg',
  loreIntro:
    '통일 신라의 화려한 달밤 뒤편, 서라벌 골목마다 역신의 그림자와 춤추는 가면의 전설이 흐릅니다. (확장용 템플릿)',
  nodes: [
    {
      id: 'node_act3_cheoyong',
      title: '달밤의 처용가',
      hanja: '東京明期月良',
      type: 'event',
      x: 50,
      y: 48,
      eventId: 'act3_cheoyong_plague',
      summary: '서라벌 달밤, 역신과 마주 선 처용의 노랫소리.',
    },
  ],
  events: {
    act3_cheoyong_plague: {
      id: 'act3_cheoyong_plague',
      title: '달밤의 처용가와 역신의 맹세',
      hanja: '處容歌 · 疫神',
      location: '서라벌 달밤 골목 (참고 CG: /assets/cgs/cg_wonhyo_skull.jpg)',
      background: '/assets/backgrounds/bg_market.jpg',
      speaker: '처용',
      speakerPortrait: '/assets/characters/cheoyong.png',
      text:
        '밝은 달 아래 춤추며 노래하던 처용의 그림자 앞을 스산한 역신이 막아섭니다. 처용은 칼을 뽑는 대신 여유로운 가락을 읊으며 발걸음을 내딛습니다.\n\n"칼로 베면 원한이 남으나, 노래와 춤으로 감화시키면 역신조차 문밖을 넘지 못할 것이오."',
      choices: [
        {
          id: 'act3_plague_dance',
          label: '처용과 함께 벽사의 춤을 추며 역신의 자진 물러남을 끌어낸다.',
          tags: ['[원전]', '[기이]'],
          effects: { gii: 12, minsim: 10 },
          grantRelics: ['cheoyong_mask'],
          chronicleSummary:
            '서라벌 달밤에 처용가를 함께 읊어 역신의 맹세를 받아 내고 [처용의 탈]을 얻었다.',
          outcomeText:
            '역신이 무릎을 꿇고 물러갑니다. 유물 [처용의 탈]을 획득했습니다! (3막 템플릿)',
        },
        {
          id: 'act3_plague_battle',
          label: '역병의 원귀를 직접 토벌하여 도성을 정화한다.',
          tags: ['[정사]', '[전투]'],
          effects: { jeongsa: 10, wangkwon: 8 },
          triggerBattle: {
            enemyIds: ['plague_spirit'],
            background: '/assets/backgrounds/bg_market.jpg',
            victoryRewards: {
              effects: { gold: 70 },
              grantRelics: ['cheoyong_mask'],
              chronicleSummary: '도성을 위협하던 역병의 원귀를 베어 [처용의 탈]을 수거하였다.',
            },
          },
        },
      ],
    },
  },
};
