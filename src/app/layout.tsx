import type { Metadata, Viewport } from 'next';
import Link from 'next/link';
import { SiteHeader } from '@/components/SiteHeader';
import { asset } from '@/lib/asset';
import { Analytics } from '@/components/Analytics';
import './fonts.css';
import './globals.css';

/*
 * 글씨체는 저장소에 넣어 둔 것을 쓴다(src/app/fonts.css, public/fonts). 만드는 법은 scripts/fonts.mjs.
 * 한글은 글자 범위별 조각으로 나뉘어 있어, 브라우저가 화면에 실제로 쓰인 글자의 조각만 가져온다.
 * 미리 받기(preload)는 하지 않는다. 조각을 전부 받느라 2MB 가 넘는다.
 */
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://chiikawa-finder.vercel.app/';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  // 홈 제목은 '치이카와 굿즈'로 찾는 사람이 검색 결과에서 바로 알아보게 사이트 이름 뒤에 하는 일을 붙인다.
  title: { default: '치이카와 파인더 - 치이카와 굿즈 신상 · 품절 · 재입고, 팝업스토어 지도', template: '%s | 치이카와 파인더' },
  description:
    '치이카와 굿즈 정보를 한곳에 모은 사이트. 치이카와 마켓 공식몰을 매일 확인해 신상과 품절, 재입고를 모으고, 일본어 상품명을 한국어로 바꿔 원화 가격과 함께 보여 줍니다. 팝업스토어와 매장은 지도로 찾아볼 수 있습니다.',
  // 제목과 설명은 페이지마다 쓰는 값을 그대로 물려받는다.
  openGraph: {
    type: 'website',
    siteName: '치이카와 파인더',
    locale: 'ko_KR',
    url: './',
    images: [{ url: './og.png', width: 1200, height: 630, alt: '치이카와 파인더' }],
  },
  twitter: {
    card: 'summary_large_image',
    images: ['./og.png'],
  },
  // 매일 변화를 구독할 수 있게 피드 주소를 머리말에 알린다. 리더가 사이트 주소만으로 찾아낸다.
  // 상대 주소로 두면 페이지마다 /goods/feed.xml 처럼 그 경로 밑으로 풀리므로 절대 주소로 고정한다.
  alternates: { types: { 'application/atom+xml': new URL('feed.xml', SITE_URL).toString() } },
  /*
   * 검색엔진 소유 확인. 값은 Vercel 환경변수로 넣고 재배포하면 머리말에 박힌다.
   * 루트 도메인이라 파일 업로드 방식도 되지만, 토큰을 저장소에 커밋하지 않으려고 이쪽을 쓴다.
   */
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION,
    other: process.env.NEXT_PUBLIC_NAVER_VERIFICATION
      ? { 'naver-site-verification': process.env.NEXT_PUBLIC_NAVER_VERIFICATION }
      : {},
  },
  icons: {
    icon: [
      { url: asset('/favicon.ico'), sizes: '48x48' },
      { url: asset('/icon-192.png'), type: 'image/png', sizes: '192x192' },
    ],
    apple: asset('/apple-icon.png'),
  },
};

/** 커서 그림 주소. CSS 에서는 배포 경로를 알 수 없어 여기서 변수로 내려 준다. */
const CURSOR_KEYS = ['chiikawa', 'hachiware', 'usagi'] as const;
const cursorVars = Object.fromEntries(
  CURSOR_KEYS.flatMap((key) => [
    [`--cursor-${key}-idle`, `url('${asset(`/cursor/${key}.png`)}')`],
    [`--cursor-${key}-hover`, `url('${asset(`/cursor/${key}-hover.png`)}')`],
  ]),
) as React.CSSProperties;

export const viewport: Viewport = { themeColor: '#fdfcfb', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko" style={cursorVars}>
      <body>
        <SiteHeader />
        <main className="container page">{children}</main>
        <footer className="container site-footer">
          <p>
            <Link href="/about">소개 · 운영 원칙</Link> · <a href={asset('/feed.xml')}>변화 피드</a> ·{' '}
            <a href="https://github.com/OHaEuN/chiikawaFinder" target="_blank" rel="noopener noreferrer">GitHub</a>
          </p>
          <p>비공식 팬 사이트입니다. 나가노 작가, 치이카와 마켓, 대원미디어와 관계가 없습니다. 공식몰을 매일 06:00(KST) 한 번 확인합니다.</p>
        </footer>
        <Analytics />
      </body>
    </html>
  );
}
