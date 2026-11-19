// sosang 케이스의 카드 정보: 프로젝트 목록 카드와 케이스 아래의 이전·다음 카드가 쓰는 가벼운 부분입니다.
// 본문(sosang.js)과 나눠 두어, 목록 화면이 큰 본문을 받지 않게 합니다.
import { caseMeta } from './case-meta.js'

export const sosangCard = {
  ...caseMeta.sosang,
  nameNote: '동네 사장님 5분 홍보', // 이름 옆에 작게 붙는 설명
  subtitle: '숫자로 확인한 문제와 검증 설계 · 개인 기획',
  summary:
    '가게 정보를 한 번만 받아 두고, 매일 5분 안에 끝나는 홍보 할 일 1개와 그에 맞는 문구를 만들어 주는 요식업 사장님용 서비스입니다.',
  group: 'PLAN',
  tags: ['개인 기획', 'PM'],
  period: '2026.10',
  status: '기획 단계',

  // 대표 비주얼은 서비스 로고입니다. 한 입 베어 문 쿠키 모양 안의 체크 표시는 '오늘 할 일 하나를 끝낸다'는 뜻입니다.
  cover: {
    kind: 'logo',
    name: '오늘한입',
    tagline: '동네 사장님 5분 홍보',
    alt: '오늘한입 서비스 로고. 한 입 베어 문 쿠키 모양의 선 그림 안에 체크 표시가 있습니다.',
  },
}
