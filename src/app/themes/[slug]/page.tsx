import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { HISTORY, THEMES, findTheme, yenPrice } from '@/lib/data';
import { SECTION_ORDER, SECTION_TITLE, themeSections } from '@/lib/themes';
import { GoodsCard } from '@/components/GoodsCard';

interface PageProps { params: Promise<{ slug: string }> }

export const generateStaticParams = () => THEMES.map(({ theme }) => ({ slug: theme.slug }));

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const found = findTheme((await params).slug);
  if (!found) return {};
  return {
    title: `${found.theme.name} 굿즈 전체`,
    description: `${found.theme.name} 공식몰 상품 ${found.goods.length}개를 가격, 판매 중·품절 여부와 함께 모았습니다.`,
  };
}

const yen = (n: number) => `${n.toLocaleString('ko-KR')}엔`;

export default async function ThemePage({ params }: PageProps) {
  const found = findTheme((await params).slug);
  if (!found) notFound();
  const { theme, goods } = found;
  const sections = themeSections(goods);
  const prices = goods.map((g) => yenPrice(g.price)).filter((v): v is number => v !== null);

  return (
    <>
      <div className="page-head">
        <p><Link href="/themes">← 테마별 굿즈</Link></p>
        <h1>{theme.name}</h1>
        <p>
          공식몰 상품 {goods.length.toLocaleString('ko-KR')}개
          {prices.length > 0 && <>, 가격 {yen(Math.min(...prices))} ~ {yen(Math.max(...prices))}</>}.
          판매 상태는 {HISTORY.updatedAt} 06:00(KST)에 공식몰을 확인한 기준입니다.
        </p>
        <p className="muted">
          {SECTION_ORDER.filter((s) => sections.get(s)!.length > 0)
            .map((s) => `${SECTION_TITLE[s]} ${sections.get(s)!.length}`)
            .join(' · ')}
        </p>
      </div>
      {SECTION_ORDER.map((state) => {
        const list = sections.get(state)!;
        if (list.length === 0) return null;
        return (
          <section key={state} style={{ marginBottom: 32 }}>
            <h2>{SECTION_TITLE[state]} <span className="muted">{list.length}</span></h2>
            <div className="grid">
              {list.map((g) => <GoodsCard key={g.id} goods={g} externalHref={g.archived ? g.buyUrl : undefined} />)}
            </div>
          </section>
        );
      })}
    </>
  );
}
