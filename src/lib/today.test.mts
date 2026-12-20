import { test } from 'node:test';
import assert from 'node:assert/strict';
import { todayKst } from './today.ts';

test('한국 오전 9시 전에도 한국 날짜를 준다', () => {
  // 2026-12-19 23:40 UTC = 2026-12-20 08:40 KST
  assert.equal(todayKst(new Date('2026-12-19T23:40:00Z')), '2026-12-20');
});

test('한국 자정 직전은 그날이다', () => {
  assert.equal(todayKst(new Date('2026-12-20T14:59:00Z')), '2026-12-20');
});
