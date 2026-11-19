// 속도 측정: 빌드된 사이트(dist)를 화면마다 열어 로딩 지표를 같은 조건으로 잽니다. 검사가 아니라 비교용이라 통과, 실패는 없습니다.
//   npm run build && npm run perf
//   npm run perf -- --runs 5 --route /project     횟수와 화면 지정
//   npm run perf -- --net fast                    빠른 회선(10Mbps, 지연 40ms)
//   npm run perf -- --json out.json
// 조건: CPU 4배 감속, 캐시 없음. 네트워크는 기본이 느린 4G(1.6Mbps, 지연 150ms)이고 --net fast 는 10Mbps, 지연 40ms 입니다.
// 느린 회선은 용량이, 빠른 회선은 요청이 이어지는 단계 수가 병목이라 둘 다 봐야 합니다. 지표는 여러 번 돌려 중앙값을 씁니다.
//   FCP  첫 글자나 그림이 그려진 시각          LCP  가장 큰 요소가 그려진 시각
//   TBT  FCP 이후 50ms 를 넘긴 작업의 초과분 합 (메인 스레드가 막힌 시간)
//   CLS  레이아웃이 흔들린 정도                 KB   받은 용량(글자 파일은 gzip 으로 환산)
import fs from 'node:fs'
import zlib from 'node:zlib'
import { launch, VIEWPORTS } from './lib/browser.mjs'
import { parseArgs } from './lib/args.mjs'
import { startPreview } from './lib/server.mjs'
import { DIST, discoverCases } from './lib/site.mjs'

const { flags } = parseArgs()
const RUNS = Number(flags.runs) || 3
const NET = flags.net === 'fast' ? { latency: 40, mbps: 10 } : { latency: 150, mbps: 1.6 }
const median = (xs) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)]
const TEXT = /^(text\/|application\/(javascript|json)|image\/svg)/

async function measure(browser, url, route, viewport) {
  const context = await browser.newContext({ viewport, reducedMotion: 'no-preference' })
  const page = await context.newPage()
  const client = await context.newCDPSession(page)
  await client.send('Network.enable')
  await client.send('Network.emulateNetworkConditions', { offline: false, latency: NET.latency, downloadThroughput: (NET.mbps * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 })
  await client.send('Emulation.setCPUThrottlingRate', { rate: 4 })
  await page.addInitScript(() => {
    window.__perf = { lcp: 0, cls: 0, longs: [] }
    new PerformanceObserver((l) => l.getEntries().forEach((e) => (window.__perf.lcp = e.startTime))).observe({ type: 'largest-contentful-paint', buffered: true })
    new PerformanceObserver((l) => l.getEntries().forEach((e) => !e.hadRecentInput && (window.__perf.cls += e.value))).observe({ type: 'layout-shift', buffered: true })
    new PerformanceObserver((l) => l.getEntries().forEach((e) => window.__perf.longs.push([e.startTime, e.duration]))).observe({ type: 'longtask', buffered: true })
  })
  let bytes = 0
  let requests = 0
  let js = 0
  page.on('response', async (res) => {
    try {
      const buf = await res.body()
      const type = res.headers()['content-type'] ?? ''
      const size = TEXT.test(type) ? zlib.gzipSync(buf).length : buf.length
      bytes += size
      requests += 1
      if (/javascript/.test(type)) js += size
    } catch {
      /* 끊긴 요청은 셉니다 */
    }
  })
  await page.goto(`${url}/#${route}`, { waitUntil: 'load' })
  // 화면이 자리 잡을 때까지(첫 렌더 이후 네트워크가 잠잠해질 때까지) 기다립니다.
  await page.waitForLoadState('networkidle')
  await page.waitForTimeout(1500)
  const r = await page.evaluate(() => {
    const fcp = performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? 0
    return { fcp, ...window.__perf }
  })
  await context.close()
  const tbt = r.longs.filter(([start]) => start >= r.fcp).reduce((a, [, d]) => a + Math.max(0, d - 50), 0)
  return { fcp: r.fcp, lcp: r.lcp, tbt, cls: r.cls, kb: bytes / 1024, js: js / 1024, requests }
}

const server = await startPreview()
const browser = await launch()
try {
  if (!fs.existsSync(DIST)) throw new Error('dist 가 없습니다. 먼저 npm run build 를 실행하세요.')
  const probe = await browser.newPage()
  const cases = await discoverCases(probe, server.url)
  await probe.close()
  const routes = flags.route ? [flags.route] : ['/', '/project', '/about', '/desk', cases[0]?.route ?? '/project']
  const out = []
  for (const [name, viewport] of Object.entries(VIEWPORTS)) {
    for (const route of routes) {
      const runs = []
      for (let i = 0; i < RUNS; i += 1) runs.push(await measure(browser, server.url, route, viewport))
      const row = { viewport: name, route }
      for (const k of ['fcp', 'lcp', 'tbt', 'cls', 'kb', 'js', 'requests']) row[k] = median(runs.map((x) => x[k]))
      out.push(row)
      console.log(`${name.padEnd(8)} ${route.padEnd(18)} FCP ${row.fcp.toFixed(0).padStart(5)}ms  LCP ${row.lcp.toFixed(0).padStart(5)}ms  TBT ${row.tbt.toFixed(0).padStart(4)}ms  CLS ${row.cls.toFixed(3)}  ${row.kb.toFixed(0).padStart(5)}KB (JS ${row.js.toFixed(0)}KB, ${row.requests}건)`)
    }
  }
  if (flags.json) fs.writeFileSync(flags.json, JSON.stringify(out, null, 2))
} finally {
  await browser.close()
  server.stop()
}
