import assert from 'node:assert/strict'
import { openPage } from '../lib/browser.mjs'
import { discoverCases, go, ready } from '../lib/site.mjs'

// 글꼴 용량: 본문 글자가 모두 a(쪼갤 때 쓰던 글자)나 보충 파일 c 에 있어, 485KB 짜리 b 를 받는 화면이 없다.
// 문구를 고치다 a 에 없는 한글이 한 글자라도 나오면 브라우저가 b 를 통째로 받아 느려집니다. 그때는 python3 scripts/font-patch.py 를 돌립니다.
export default {
  name: 'fonts',
  about: '어느 화면도 큰 글꼴 파일(b, 약 485KB)을 받지 않는다. 부족한 글자는 scripts/font-patch.py 로 보충 파일에 담는다',
  async run({ browser, url, t }) {
    const { page, context } = await openPage(browser)
    const cases = await discoverCases(page, url)
    const posts = await page.$$eval('.blog__item', (items) => items.map((a) => a.getAttribute('href').slice(1)))
    const routes = ['/', '/project', '/about', '/desk', ...cases.map((c) => c.route), ...posts]

    for (const route of routes) {
      await t(`${route}: 큰 글꼴(b)을 받지 않는다`, async () => {
        // 이전 화면에서 받은 글꼴이 남지 않게 새 문맥으로 엽니다.
        const fresh = await openPage(browser)
        const seen = []
        fresh.page.on('request', (r) => /\/NanumSquareNeo-[a-z]-/.test(r.url()) && seen.push(r.url().match(/NanumSquareNeo-([a-z])-/)[1]))
        await go(fresh.page, url, route)
        await ready(fresh.page)
        await fresh.page.evaluate(() => document.fonts.ready)
        await fresh.page.waitForTimeout(400)
        await fresh.context.close()
        assert.ok(seen.includes('a'), '기본 글꼴(a)을 받지 않았습니다')
        assert.ok(!seen.includes('b'), `큰 글꼴(b)을 받았습니다 (받은 파일: ${[...new Set(seen)].join(', ')}). a 에 없는 한글이 화면에 있다는 뜻이라 python3 scripts/font-patch.py 를 돌려 보충하세요`)
      })
    }
    await context.close()
  },
}
