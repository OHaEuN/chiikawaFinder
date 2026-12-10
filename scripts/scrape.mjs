import { readFile, writeFile } from 'node:fs/promises';
import { SHOP, assertYen, cutoffDate, inTheme, latestActivity, mapProduct, mergeGoods } from './lib.mjs';
import { appendDay, diffDay, emptyHistory } from './history.mjs';

const OUT = new URL('../src/data/goods.json', import.meta.url);
const HISTORY = new URL('../src/data/history.json', import.meta.url);
const FX = new URL('../src/data/fx.json', import.meta.url);
const THEMES = new URL('../src/data/themes.json', import.meta.url);
const THEME_ARCHIVE = new URL('../src/data/theme-archive.json', import.meta.url);
const PAGE_SIZE = 250;
// 공식몰 상품이 5천 개를 넘는다. 빈 페이지가 나오면 멈추므로 넉넉히 둔다.
const MAX_PAGES = 60;

/**
 * currency 를 안 붙이면 Shopify 가 요청 지역을 보고 Global-e 환산가를 내려준다.
 * 한국에서 돌리면 원화 금액이 오는데 응답에 통화 표시가 없어 엔화처럼 보인다.
 */
async function fetchAllProducts() {
  const all = [];
  for (let page = 1; page <= MAX_PAGES; page++) {
    const res = await fetch(`${SHOP}/products.json?limit=${PAGE_SIZE}&page=${page}&currency=JPY`, { headers: { 'user-agent': 'Mozilla/5.0 chiikawa-finder' } });
    if (!res.ok) throw new Error(`${res.status} ${res.statusText} on page ${page}`);
    const { products } = await res.json();
    if (products.length === 0) break;
    all.push(...products);
  }
  return all;
}

const readJson = async (url, fallback) => {
  try {
    return JSON.parse(await readFile(url, 'utf8'));
  } catch {
    return fallback;
  }
};

const cutoff = cutoffDate();
const products = await fetchAllProducts();
assertYen(products);
// 발매일이 오래됐어도 최근 재입고됐으면 남긴다.
const mapped = products.map(mapProduct);
const scraped = mapped.filter((g) => latestActivity(g) >= cutoff);
const existing = JSON.parse(await readFile(OUT, 'utf8'));
const merged = mergeGoods(existing, scraped, cutoff);
await writeFile(OUT, JSON.stringify(merged, null, 2) + '\n');

// 기간 밖의 테마 상품은 굿즈 목록·변화 기록과 섞지 않고 따로 둔다. 섞으면 옛 상품이 신상으로 잡힌다.
const themes = JSON.parse(await readFile(THEMES, 'utf8'));
const archive = mapped
  .filter((g) => latestActivity(g) < cutoff && inTheme(g, themes))
  .map(({ description, sources, ...g }) => g)
  .sort((a, b) => b.releaseDate.localeCompare(a.releaseDate));
await writeFile(THEME_ARCHIVE, JSON.stringify(archive, null, 2) + '\n');

// 덮어쓰기 전의 목록과 맞대야 그날의 변화가 나온다. 환율은 먼저 갱신된 값을 읽는다.
const { krwPerJpy } = await readJson(FX, { krwPerJpy: 0 });
const history = await readJson(HISTORY, emptyHistory());
const day = diffDay({
  date: new Date().toISOString().slice(0, 10),
  previous: existing,
  current: merged,
  krwPerJpy,
});
await writeFile(HISTORY, JSON.stringify(appendDay(history, day), null, 2) + '\n');

console.log(`fetched ${products.length} products, ${scraped.length} within ${cutoff}~, total ${merged.length} goods`);
console.log(`기간 밖 테마 상품 ${archive.length}`);
console.log(`변화: 신상 ${day.added.length} · 품절 ${day.soldOut.length} · 재입고 ${day.backInStock.length}`);
