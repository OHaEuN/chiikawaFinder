import { test } from 'node:test';
import assert from 'node:assert/strict';
import { inTheme, themeCover, themeGoods, themeSections } from './themes.ts';
import type { GoodsSummary } from '../types/goods.ts';

const clinic = { slug: 'clinic', name: '치이카와 클리닉', keywords: ['ちいかわクリニック'] };
const item = (id: string, name: string, extra: Partial<GoodsSummary> = {}): GoodsSummary => ({
  id, name, brand: '치이카와 마켓', category: '기타', releaseDate: '2026-01-01', price: '1,100엔',
  country: 'JP', characters: [], image: 'https://img', ...extra,
});

test('상품명에 시리즈명이 들어 있으면 그 테마로 본다', () => {
  assert.equal(inTheme('【予約】ちいかわ ちいかわクリニック マスコット', clinic), true);
  assert.equal(inTheme('ちいかわパーク ポーチ', clinic), false);
});

test('테마 상품은 발매일 최신순으로 모인다', () => {
  const list = [
    item('a', 'ちいかわクリニック A', { releaseDate: '2025-01-01' }),
    item('b', 'ちいかわパーク B'),
    item('c', 'ちいかわクリニック C', { releaseDate: '2026-11-01' }),
  ];
  assert.deepEqual(themeGoods(clinic, list).map((g) => g.id), ['c', 'a']);
});

test('판매 중·발매 예정·품절로 나눈다', () => {
  const sections = themeSections(
    [
      item('a', 'x', { available: true, price: '330엔' }),
      item('b', 'x', { available: false, price: '5,500엔' }),
      item('c', 'x', { available: false, releaseDate: '2027-04-01', price: '가격 미정' }),
    ],
    '2026-12-10',
  );
  assert.deepEqual(sections.get('available')!.map((g) => g.id), ['a']);
  assert.deepEqual(sections.get('soldout')!.map((g) => g.id), ['b']);
  assert.deepEqual(sections.get('upcoming')!.map((g) => g.id), ['c']);
});

test('대표 사진은 지정한 상품, 없으면 세 캐릭터가 함께 나온 상품이다', () => {
  const list = [item('a', 'x'), item('b', 'x', { characters: ['chiikawa', 'hachiware', 'usagi'] }), item('c', 'x')];
  assert.equal(themeCover({ ...clinic, cover: 'c' }, list)?.id, 'c');
  assert.equal(themeCover(clinic, list)?.id, 'b');
  assert.equal(themeCover({ ...clinic, cover: 'gone' }, list)?.id, 'b');
});
