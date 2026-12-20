/**
 * 한국 날짜로 오늘(YYYY-MM-DD).
 *
 * toISOString 은 UTC 라 한국 오전 9시 전에는 어제 날짜가 나온다.
 * 매일 스크랩은 한국 아침에 돌아서, UTC 로 세면 그날 변화가 전날로 들어가 전날 기록을 덮어썼다.
 */
export const todayKst = (now: Date = new Date()): string =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul' }).format(now);
