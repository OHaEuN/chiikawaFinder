import Link from 'next/link';
import type { GoodsSummary } from '@/types/goods';
import { SafeImage } from './SafeImage';
import { HoverZoom } from './HoverZoom';
import { Tag } from './Tag';
import { COUNTRY_LABEL, shortDate } from '@/lib/labels';
import { STOCK_LABEL, stockState } from '@/lib/stock';
import { koreanName } from '@/lib/goods-name';

interface GoodsCardProps {
  goods: GoodsSummary;
  /** 상세 페이지가 없는 상품은 공식몰 주소를 받아 바로 보낸다. */
  externalHref?: string;
}

export function GoodsCard({ goods, externalHref }: GoodsCardProps) {
  const state = stockState(goods);
  const stockLabel = STOCK_LABEL[state];
  const name = koreanName(goods.name);
  const body = (
    <>
      <HoverZoom as="div" className={`card-media contain${state === 'soldout' ? ' soldout' : ''}`} src={goods.image} alt={name}>
        <SafeImage src={goods.image} alt={name} fallback="🎁" seed={goods.id} width={200} />
        <span className="card-badge"><Tag tone={goods.country === 'KR' ? 'pink' : 'blue'}>{COUNTRY_LABEL[goods.country]}</Tag></span>
        {stockLabel && <span className={`stock-mark stock-${state}`}>{stockLabel}</span>}
      </HoverZoom>
      <div className="card-body">
        <div className="card-sub">{goods.collab ?? goods.brand} · {shortDate(goods.releaseDate)}</div>
        <div className="card-title">{name}</div>
        <div className="card-price">{goods.price}</div>
      </div>
    </>
  );
  return externalHref ? (
    <a href={externalHref} className="card" target="_blank" rel="noopener noreferrer">{body}</a>
  ) : (
    <Link href={`/goods/${goods.id}`} className="card">{body}</Link>
  );
}
