"""문구를 고친 뒤 a 에 없는 글자만 b 에서 뽑아 작은 보충 파일 c 로 만듭니다. 원본 글꼴이 없어도 됩니다.

  pip install fonttools brotli
  python3 scripts/font-patch.py            # c 를 새로 만들고 src/styles/font.css 를 갱신
  python3 scripts/font-patch.py --check    # 고칠 것이 있으면 종료 코드 1 (파일은 건드리지 않음)

왜 필요한가:
- a(NanumSquareNeo-a.woff2)는 쪼개던 때 사이트에 있던 글자만 담았습니다. 그 뒤 문구를 고치다 a 에 없는 한글이 한 글자라도 화면에
  나오면 브라우저가 b(485KB, 완성형 한글 전체)를 통째로 받습니다. c 는 그 부족한 글자만 b 에서 떼어 낸 작은 파일(수 KB)입니다.
- 선언 순서는 b, c, a 입니다. 겹치는 글자는 나중에 선언한 쪽이 이기므로 a 에 있는 글자는 a, 없는 글자는 c, 그 밖은 b 를 씁니다.
- 원본에서 a 와 b 를 다시 쪼개면(scripts/subset-font.py) c 는 필요 없어져 지워집니다.
글꼴 라이선스: SIL Open Font License 1.1 (NAVER Corp.)
"""
import glob
import os
import re
import sys

from fontTools import subset
from fontTools.ttLib import TTFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FONTS = os.path.join(ROOT, 'src', 'assets', 'fonts')
CSS = os.path.join(ROOT, 'src', 'styles', 'font.css')
HEADER = (
    "/* scripts/subset-font.py 와 scripts/font-patch.py 가 만든 파일입니다. 직접 고치지 마세요. */\n"
    "/* 선언 순서가 우선순위입니다. b(전체 완성형 한글) → c(a 에 없는 글자만, 없으면 생략) → a(쪼갤 때 쓰던 글자) 순이라 a, c, b 순으로 쓰입니다. */\n"
)


def parse_ranges(text):
    out = []
    for part in re.search(r'unicode-range:\s*([^;]+);', text).group(1).split(','):
        part = part.strip()[2:]
        if '-' in part:
            lo, hi = part.split('-')
            out.append((int(lo, 16), int(hi, 16)))
        else:
            out.append((int(part, 16), int(part, 16)))
    return out


def to_ranges(codes):
    codes = sorted(codes)
    out, start, prev = [], codes[0], codes[0]
    for c in codes[1:]:
        if c != prev + 1:
            out.append((start, prev))
            start = c
        prev = c
    out.append((start, prev))
    return ', '.join(f'U+{a:X}' if a == b else f'U+{a:X}-{b:X}' for a, b in out)


def font_blocks():
    """font.css 를 @font-face 블록으로 나눠 {'a': 글, 'b': 글, ...} 로 돌려줍니다."""
    blocks = {}
    for text in re.findall(r'@font-face\s*\{.*?\}', open(CSS, encoding='utf8').read(), re.S):
        blocks[re.search(r'NanumSquareNeo-([a-z])\.woff2', text).group(1)] = text
    return blocks


def used_chars():
    used = set()
    files = glob.glob(os.path.join(ROOT, 'src', '**', '*.js*'), recursive=True) + glob.glob(os.path.join(ROOT, 'src', '**', '*.css'), recursive=True)
    for f in files + [os.path.join(ROOT, 'index.html')]:
        if os.path.abspath(f) == CSS:
            continue  # 이 스크립트가 쓰는 파일이라 주석의 글자까지 세면 스스로를 부릅니다
        with open(f, encoding='utf8') as fh:
            used |= set(fh.read())
    return used


def main(check):
    blocks = font_blocks()
    a_ranges = parse_ranges(blocks['a'])
    in_a = lambda ch: any(lo <= ord(ch) <= hi for lo, hi in a_ranges)
    b_path = os.path.join(FONTS, 'NanumSquareNeo-b.woff2')
    in_b = set(TTFont(b_path).getBestCmap())
    missing = {ch for ch in used_chars() if ch >= ' ' and ch not in '\x7f\n\r\t' and not in_a(ch) and ord(ch) in in_b}
    c_path = os.path.join(FONTS, 'NanumSquareNeo-c.woff2')

    if check:
        have = set()
        if 'c' in blocks:
            have = {ch for ch in missing if any(lo <= ord(ch) <= hi for lo, hi in parse_ranges(blocks['c']))}
        left = missing - have
        print(f'a 에 없는 글자 {len(missing)}자, c 가 담은 글자 {len(have)}자, 빠진 글자 {len(left)}자')
        if left:
            print('빠진 글자:', ''.join(sorted(left)))
            sys.exit(1)
        return

    if missing:
        font = TTFont(b_path)
        opts = subset.Options()
        opts.flavor = 'woff2'
        opts.layout_features = ['*']
        opts.notdef_outline = True
        opts.name_IDs = ['*']
        s = subset.Subsetter(opts)
        s.populate(text=''.join(sorted(missing)))
        s.subset(font)
        font.flavor = 'woff2'
        font.save(c_path)
        print(f'NanumSquareNeo-c.woff2 {os.path.getsize(c_path) / 1024:.1f} KB ({len(missing)}자)')
        c_block = (
            "@font-face {\n  font-family: 'NanumSquareNeo';\n  src: url('../assets/fonts/NanumSquareNeo-c.woff2') format('woff2');\n"
            f"  font-weight: 100 900;\n  font-display: swap;\n  unicode-range: {to_ranges({ord(ch) for ch in missing})};\n}}"
        )
        order = [blocks['b'], c_block, blocks['a']]
    else:
        if os.path.exists(c_path):
            os.remove(c_path)
        print('a 에 없는 글자가 없어 c 는 만들지 않습니다.')
        order = [blocks['b'], blocks['a']]
    with open(CSS, 'w', encoding='utf8') as fh:
        fh.write(HEADER + '\n'.join(order) + '\n')


if __name__ == '__main__':
    main('--check' in sys.argv)
