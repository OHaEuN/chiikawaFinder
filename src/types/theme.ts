import type { GoodsSummary } from './goods';

export interface Theme {
  slug: string;
  name: string;
  /** 상품명에 이 말이 들어 있으면 그 테마 상품이다. 공식몰 상품명은 시리즈명으로 시작한다. */
  keywords: string[];
}

/** 최근 6개월 밖의 테마 상품은 상세 페이지가 없어 공식몰로 바로 보낸다. */
export interface ThemeGoods extends GoodsSummary {
  buyUrl: string;
  archived: boolean;
}
