import CaseCover from './CaseCover.jsx'
import Arrow from './Arrow.jsx'
import { caseHref } from '../lib/routes.js'

// 프로젝트 목록의 카드 한 장. 카드 전체가 케이스로 가는 링크이고, 케이스의 포인트 색(accent)을 따릅니다. eager: 화면 맨 위에 보이는 카드라 표지를 바로 요청합니다.
export default function ProjectCard({ c, eager = false }) {
  return (
    <a className="pcard follow reveal is-in" href={caseHref(c.slug)} data-accent={c.accent}>
      {c.cover ? <CaseCover cover={c.cover} size="card" eager={eager} /> : <div className="cover cover--card cover--blank" aria-hidden="true" />}
      <div className="pcard__text">
        <h2 className="pcard__t">
          {c.title}
          {c.nameNote && <small className="name-note">{c.nameNote}</small>}
        </h2>
        <p className="pcard__sub">{c.subtitle}</p>
        <p className="pcard__sum">{c.summary}</p>
        <div className="pcard__tags">
          {c.tags.map((tag) => (
            <span className="chip" key={tag}>
              {tag}
            </span>
          ))}
        </div>
        <p className="pcard__meta">
          <span className="tnum">{c.period}</span>
          {c.status && <span>{c.status}</span>}
          <span className="pcard__go">
            <Arrow />
          </span>
        </p>
      </div>
    </a>
  )
}
