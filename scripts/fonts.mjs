/**
 * Google Fonts 의 글씨체를 public/fonts 로 받아 두고 @font-face 를 src/app/fonts.css 로 만든다.
 *
 * next/font/google 은 빌드할 때마다 Google 에 접속한다. Google 이 가끔 `&` 가 든 주소
 * (`/l/font?kit=…&skey=…`) 로 글씨체를 내주면 Turbopack 이 주소를 못 읽어 빌드가 통째로 깨졌다.
 * 저장소에 넣어 두면 빌드가 바깥에 기대지 않는다. 글씨체를 바꿀 때만 다시 돌린다.
 *
 * 한글은 글자 범위별 조각(unicode-range)으로 받아, 브라우저가 화면에 쓰인 글자의 조각만 가져간다.
 */
import { mkdir, rm, writeFile } from 'node:fs/promises';
import { basename } from 'node:path';

// 굵기는 쓰는 것만. 하나 늘릴 때마다 조각 수가 그만큼 곱해진다.
const CSS_URL = 'https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;700&family=Gaegu:wght@700&display=swap';
// woff2 와 unicode-range 조각을 받으려면 최신 브라우저처럼 물어야 한다.
const USER_AGENT = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';
const FONT_DIR = new URL('../public/fonts/', import.meta.url);
const CSS_OUT = new URL('../src/app/fonts.css', import.meta.url);

const fetchOk = async (url) => {
  const res = await fetch(url, { headers: { 'user-agent': USER_AGENT }, signal: AbortSignal.timeout(30000) });
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  return res;
};

const css = await (await fetchOk(CSS_URL)).text();
const urls = [...new Set([...css.matchAll(/url\((https:[^)]+)\)/g)].map((m) => m[1]))];
if (urls.length === 0) throw new Error('글씨체 주소를 찾지 못했다');

// 이름이 겹치면 다른 조각을 덮어쓴다. Google 이 다른 모양의 주소를 주면 여기서 멈춘다.
const nameOf = (url) => {
  const name = basename(new URL(url).pathname);
  if (!name.endsWith('.woff2')) throw new Error(`woff2 가 아닌 주소: ${url}`);
  return name;
};
if (new Set(urls.map(nameOf)).size !== urls.length) throw new Error('조각 파일 이름이 겹친다');

await rm(FONT_DIR, { recursive: true, force: true });
await mkdir(FONT_DIR, { recursive: true });
const BATCH = 16;
for (let i = 0; i < urls.length; i += BATCH) {
  await Promise.all(
    urls.slice(i, i + BATCH).map(async (url) => {
      const data = Buffer.from(await (await fetchOk(url)).arrayBuffer());
      await writeFile(new URL(nameOf(url), FONT_DIR), data);
    }),
  );
}

const faces = css
  .replace(/url\((https:[^)]+)\)/g, (_, url) => `url(/fonts/${nameOf(url)})`)
  // 조각마다 붙은 언어 이름 주석은 빼서 파일을 줄인다.
  .replace(/\/\*[^*]*\*\/\n?/g, '');

await writeFile(
  CSS_OUT,
  `/* scripts/fonts.mjs 가 만든 파일. 손으로 고치지 말고 스크립트를 다시 돌린다. */
:root {
  --font-body: 'Noto Sans KR';
  --font-cute: 'Gaegu';
}
${faces}`,
);
console.log(`글씨체 조각 ${urls.length}개를 받았다`);
