import characters from '@/data/characters.json';
import online from '@/data/online.json';
import places from '@/data/places.json';
import goods from '@/data/goods.json';
import groupbuyChannels from '@/data/groupbuy-channels.json';
import fx from '@/data/fx.json';
import history from '@/data/history.json';
import themes from '@/data/themes.json';
import themeArchive from '@/data/theme-archive.json';
import type { Character } from '@/types/character';
import type { OnlineContent } from '@/types/online';
import type { Place } from '@/types/place';
import type { Goods, GoodsSummary } from '@/types/goods';
import type { GroupBuyChannel } from '@/types/groupbuy';
import type { History } from '@/types/history';
import type { Theme, ThemeGoods } from '@/types/theme';
import { themeGoods } from './themes';

export const CHARACTERS = characters as Character[];
export const ONLINE = online as OnlineContent[];
export const PLACES = places as Place[];
export const GOODS = [...(goods as Goods[])].sort((a, b) => b.releaseDate.localeCompare(a.releaseDate));

export const goodsSummaries = (list: Goods[] = GOODS): GoodsSummary[] =>
  list.map(({ id, name, brand, collab, category, releaseDate, price, image, country, available, restocks, characters }) => ({
    id, name, brand, collab, category, releaseDate, price, image, country, available, restocks, characters,
  }));

export const GROUPBUY_CHANNELS = groupbuyChannels as GroupBuyChannel[];

export const HISTORY = history as History;

/** 기록에 남은 id 로 상품을 되찾을 때 쓴다. */
export const goodsById = (list: GoodsSummary[]) => new Map(list.map((g) => [g.id, g]));

export const FX = fx as { krwPerJpy: number; usdPerJpy: number; updatedAt: string; source: string };

/** 엔화 표기 굿즈만 계산기 후보로 쓴다. "1,650엔" → 1650 */
export const yenPrice = (price: string): number | null => {
  const match = /^([\d,]+)엔$/.exec(price.trim());
  return match ? Number(match[1].replace(/,/g, '')) : null;
};

/** 「1,320엔」·「25,000원」에서 숫자와 통화를 뽑는다. 「가격 미정」처럼 값이 없는 것은 걸러진다. */
export const parsePrice = (price: string): { amount: number; currency: 'JPY' | 'KRW' } | null => {
  const match = /^([\d,]+)(엔|원)$/.exec(price.trim());
  if (!match) return null;
  return { amount: Number(match[1].replace(/,/g, '')), currency: match[2] === '엔' ? 'JPY' : 'KRW' };
};

export const findCharacter = (slug: string) => CHARACTERS.find((c) => c.slug === slug);
export const findPlace = (id: string) => PLACES.find((p) => p.id === id);
export const findGoods = (id: string) => GOODS.find((g) => g.id === id);

export const characterName = (slug: string) => findCharacter(slug)?.name ?? slug;

export const isOngoing = (place: Place, today = new Date().toISOString().slice(0, 10)) =>
  !place.period || !place.period.end || place.period.end >= today;

/** 최근 6개월 굿즈에 기간 밖 테마 상품(수집기가 따로 모은 것)을 더한 것. */
const THEME_ARCHIVE = themeArchive as Omit<Goods, 'description' | 'sources'>[];
const THEME_POOL: ThemeGoods[] = [
  ...GOODS.map((g) => ({ ...goodsSummaries([g])[0], buyUrl: g.buyUrl, archived: false })),
  ...THEME_ARCHIVE.map((g) => ({ ...goodsSummaries([g as Goods])[0], buyUrl: g.buyUrl, archived: true })),
];

/** 상품이 하나도 없는 테마는 빈 화면이 되니 뺀다. */
export const THEMES = (themes as Theme[])
  .map((theme) => ({ theme, goods: themeGoods(theme, THEME_POOL) }))
  .filter((t) => t.goods.length > 0);

export const findTheme = (slug: string) => THEMES.find((t) => t.theme.slug === slug);
