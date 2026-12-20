import type { Place } from '@/types/place';
import { todayKst } from './today.ts';

/** 클라이언트 화면도 쓰므로 데이터 파일을 불러오지 않는 곳에 둔다. data.ts 를 끌어오면 굿즈 JSON 이 번들에 실린다. */
export const isOngoing = (place: Place, today = todayKst()) =>
  !place.period || !place.period.end || place.period.end >= today;
