import Link from 'next/link';

interface GoodsTabsProps { current: 'new' | 'themes' }

const TABS = [
  { key: 'new', href: '/goods', label: '신상' },
  { key: 'themes', href: '/goods/themes', label: '인기 테마' },
] as const;

export function GoodsTabs({ current }: GoodsTabsProps) {
  return (
    <nav className="chips goods-tabs" aria-label="굿즈 보기">
      {TABS.map((t) => (
        <Link key={t.key} href={t.href} className="chip" aria-current={t.key === current ? 'page' : undefined}>
          {t.label}
        </Link>
      ))}
    </nav>
  );
}
