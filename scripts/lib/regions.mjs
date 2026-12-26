/**
 * scripts/lib/regions.mjs
 * 전국 확장을 위한 표준 시/도 지역 코드 및 표시명 정의
 */

export const REGION_CATALOG = {
  gangwon: { code: 'gangwon', labelKo: '강원', labelEn: 'Gangwon', center: [37.75, 128.42], zoom: 9 },
  gyeongbuk: { code: 'gyeongbuk', labelKo: '경북', labelEn: 'Gyeongbuk', center: [36.55, 128.85], zoom: 9 },
  gyeongnam: { code: 'gyeongnam', labelKo: '경남', labelEn: 'Gyeongnam', center: [35.46, 128.21], zoom: 9 },
  jeju: { code: 'jeju', labelKo: '제주', labelEn: 'Jeju', center: [33.38, 126.55], zoom: 10 },
  busan: { code: 'busan', labelKo: '부산', labelEn: 'Busan', labelZh: '釜山', center: [35.145, 129.10], zoom: 11 },
  seoul: { code: 'seoul', labelKo: '서울', labelEn: 'Seoul', center: [37.56, 126.99], zoom: 11 },
  chungbuk: { code: 'chungbuk', labelKo: '충북', labelEn: 'Chungbuk', center: [36.75, 127.8], zoom: 9 },
  jeonbuk: { code: 'jeonbuk', labelKo: '전북', labelEn: 'Jeonbuk', center: [35.82, 127.15], zoom: 9 },
  jeonnam: { code: 'jeonnam', labelKo: '전남', labelEn: 'Jeonnam', center: [34.86, 126.99], zoom: 9 },
  gyeonggi: { code: 'gyeonggi', labelKo: '경기', labelEn: 'Gyeonggi', center: [37.55, 127.25], zoom: 9 },
};

export function normalizeRegionCode(rawRegion) {
  const s = String(rawRegion || '').trim().toLowerCase();
  if (REGION_CATALOG[s]) return s;
  if (s.includes('강원') || s.includes('gangwon')) return 'gangwon';
  if (s.includes('경북') || s.includes('경상북') || s.includes('gyeongbuk')) return 'gyeongbuk';
  if (s.includes('경남') || s.includes('경상남') || s.includes('gyeongnam')) return 'gyeongnam';
  if (s.includes('제주') || s.includes('jeju')) return 'jeju';
  if (s.includes('부산') || s.includes('busan')) return 'busan';
  if (s.includes('서울') || s.includes('seoul')) return 'seoul';
  if (s.includes('충북') || s.includes('충청북') || s.includes('chungbuk')) return 'chungbuk';
  if (s.includes('전북') || s.includes('전라북') || s.includes('jeonbuk')) return 'jeonbuk';
  if (s.includes('전남') || s.includes('전라남') || s.includes('jeonnam')) return 'jeonnam';
  if (s.includes('경기') || s.includes('gyeonggi')) return 'gyeonggi';
  return 'gangwon';
}

export function getRegionMeta(code) {
  return REGION_CATALOG[code] || { code, labelKo: code, labelEn: code, center: [37.75, 128.42], zoom: 9 };
}
