import { eolmaCard } from './eolma.card.js'
import { haemiCard } from './haemi.card.js'
import { sosangCard } from './sosang.card.js'
import { tossCard } from './toss.card.js'
import { tossuxCard } from './tossux.card.js'

// 케이스의 카드 정보만 모은 목록. 프로젝트 목록과 케이스 아래의 이전·다음 카드가 씁니다. 순서는 data/cases.js 의 cases 와 같아야 합니다.
// 본문(sections 등)은 담지 않아, 이 목록만 필요한 화면은 큰 본문 파일을 받지 않습니다.
export const cards = [eolmaCard, haemiCard, sosangCard, tossCard, tossuxCard]
