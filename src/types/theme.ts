export interface Theme {
  slug: string;
  name: string;
  /** 상품명에 이 말이 들어 있으면 그 테마 상품이다. 공식몰 상품명은 시리즈명으로 시작한다. */
  keywords: string[];
  /** 대표 사진으로 쓸 상품 id. 치이카와·하치와레·우사기가 함께 크게 나온 상품을 골라 둔다. */
  cover?: string;
}
