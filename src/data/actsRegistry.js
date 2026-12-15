import { ACT1_DATA } from './events_act1.js';
import { ACT2_DATA } from './events_act2.js';
import { ACT3_DATA } from './events_act3.js';
import { ACT4_DATA } from './events_act4.js';

/**
 * 막(Act) 데이터 레지스트리 (src/data/actsRegistry.js)
 * - 2~4막 데이터 추가 시 해당 파일만 편집하면 별도 엔진 수정 없이 자동 연동됩니다.
 */
export const ACTS_REGISTRY = {
  1: ACT1_DATA,
  2: ACT2_DATA,
  3: ACT3_DATA,
  4: ACT4_DATA,
};

export function getActData(actNumber) {
  return ACTS_REGISTRY[actNumber] || ACT1_DATA;
}
