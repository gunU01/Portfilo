// tossux 케이스의 카드 정보: 프로젝트 목록 카드와 케이스 아래의 이전·다음 카드가 쓰는 가벼운 부분입니다.
// 본문(tossux.js)과 나눠 두어, 목록 화면이 큰 본문을 받지 않게 합니다.
import logo from '../assets/toss/logo.webp'
import { caseMeta } from './case-meta.js'

export const tossuxCard = {
  ...caseMeta.tossux,
  subtitle: '카카오페이에서 토스로 옮겨 온 경험에서 출발한 서비스 개선 제안',
  summary: '용건 밖의 것까지 둘러보게 되는 부담에서 출발해, 앱을 직접 확인하고 개선안을 두 가지로 정리했습니다.',
  group: 'ANALYSIS',
  tags: ['서비스 개선 제안', '토스', 'PM'],
  period: '2026.10',
  status: '',

  cover: {
    kind: 'mark',
    src: logo,
    alt: '토스 로고',
  },
}
