// toss 케이스의 카드 정보: 프로젝트 목록 카드와 케이스 아래의 이전·다음 카드가 쓰는 가벼운 부분입니다.
// 본문(toss.js)과 나눠 두어, 목록 화면이 큰 본문을 받지 않게 합니다.
import logo from '../assets/toss/logo.webp'
import { caseMeta } from './case-meta.js'

export const tossCard = {
  ...caseMeta.toss,
  subtitle: '무료 송금 위에 쌓인 수익 구조와 성장의 구성',
  summary:
    '무료 송금 위에 쌓인 수익 구조와 성장의 구성, 그리고 그 안정성을\n사업보고서의 수치로 검증했습니다.',
  group: 'ANALYSIS',
  tags: ['BM 분석', '토스', 'PM'],
  period: '2026.10',
  status: '',

  // 표지는 토스 로고입니다. 연결 비중 수치는 본문의 핵심 수치에 있습니다.
  cover: {
    kind: 'mark',
    src: logo,
    alt: '토스 로고',
  },
}
