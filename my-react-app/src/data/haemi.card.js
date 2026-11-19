// haemi 케이스의 카드 정보: 프로젝트 목록 카드와 케이스 아래의 이전·다음 카드가 쓰는 가벼운 부분입니다.
// 본문(haemi.js)과 나눠 두어, 목록 화면이 큰 본문을 받지 않게 합니다.
import elderHome from '../assets/haemi/elder-home.webp'
import elderFeeling from '../assets/haemi/elder-feeling.webp'
import report from '../assets/haemi/report.webp'
import { caseMeta } from './case-meta.js'

export const haemiCard = {
  ...caseMeta.haemi,
  subtitle: '기억을 매개로 가족이 매일 연결되는 회상 돌봄',
  summary:
    '치매 어르신과 멀리 사는 가족을 사진 및 음성 기반 회상 콘텐츠로 잇는 앱입니다.',
  group: 'TEAM',
  tags: ['기획 전담', 'FE', '우수상'],
  period: '2026.05 – 08',
  status: '2026 글로벌 피우다 프로젝트 동북권 우수상',

  cover: {
    kind: 'screens',
    tone: 'warm',
    images: [
      { src: elderHome, alt: '해미 어르신용 홈 화면: 오늘의 인지 활동과 가족이 보낸 새 추억' },
      { src: report, alt: '해미 보호자용 리포트 화면: 어르신별 주간 요약과 출석 및 참여' },
      { src: elderFeeling, alt: '해미 어르신용 마음 고르기 화면' },
    ],
  },
}
