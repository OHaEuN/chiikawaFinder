import type { Metadata } from 'next';
import Link from 'next/link';
import { HISTORY, THEMES } from '@/lib/data';
import { SafeImage } from '@/components/SafeImage';
import { stockState } from '@/lib/stock';
import { themeCover } from '@/lib/themes';
import { GoodsTabs } from '@/components/GoodsTabs';

export const metadata: Metadata = {
  title: '치이카와 인기 테마 굿즈',
  description: '마지카루 치이카와, 치이카와 클리닉 같은 인기 테마의 공식몰 상품을 테마별로 모았습니다. 가격과 지금 판매 중인지, 품절인지를 함께 봅니다.',
};

export default function ThemesPage() {
  return (
    <>
      <GoodsTabs current="themes" />
      <div className="page-head">
        <h1>인기 테마 굿즈</h1>
        <p>
          인기 테마의 공식몰 상품을 발매 시기와 상관없이 모았습니다. 판매 상태는 공식몰을 {HISTORY.updatedAt} 06:00(KST)에 확인한 기준입니다.
        </p>
      </div>
      <div className="grid">
        {THEMES.map(({ theme, goods }) => {
          const onSale = goods.filter((g) => stockState(g) === 'available').length;
          const cover = themeCover(theme, goods);
          return (
            <Link key={theme.slug} href={`/goods/themes/${theme.slug}`} className="card">
              <div className="card-media contain">
                <SafeImage src={cover?.image} alt={theme.name} fallback="🎁" seed={theme.slug} width={300} />
              </div>
              <div className="card-body">
                <div className="card-title">{theme.name}</div>
                <div className="card-sub">{goods.length.toLocaleString("ko-KR")}개 · 판매 중 {onSale}</div>
              </div>
            </Link>
          );
        })}
      </div>
    </>
  );
}
