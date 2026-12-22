import { Fragment } from 'react'
import Arrow from '../components/Arrow.jsx'
import { profile } from '../data/profile.js'
import Spec from '../components/Spec.jsx'
import { cards } from '../data/cards.js'
import { caseHref } from '../lib/routes.js'
import { useReveal } from '../lib/useReveal.js'
import { usePointerVars } from '../lib/usePointerVars.js'
import { usePinScroll } from '../lib/usePinScroll.js'

function Hero() {
  const { hero } = profile
  const pinRef = usePinScroll(hero.keywords.length) // 스크롤하는 동안 화면이 고정되고, 키워드와 문장이 차례로 켜집니다
  const pointerRef = usePointerVars() // 마우스를 따라 큰 글자가 줄마다 다르게 살짝 움직입니다
  return (
    <section className="hero pin" aria-labelledby="hero-title" ref={pinRef} data-step="0">
      <div className="pin__stage" ref={pointerRef}>
        <div className="wrap">
          <p className="kw" aria-hidden="true">
            {hero.keywords.map((k, i) => (
              <span key={k} style={{ '--i': i }}>
                {k}
              </span>
            ))}
          </p>

          <div className="hero__body">
            <h1 id="hero-title">
              {hero.title.map((line, i) => (
                <Fragment key={line}>
                  {i > 0 && (
                    <>
                      {' '}
                      <br className="br-mobile" />
                    </>
                  )}
                  {line}
                </Fragment>
              ))}
            </h1>
            <p className="hero__lead">
              <span className="hero__s">{hero.lead.intro}</span>{' '}
              {hero.lead.steps.map((t) => (
                <span className="hero__s" key={t}>
                  {t}{' '}
                </span>
              ))}
            </p>
            <div className="hero__cta">
              <a className="btn btn--solid ink follow magnet" href="#/project">
                프로젝트 보기
              </a>
              <a className="btn btn--desk ink follow magnet" href="#/desk">
                책상에서 둘러보기
              </a>
            </div>
          </div>
        </div>
      </div>
      <div className="pin__track" aria-hidden="true" />
    </section>
  )
}

function Overview() {
  return (
    <section className="ov" aria-labelledby="ov-title">
      <div className="wrap">
        <h2 className="ov__t" id="ov-title">
          OVERVIEW
        </h2>
        <p className="ov__lead">{profile.site.pages.project}</p>
        <div className="ov__cards">
          {cards.map((c) => (
            <a className="ov__card ink reveal" href={caseHref(c.slug)} key={c.slug}>
              <h3>{c.title}</h3>
              <p>{c.subtitle}</p>
              <span className="ov__go tnum">{c.period}</span>
            </a>
          ))}
          <a className="ov__card ink reveal" href="#/about">
            <h3>About</h3>
            <p>{profile.site.pages.about}</p>
            <span className="ov__go">
              자기소개 보기 <Arrow />
            </span>
          </a>
        </div>
      </div>
    </section>
  )
}

export default function Home() {
  useReveal()
  return (
    <>
      <Hero />
      <div className="hero__spec">
        <div className="wrap">
          <Spec />
        </div>
      </div>
      <Overview />
    </>
  )
}
