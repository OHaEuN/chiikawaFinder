import type { Theme, ThemeGoods } from '@/types/theme';
import { stockState, type StockState } from './stock.ts';

export const inTheme = (name: string, theme: Theme) => theme.keywords.some((k) => name.includes(k));

export const themeGoods = (theme: Theme, list: ThemeGoods[]) =>
  list.filter((g) => inTheme(g.name, theme)).sort((a, b) => b.releaseDate.localeCompare(a.releaseDate));

export const SECTION_ORDER: StockState[] = ['available', 'upcoming', 'soldout', 'unknown'];

export const SECTION_TITLE: Record<StockState, string> = {
  available: '공식몰에서 지금 판매 중',
  upcoming: '발매 예정',
  soldout: '품절',
  unknown: '판매 상태 모름',
};

/** 공식몰 판매 상태별로 나눈다. 순서는 SECTION_ORDER 를 따른다. */
export function themeSections(goods: ThemeGoods[], today?: string) {
  const sections = new Map<StockState, ThemeGoods[]>(SECTION_ORDER.map((s) => [s, []]));
  goods.forEach((g) => sections.get(stockState(g, today))!.push(g));
  return sections;
}
