/**
 * 강원도 바운딩 박스 및 지리/기상청 격자 변환 유틸리티
 * 전국 확장이 가능하도록 지역 추론과 좌표 계산을 일반화한다.
 */

export const GANGWON_BBOX = {
  minX: 127.1,
  maxX: 129.4,
  minY: 37.0,
  maxY: 38.6,
};

const EARTH_RADIUS_KM = 6371;

function toRad(deg) {
  return (deg * Math.PI) / 180;
}

/**
 * 두 위경도 좌표 간 직선 거리(km)를 Haversine 공식으로 계산한다.
 */
export function haversineKm(lat1, lng1, lat2, lng2) {
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return EARTH_RADIUS_KM * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/**
 * 위경도(WGS84)를 기상청 단기예보 격자 좌표(nx, ny)로 변환한다.
 * 기상청 공식 Lambert Conformal Conic 투영 계수 사용.
 */
export function latLngToKmaGrid(lat, lng) {
  const RE = 6371.00877;
  const GRID = 5.0;
  const SLAT1 = 30.0;
  const SLAT2 = 60.0;
  const OLON = 126.0;
  const OLAT = 38.0;
  const XO = 43;
  const YO = 136;

  const DEGRAD = Math.PI / 180.0;
  const re = RE / GRID;
  const slat1 = SLAT1 * DEGRAD;
  const slat2 = SLAT2 * DEGRAD;
  const olon = OLON * DEGRAD;
  const olat = OLAT * DEGRAD;

  let sn = Math.tan(Math.PI * 0.25 + slat2 * 0.5) / Math.tan(Math.PI * 0.25 + slat1 * 0.5);
  sn = Math.log(Math.cos(slat1) / Math.cos(slat2)) / Math.log(sn);

  let sf = Math.tan(Math.PI * 0.25 + slat1 * 0.5);
  sf = (Math.pow(sf, sn) * Math.cos(slat1)) / sn;

  let ro = Math.tan(Math.PI * 0.25 + olat * 0.5);
  ro = (re * sf) / Math.pow(ro, sn);

  let ra = Math.tan(Math.PI * 0.25 + lat * DEGRAD * 0.5);
  ra = (re * sf) / Math.pow(ra, sn);

  let theta = lng * DEGRAD - olon;
  if (theta > Math.PI) theta -= 2.0 * Math.PI;
  if (theta < -Math.PI) theta += 2.0 * Math.PI;
  theta *= sn;

  const nx = Math.floor(ra * Math.sin(theta) + XO + 0.5);
  const ny = Math.floor(ro - ra * Math.cos(theta) + YO + 0.5);

  return { nx, ny };
}

/**
 * 영문/한글 문자열을 URL 안전한 슬러그로 변환한다.
 */
export function toSlug(input, fallbackPrefix = 'cam') {
  const cleaned = String(input || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 64);

  if (cleaned) return cleaned;

  // 한글만 있는 경우 짧은 해시 슬러그 생성
  let hash = 0;
  const raw = String(input || '');
  for (let i = 0; i < raw.length; i += 1) {
    hash = (hash * 31 + raw.charCodeAt(i)) >>> 0;
  }
  return `${fallbackPrefix}-${hash.toString(36)}`;
}

const GANGWON_CITY_CENTERS = [
  { region: '강원도 춘천시', regionEn: 'Chuncheon, Gangwon', lat: 37.8813, lng: 127.7298 },
  { region: '강원도 원주시', regionEn: 'Wonju, Gangwon', lat: 37.3422, lng: 127.9202 },
  { region: '강원도 강릉시', regionEn: 'Gangneung, Gangwon', lat: 37.7519, lng: 128.8761 },
  { region: '강원도 동해시', regionEn: 'Donghae, Gangwon', lat: 37.5247, lng: 129.1143 },
  { region: '강원도 태백시', regionEn: 'Taebaek, Gangwon', lat: 37.1641, lng: 128.9856 },
  { region: '강원도 속초시', regionEn: 'Sokcho, Gangwon', lat: 38.207, lng: 128.5918 },
  { region: '강원도 삼척시', regionEn: 'Samcheok, Gangwon', lat: 37.4499, lng: 129.1653 },
  { region: '강원도 홍천군', regionEn: 'Hongcheon, Gangwon', lat: 37.697, lng: 127.8887 },
  { region: '강원도 횡성군', regionEn: 'Hoengseong, Gangwon', lat: 37.4918, lng: 127.985 },
  { region: '강원도 영월군', regionEn: 'Yeongwol, Gangwon', lat: 37.1837, lng: 128.4618 },
  { region: '강원도 평창군', regionEn: 'Pyeongchang, Gangwon', lat: 37.3705, lng: 128.3906 },
  { region: '강원도 정선군', regionEn: 'Jeongseon, Gangwon', lat: 37.3806, lng: 128.6608 },
  { region: '강원도 철원군', regionEn: 'Cheorwon, Gangwon', lat: 38.1466, lng: 127.3133 },
  { region: '강원도 화천군', regionEn: 'Hwacheon, Gangwon', lat: 38.1062, lng: 127.7082 },
  { region: '강원도 양구군', regionEn: 'Yanggu, Gangwon', lat: 38.1099, lng: 127.9899 },
  { region: '강원도 인제군', regionEn: 'Inje, Gangwon', lat: 38.0697, lng: 128.1704 },
  { region: '강원도 고성군', regionEn: 'Goseong, Gangwon', lat: 38.3806, lng: 128.4678 },
  { region: '강원도 양양군', regionEn: 'Yangyang, Gangwon', lat: 38.0754, lng: 128.6189 },
];

/**
 * ITS API 응답처럼 행정구역이 누락된 좌표에 가장 가까운 강원도 시/군을 추론한다.
 */
export function inferGangwonRegion(lat, lng) {
  let nearest = GANGWON_CITY_CENTERS[0];
  let bestDist = Infinity;
  for (const city of GANGWON_CITY_CENTERS) {
    const dist = haversineKm(lat, lng, city.lat, city.lng);
    if (dist < bestDist) {
      bestDist = dist;
      nearest = city;
    }
  }
  return { region: nearest.region, regionEn: nearest.regionEn };
}

/**
 * 카메라 목록에서 대상 카메라 기준 가장 가까운 N개 카메라(거리 km 포함)를 반환한다.
 */
export function findNearestCameras(target, allCameras, count = 4) {
  return allCameras
    .filter((cam) => cam.id !== target.id)
    .map((cam) => ({
      ...cam,
      distanceKm: Number(haversineKm(target.lat, target.lng, cam.lat, cam.lng).toFixed(1)),
    }))
    .sort((a, b) => a.distanceKm - b.distanceKm)
    .slice(0, count);
}
