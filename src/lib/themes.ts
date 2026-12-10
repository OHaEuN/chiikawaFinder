import type { GoodsSummary } from '@/types/goods';
import type { Theme } from '@/types/theme';
import { stockState, type StockState } from './stock.ts';

const TRIO = ['chiikawa', 'hachiware', 'usagi'];

export const inTheme = (name: string, theme: Theme) => theme.keywords.some((k) => name.includes(k));

export const themeGoods = <T extends GoodsSummary>(theme: Theme, list: T[]) =>
  list.filter((g) => inTheme(g.name, theme)).sort((a, b) => b.releaseDate.localeCompare(a.releaseDate));

/** 지정한 대표 상품, 없으면 세 캐릭터가 함께 태그된 상품, 그것도 없으면 사진이 있는 첫 상품. */
export const themeCover = (theme: Theme, goods: GoodsSummary[]) =>
  goods.find((g) => g.id === theme.cover && g.image) ??
  goods.find((g) => g.image && TRIO.every((s) => g.characters.includes(s))) ??
  goods.find((g) => g.image);

export const SECTION_ORDER: StockState[] = ['available', 'upcoming', 'soldout', 'unknown'];

export const SECTION_TITLE: Record<StockState, string> = {
  available: '공식몰에서 지금 판매 중',
  upcoming: '발매 예정',
  soldout: '품절',
  unknown: '판매 상태 모름',
};

/** 공식몰 판매 상태별로 나눈다. 순서는 SECTION_ORDER 를 따른다. */
export function themeSections(goods: GoodsSummary[], today?: string) {
  const sections = new Map<StockState, GoodsSummary[]>(SECTION_ORDER.map((s) => [s, []]));
  goods.forEach((g) => sections.get(stockState(g, today))!.push(g));
  return sections;
}
