// eolma 케이스의 카드 정보: 프로젝트 목록 카드와 케이스 아래의 이전·다음 카드가 쓰는 가벼운 부분입니다.
// 본문(eolma.js)과 나눠 두어, 목록 화면이 큰 본문을 받지 않게 합니다.
import mascot from '../assets/eolma/mascot.webp'
import { caseMeta } from './case-meta.js'

export const eolmaCard = {
  ...caseMeta.eolma,
  subtitle: '가장 쉽고 빠른 그룹 정산',
  summary:
    '영수증 한 장으로 정산 요청부터 입금 확인까지 이어지는 그룹 정산 앱입니다.',
  group: 'TEAM',
  tags: ['PM', 'FE', '팀장'],
  period: '2026.05 – 12 (예정)',
  status: '비공개 베타 완료(2026.10)',

  // 표지는 파란 고양이 캐릭터 한 장입니다. 앱 화면은 본문의 화면 모음에 있습니다.
  cover: {
    kind: 'image',
    src: mascot,
    alt: '파란색 3D 고양이 캐릭터가 눈을 크게 뜬 모습',
  },
}
