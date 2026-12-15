/**
 * 프롤로그 및 1막 〈신화의 여명〉 야사 이벤트 데이터 (src/data/events_act1.js)
 *
 * [데이터 스키마 규칙 — 2~4막 확장용 공통 규격]
 * - node: { id, title, hanja, type: 'event'|'shop'|'boss', x, y, eventId, summary }
 * - event: { id, title, hanja, location, background, speaker, speakerPortrait, text, choices[] }
 * - choice: {
 *     id, label, tags: ['[정사]'|'[기이]'|'[전투]'|'[원전]'|'[히든]'],
 *     requiredFlag?: string, // 해당 플래그 보유 시에만 해금
 *     effects?: { jeongsa?, gii?, wangkwon?, minsim?, bulsim?, gold? },
 *     addFlags?: string[],
 *     grantRelics?: string[],
 *     grantItems?: Record<string, number>,
 *     learnHyangga?: string[],
 *     recruitCharacter?: string,
 *     chronicleSummary: string,
 *     outcomeText: string,
 *     triggerBattle?: {
 *       enemyIds: string[],
 *       background: string,
 *       weakenBoss?: boolean,
 *       victoryRewards?: { effects?, addFlags?, grantRelics?, grantItems?, learnHyangga?, recruitCharacter?, chronicleSummary?, isActBoss?: boolean }
 *     }
 *   }
 */

export const PROLOGUE_EVENT = {
  id: 'prologue_burning_archive',
  title: '불타는 서고와 기이의 붓',
  hanja: '焚書閣與紀異筆',
  location: '개경 황룡사 별관 서고',
  background: '/assets/backgrounds/bg_burning_archive.jpg',
  speaker: '일연 선사',
  speakerPortrait: '/assets/npcs/ilyeon.png',
  text:
    '전란의 불길이 서고의 대들보를 핥고, 삼한의 역사를 담은 죽간과 고문서들이 잿더미로 무너져 내립니다. 화염 속에서 늙은 승려 일연 선사가 맑은 도깨비불이 감도는 붓 한 자루를 당신, 비서랑에게 건넵니다.\n\n"사관(史官)이여. 조정의 정사는 승자의 이름만을 남기지만, 백성의 입에서 입으로 전해진 기이한 설화 속에는 이 땅의 진짜 혼이 살아 숨 쉬느니라. 그대는 이제 무엇을 기록하려는가?"',
  choices: [
    {
      id: 'prologue_c_jeongsa',
      label: '사실과 연대만을 엄정히 기록해 왕도의 기강을 세우겠습니다.',
      tags: ['[정사]'],
      effects: { jeongsa: 15, gii: -10, wangkwon: 8 },
      addFlags: ['prologue_jeongsa'],
      learnHyangga: ['seodongyo'],
      grantItems: { herb_decoction: 1 },
      chronicleSummary:
        '불타는 서고 앞, 비서랑은 흩어지는 사료 중에서도 왕조의 연대와 실재의 기록을 우선 지켜내기로 맹세하였다.',
      outcomeText:
        '일연 선사가 고개를 끄덕입니다. "엄정한 붓끝은 무너지지 않는 성벽과 같지." 당신은 기초 향가 [서동요]와 [약초 탕약]을 챙겨 첫 순례에 나섭니다.',
    },
    {
      id: 'prologue_c_gii',
      label: '신화와 기담 속에 깃든 민초의 숨결과 영험을 모두 담겠습니다.',
      tags: ['[기이]'],
      effects: { gii: 15, jeongsa: -10, minsim: 8 },
      addFlags: ['prologue_gii'],
      learnHyangga: ['seodongyo'],
      grantItems: { spirit_incense: 1 },
      chronicleSummary:
        '잿더미 속에서 비서랑은 정사가 버린 기이한 설화와 민초들의 노래를 되살리기로 결심하였다.',
      outcomeText:
        '기이의 붓끝이 옥색 불꽃을 튀깁니다. "그래, 백성이 부른 노래가 곧 살아 있는 역사다." 당신은 [서동요]와 [영혼의 향]을 품고 길을 떠납니다.',
    },
    {
      id: 'prologue_c_origin',
      label: '정사의 뼈대 위에 기이의 살을 붙여 원전 그대로의 숨결을 잇겠습니다.',
      tags: ['[원전]'],
      effects: { jeongsa: 6, gii: 6, bulsim: 6 },
      addFlags: ['prologue_balance'],
      learnHyangga: ['seodongyo'],
      grantItems: { herb_decoction: 1 },
      chronicleSummary:
        '일연 선사의 뜻에 따라 정사의 골격과 기이의 설화를 아우르는 중도의 편찬을 시작하였다.',
      outcomeText:
        '선사의 눈빛이 깊어집니다. "정사와 기이 모두 한 뿌리에서 자란 가지지." 당신은 처용과 함께 삼한의 여명으로 발걸음을 옮깁니다.',
    },
  ],
};

export const ACT1_DATA = {
  act: 1,
  title: '신화의 여명',
  hanja: '神話之黎明',
  subtitle: '개국의 안개와 사라진 일월',
  mapBackground: '/assets/maps/map_act1.jpg',
  loreIntro:
    '하늘과 땅이 맞닿은 태백산 신단수 아래에서부터 해와 달이 빛을 잃은 동해 바닷가까지, 삼한 개국의 원초적 설화들이 어둠에 잠식되고 있습니다.',
  nodes: [
    {
      id: 'node_tiger',
      title: '동굴 속의 100일',
      hanja: '百日石窟',
      type: 'event',
      x: 20,
      y: 38,
      eventId: 'act1_tiger',
      summary: '태백산 신단수 동굴, 백일의 시험 끝에 남겨진 호랑이의 기척.',
    },
    {
      id: 'node_suro_talhae',
      title: '변신 술법 대결',
      hanja: '變身術法',
      type: 'event',
      x: 44,
      y: 66,
      eventId: 'act1_suro_talhae',
      summary: '금관가야 궁정 바깥, 수로와 탈해가 매와 새매로 겨루는 비술.',
    },
    {
      id: 'node_yeono_seo',
      title: '해와 달이 사라진 날',
      hanja: '日月消滅',
      type: 'event',
      x: 74,
      y: 34,
      eventId: 'act1_yeono_seo',
      summary: '연오랑과 세오녀가 떠난 뒤 먹구름이 뒤덮인 동해의 영일만.',
    },
    {
      id: 'node_market',
      title: '서라벌 달밤 저잣거리',
      hanja: '徐羅伐夜市',
      type: 'shop',
      x: 52,
      y: 25,
      eventId: 'act1_market',
      summary: '상단에서 유물·약재를 구하고, 방랑승 원효와 조우할 수 있는 휴식처.',
    },
    {
      id: 'node_boss_bulgae',
      title: '보스 관문: 어둠을 삼킨 불개',
      hanja: '食暗火犬',
      type: 'boss',
      x: 84,
      y: 72,
      eventId: 'act1_boss_bulgae',
      summary: '까만나라에서 온 거대한 화견(火犬)이 마지막 태양의 조각을 물고 버팁니다.',
    },
  ],
  events: {
    act1_tiger: {
      id: 'act1_tiger',
      title: '동굴 속의 100일: 호랑이의 선택',
      hanja: '太白石窟之虎',
      location: '태백산 신단수 아래 어두운 석굴',
      background: '/assets/backgrounds/bg_cave.jpg',
      speaker: '호녀 / 대호',
      speakerPortrait: '/assets/characters/honyeo.png',
      text:
        '쑥과 마늘 냄새가 채 가시지 않은 습한 석굴 안. 백일의 금기를 견디다 못해 뛰쳐나갔다는 호랑이가 반은 인간 여인의 형상을, 반은 거대한 산군의 위용을 띤 채 당신을 노려봅니다.\n\n"사관아, 기록에는 내가 참을성이 부족해 짐승으로 남았다 적었겠지. 그러나 누가 짐승을 끝내 이 동굴 속에 묶어 두려 했느냐?"',
      choices: [
        {
          id: 'tiger_fight',
          label: '질서를 어지럽히는 야성을 베어 백성의 불안을 잠재운다.',
          tags: ['[정사]', '[전투]'],
          effects: { jeongsa: 12, wangkwon: 8 },
          triggerBattle: {
            enemyIds: ['cave_tiger', 'wild_yokai'],
            background: '/assets/backgrounds/bg_cave.jpg',
            victoryRewards: {
              effects: { gold: 45, minsim: 6 },
              addFlags: ['tiger_slain'],
              grantRelics: ['tiger_armor'],
              chronicleSummary:
                '태백산 석굴에서 폭주하던 대호를 제압하여 산군의 가죽으로 [백호피 갑옷]을 얻고 백성의 안위를 세웠다.',
            },
          },
        },
        {
          id: 'tiger_pact',
          label: '대신 호랑이의 억울한 사연을 사서에 맹약으로 남기고 손을 잡는다.',
          tags: ['[기이]', '[원전]'],
          effects: { gii: 14, minsim: 8 },
          addFlags: ['tiger_pact'],
          recruitCharacter: 'honyeo',
          chronicleSummary:
            '인간이 되지 못한 호녀의 한을 기록에 새겨 맹약([tiger_pact])을 맺자, 호녀가 일행의 칼날이 되어 합류하였다.',
          outcomeText:
            '호녀가 날카로운 이빨을 드러내며 웃습니다. "내 이름을 지워 버리지 않겠다면, 이 발톱은 너의 적만을 찢으리라." 동료 [호녀]가 파티에 합류했습니다!',
        },
        {
          id: 'tiger_hidden_gii',
          label: '기이의 붓으로 동굴 벽화의 고대 신단수 주문을 해독해 호녀의 원한을 푼다.',
          tags: ['[기이]', '[히든]'],
          requiredFlag: 'prologue_gii',
          effects: { gii: 18, bulsim: 8, gold: 60 },
          addFlags: ['tiger_pact', 'tiger_enlightened'],
          recruitCharacter: 'honyeo',
          grantItems: { herb_decoction: 1, mugwort_garlic: 1 },
          chronicleSummary:
            '기이의 기운으로 석굴 비문을 해독해 산신의 맹약을 되살리자, 호녀가 온전한 신력을 되찾아 동행하였다.',
          outcomeText:
            '석굴 암벽에서 옥빛 글자가 떠오르며 호녀의 상처가 아뭅니다. [호녀] 합류, 엽전 60냥, 약초 탕약 및 [쑥과 마늘]을 획득했습니다!',
        },
      ],
    },

    act1_suro_talhae: {
      id: 'act1_suro_talhae',
      title: '석탈해와 김수로: 변신 술법 대결',
      hanja: '首露脫解幻術戰',
      location: '금관가야 성루 앞 강변',
      background: '/assets/cgs/cg_suro_talhae.jpg',
      speaker: '김수로와 석탈해',
      speakerPortrait: '/assets/npcs/kim_suro.png',
      text:
        '천지가 개벽하는 듯한 굉음 속에 두 영걸이 맞서 있습니다. 석탈해가 붉은 매로 변해 날아오르자 김수로가 거대한 수리(독수리)로 변해 앞길을 가로막습니다. 한 사람이 참새로 쪼그라들면 다른 이는 새매가 되어 쫓으니, 하늘과 땅이 온통 환술의 소용돌이에 휘말렸습니다.\n\n"지나가는 사관이여! 이 땅의 주인은 정통의 혈통인가, 아니면 바다를 건너온 기이한 재능인가?"',
      choices: [
        {
          id: 'support_suro',
          label: '하늘이 내린 정통 군주 김수로의 편에 서서 가야의 질서를 지지한다.',
          tags: ['[정사]'],
          effects: { jeongsa: 14, wangkwon: 12, gii: -4 },
          addFlags: ['supported_suro'],
          grantRelics: ['hwandu_sword'],
          chronicleSummary:
            '변신 대결에서 김수로의 왕권을 지지하자, 가야의 단조 명장이 벼린 [가야 환두대도]를 하사받았다.',
          outcomeText:
            '김수로왕이 호탕하게 웃으며 허리춤의 보검을 풀어 건넵니다. 유물 [가야 환두대도]를 획득하고 왕권이 크게 상승했습니다.',
        },
        {
          id: 'support_talhae',
          label: '바다와 대장간의 지혜를 지닌 이방인 석탈해의 도전을 지지한다.',
          tags: ['[기이]'],
          effects: { gii: 14, minsim: 10, gold: 80 },
          addFlags: ['seoktalhae_favor'],
          chronicleSummary:
            '이방인 영걸 석탈해의 지략을 높이 사 편을 들자, 그가 저잣거리 상단에 은밀한 증표를 내려 주었다.',
          outcomeText:
            '석탈해가 고개를 끄덕이며 엽전 자루와 증표를 내밉니다. 플래그 [석탈해의 비호] 획득(저잣거리 물가 25% 할인) 및 엽전 80냥을 얻었습니다!',
        },
        {
          id: 'challenge_both',
          label: '왕위 다툼이 민생을 어지럽히니 두 영걸을 모두 시험의 장에 세운다.',
          tags: ['[원전]', '[전투]'],
          effects: { jeongsa: 6, gii: 6, bulsim: 6 },
          triggerBattle: {
            enemyIds: ['kim_suro', 'seok_talhae'],
            background: '/assets/cgs/cg_suro_talhae.jpg',
            victoryRewards: {
              effects: { gold: 90, wangkwon: 6, minsim: 6 },
              addFlags: ['suro_talhae_duel_won'],
              grantRelics: ['transform_charm'],
              learnHyangga: ['hyeseongga'],
              chronicleSummary:
                '김수로와 석탈해의 환술 대결에 직접 뛰어들어 두 영걸을 모두 굴복시키고, [변신의 부적]과 향가 [혜성가]의 곡조를 얻었다.',
            },
          },
        },
      ],
    },

    act1_yeono_seo: {
      id: 'act1_yeono_seo',
      title: '연오랑과 세오녀: 해와 달이 사라진 날',
      hanja: '延烏細烏日月失光',
      location: '신라 동해안 영일만 절벽',
      background: '/assets/backgrounds/bg_east_sea.jpg',
      speaker: '세오녀의 사자 / 거타지',
      speakerPortrait: '/assets/npcs/seonyeo.png',
      text:
        '바위섬이 연오랑과 세오녀를 싣고 먼 바다로 떠난 뒤, 신라 하늘의 해와 달이 모두 빛을 잃었습니다. 짙은 어둠 속에서 파도마저 검게 일렁이고, 바다 깊은 곳의 요괴들이 어둠을 틈타 뭍으로 기어오르려 합니다.\n\n동해 바닷가에서 활을 메고 파도를 노려보던 궁수 거타지가 당신에게 말을 걸어옵니다. "제사를 올려 비단을 청할 것이오, 아니면 파도 밑의 요괴부터 활시위로 꿰뚫겠소?"',
      choices: [
        {
          id: 'yeono_silk_ritual',
          label: '천지신명께 경건히 제사를 올려 세오녀가 보낸 비단의 영험을 받든다.',
          tags: ['[원전]', '[정사]'],
          effects: { jeongsa: 10, bulsim: 12, wangkwon: 6 },
          addFlags: ['seo_ritual_done'],
          grantRelics: ['seo_silk'],
          learnHyangga: ['haega'],
          chronicleSummary:
            '영일만 제단에 예를 갖추어 제사를 지내자 세오녀의 영혼이 짠 [세오의 비단]과 바다를 다스리는 [해가]가 내려졌다.',
          outcomeText:
            '하늘이 잠시 열리며 오색 찬란한 비단 한 필이 바람을 타고 내려앉습니다. 불개의 화염을 막는 유물 [세오의 비단]과 향가 [해가]를 습득했습니다!',
        },
        {
          id: 'yeono_sea_battle',
          label: '거타지와 함께 검은 바다로 뛰어들어 해괴를 토벌한다.',
          tags: ['[기이]', '[전투]'],
          effects: { gii: 10, minsim: 8 },
          triggerBattle: {
            enemyIds: ['sea_yokai', 'ember_wisp'],
            background: '/assets/cgs/cg_haega.jpg',
            victoryRewards: {
              effects: { gold: 65, minsim: 8 },
              addFlags: ['sea_yokai_slain'],
              grantRelics: ['sun_moon_orb'],
              recruitCharacter: 'geotaji',
              chronicleSummary:
                '동해 해상 요괴를 활과 붓으로 격파하고 해와 달의 정수가 깃든 [일월옥]을 건져 올렸으며, 신궁 거타지가 합류하였다.',
            },
          },
        },
        {
          id: 'yeono_hidden_tiger',
          label: '호녀의 산신 영안으로 숨겨진 해룡의 길을 열어 비단과 옥을 함께 회수한다.',
          tags: ['[기이]', '[히든]'],
          requiredFlag: 'tiger_pact',
          effects: { gii: 16, bulsim: 8 },
          addFlags: ['seo_ritual_done', 'sea_secret_opened'],
          grantRelics: ['seo_silk', 'sun_moon_orb'],
          learnHyangga: ['haega'],
          chronicleSummary:
            '호녀의 영안을 길잡이 삼아 용궁의 비밀 길로 들어서 [세오의 비단], [일월옥], 그리고 [해가]를 모두 거두어들였다.',
          outcomeText:
            '호녀의 금빛 눈동자가 어두운 해저 동굴을 꿰뚫자 숨겨져 있던 제단이 모습을 드러냅니다. [세오의 비단], [일월옥], 향가 [해가]를 모두 획득했습니다!',
        },
      ],
    },

    act1_boss_bulgae: {
      id: 'act1_boss_bulgae',
      title: '1막 결전: 어둠을 삼킨 불개(火犬)',
      hanja: '食暗火犬決戰',
      location: '빛을 잃은 신단수 정상',
      background: '/assets/backgrounds/bg_burning_archive.jpg',
      speaker: '까만나라의 불개',
      speakerPortrait: '/assets/enemies/bulgae.jpg',
      text:
        '빛이 완전히 사라진 신단수 꼭대기. 까만나라 왕의 명을 받아 해와 달을 훔치러 온 거대한 불개가 붉은 불꽃을 토하며 포효합니다. 매 두 번째 턴마다 하늘을 태우는 [일식 화염]이 쏟아질 기세입니다.\n\n(※ 팁: [세오의 비단] 또는 [다뉴세문경] 유물을 보유하면 불개의 일식 화염 피해를 반감·반사할 수 있습니다.)',
      choices: [
        {
          id: 'boss_bulgae_fight',
          label: '빛을 되찾기 위해 불개와 일식의 불씨들에게 맞서 싸운다!',
          tags: ['[전투]'],
          effects: { jeongsa: 5 },
          triggerBattle: {
            enemyIds: ['bulgae', 'ember_wisp'],
            background: '/assets/backgrounds/bg_burning_archive.jpg',
            victoryRewards: {
              effects: { gold: 120, wangkwon: 10, minsim: 10, bulsim: 10 },
              addFlags: ['act1_cleared'],
              isActBoss: true,
              chronicleSummary:
                '어둠을 삼킨 불개를 격파하여 삼한의 하늘에 다시금 해와 달의 빛을 되돌리고 제1막 〈신화의 여명〉을 매듭지었다.',
            },
          },
        },
        {
          id: 'boss_bulgae_tiger_ambush',
          label: '호녀와 함께 산군의 선제 포효로 불개의 불꽃을 억누른 채 개전한다!',
          tags: ['[기이]', '[전투]', '[히든]'],
          requiredFlag: 'tiger_pact',
          effects: { gii: 8 },
          triggerBattle: {
            enemyIds: ['bulgae', 'ember_wisp'],
            background: '/assets/backgrounds/bg_burning_archive.jpg',
            weakenBoss: true,
            victoryRewards: {
              effects: { gold: 140, minsim: 12, bulsim: 10 },
              addFlags: ['act1_cleared', 'bulgae_tamed_by_tiger'],
              chronicleSummary:
                '산군 호녀의 선제 기세로 불개의 위세를 꺾고 일식을 끝내어 신화의 여명을 온전히 지켜내었다.',
            },
          },
        },
      ],
    },
  },
};
