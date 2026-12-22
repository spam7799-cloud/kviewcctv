#!/usr/bin/env node
/**
 * scripts/generate-cartoon-map.mjs
 *
 * Leaflet Web Mercator(EPSG:3857) 좌표계에 정확히 정렬된
 * 귀여운 파스텔·카툰 일러스트 스타일의 강원도 지도 SVG를 생성한다.
 * - 출력: src/assets/gangwon-cartoon-map.svg
 * - 커버 범위: lat 36.65 ~ 38.95, lng 126.25 ~ 130.35 (강원도 37.0~38.6, 127.0~129.5 중심 여유 패딩)
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_PATH = path.resolve(__dirname, '..', 'src', 'assets', 'gangwon-cartoon-map.svg');
const NIGHT_OUT_PATH = path.resolve(__dirname, '..', 'src', 'assets', 'gangwon-cartoon-map-night.svg');

export const CARTOON_BOUNDS = {
  south: 32.0,
  north: 40.5,
  west: 123.5,
  east: 132.5,
};

const WIDTH = 2800;
const HEIGHT = 3200;

function mercY(lat) {
  const rad = (lat * Math.PI) / 180;
  return Math.log(Math.tan(Math.PI / 4 + rad / 2));
}

const MIN_Y = mercY(CARTOON_BOUNDS.south);
const MAX_Y = mercY(CARTOON_BOUNDS.north);

function project(lat, lng) {
  const x = ((lng - CARTOON_BOUNDS.west) / (CARTOON_BOUNDS.east - CARTOON_BOUNDS.west)) * WIDTH;
  const y = ((MAX_Y - mercY(lat)) / (MAX_Y - MIN_Y)) * HEIGHT;
  return [Number(x.toFixed(1)), Number(y.toFixed(1))];
}

/**
 * 좌표 배열을 부드러운 Catmull-Rom -> Cubic Bezier SVG 경로로 변환한다.
 */
function smoothPath(coords, closed = false, tension = 0.28) {
  const pts = coords.map(([lat, lng]) => project(lat, lng));
  if (pts.length < 2) return '';

  const n = pts.length;
  let d = `M ${pts[0][0]} ${pts[0][1]}`;

  for (let i = 0; i < (closed ? n : n - 1); i += 1) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const p3 = pts[(i + 2) % n];

    const cp1x = p1[0] + (p2[0] - p0[0]) * tension;
    const cp1y = p1[1] + (p2[1] - p0[1]) * tension;
    const cp2x = p2[0] - (p3[0] - p1[0]) * tension;
    const cp2y = p2[1] - (p3[1] - p1[1]) * tension;

    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2[0]} ${p2[1]}`;
  }
  if (closed) d += ' Z';
  return d;
}

/**
 * 귀여운 눈 덮인 카툰 산 일러스트 SVG 그룹
 */
function cuteMountain(lat, lng, scale = 1, tint = '#8ec5a3') {
  const [x, y] = project(lat, lng);
  return `
  <g transform="translate(${x}, ${y}) scale(${scale})">
    <ellipse cx="0" cy="24" rx="42" ry="11" fill="#d9e5d6" opacity="0.65" />
    <!-- 뒤편 작은 봉우리 -->
    <path d="M -38 22 Q -22 -14 -12 -14 Q -2 -14 14 22 Z" fill="#a8d5ba" stroke="#6fa388" stroke-width="2.5" stroke-linejoin="round" />
    <path d="M -21 0 Q -16 -14 -12 -14 Q -8 -14 -3 0 Q -8 4 -12 0 Q -16 4 -21 0 Z" fill="#ffffff" />
    <!-- 메인 눈 덮인 봉우리 -->
    <path d="M -24 24 Q 0 -36 12 -36 Q 24 -36 46 24 Z" fill="${tint}" stroke="#5f9379" stroke-width="2.8" stroke-linejoin="round" />
    <path d="M -4 -8 Q 5 -36 12 -36 Q 19 -36 28 -8 Q 21 -2 15 -7 Q 10 -1 4 -7 Q 0 -2 -4 -8 Z" fill="#ffffff" />
    <circle cx="8" cy="-19" r="2.2" fill="#e0f2fe" />
  </g>`;
}

/**
 * 귀여운 침엽수(전나무/스키장 나무) 클러스터
 */
function cutePine(lat, lng, scale = 1) {
  const [x, y] = project(lat, lng);
  return `
  <g transform="translate(${x}, ${y}) scale(${scale})">
    <ellipse cx="0" cy="18" rx="13" ry="4.5" fill="#cbd5c0" opacity="0.6" />
    <rect x="-2.8" y="8" width="5.6" height="10" rx="2.5" fill="#b08968" />
    <path d="M -14 10 Q 0 -10 14 10 Z" fill="#74b88d" stroke="#538f6a" stroke-width="1.8" stroke-linejoin="round" />
    <path d="M -11 1 Q 0 -17 11 1 Z" fill="#89cc9f" stroke="#538f6a" stroke-width="1.8" stroke-linejoin="round" />
    <path d="M -7 -7 Q 0 -22 7 -7 Z" fill="#a4dcb7" stroke="#538f6a" stroke-width="1.6" stroke-linejoin="round" />
    <path d="M -4 -12 Q 0 -21 4 -12 Q 0 -10 -4 -12 Z" fill="#ffffff" />
  </g>`;
}

/**
 * 아기자기한 눈송이 데코
 */
function cuteSnowflake(lat, lng, scale = 1) {
  const [x, y] = project(lat, lng);
  return `
  <g transform="translate(${x}, ${y}) scale(${scale})" stroke="#7dd3fc" stroke-width="2.4" stroke-linecap="round" opacity="0.88">
    <line x1="-9" y1="0" x2="9" y2="0" />
    <line x1="0" y1="-9" x2="0" y2="9" />
    <line x1="-6.4" y1="-6.4" x2="6.4" y2="6.4" />
    <line x1="-6.4" y1="6.4" x2="6.4" y2="-6.4" />
    <circle cx="0" cy="0" r="2.2" fill="#ffffff" stroke="none" />
  </g>`;
}

/**
 * 파스텔 동해 물결 곡선
 */
function cuteWave(lat, lng, scale = 1) {
  const [x, y] = project(lat, lng);
  return `
  <g transform="translate(${x}, ${y}) scale(${scale})" fill="none" stroke="#ffffff" stroke-width="3.2" stroke-linecap="round" opacity="0.72">
    <path d="M -32 0 Q -20 -9 -8 0 T 16 0 T 40 0" />
    <path d="M -18 11 Q -8 5 2 11 T 22 11" opacity="0.6" stroke-width="2.4" />
  </g>`;
}

/**
 * 귀여운 파스텔 돛단배 (동해 장식)
 */
function cuteBoat(lat, lng, scale = 1) {
  const [x, y] = project(lat, lng);
  return `
  <g transform="translate(${x}, ${y}) scale(${scale})">
    <path d="M -18 8 Q 0 18 18 8 L 13 15 Q 0 21 -13 15 Z" fill="#f9a8d4" stroke="#db2777" stroke-width="1.8" stroke-linejoin="round" />
    <path d="M 0 8 L 0 -16 L 14 4 Z" fill="#ffffff" stroke="#64748b" stroke-width="1.5" stroke-linejoin="round" />
    <path d="M -2 6 L -2 -12 L -13 4 Z" fill="#fef08a" stroke="#ca8a04" stroke-width="1.5" stroke-linejoin="round" />
    <path d="M -22 18 Q -10 14 0 18 T 22 18" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" opacity="0.8" />
  </g>`;
}

/**
 * 부드러운 파스텔 지역 라벨
 */
function cuteLabel(lat, lng, text, size = 20, color = '#64748b') {
  const [x, y] = project(lat, lng);
  return `
  <text x="${x}" y="${y}" text-anchor="middle" font-family="'Pretendard', -apple-system, 'Noto Sans KR', sans-serif" font-size="${size}" font-weight="700" fill="${color}" stroke="#ffffff" stroke-width="5" paint-order="stroke" stroke-linejoin="round" opacity="0.88">${text}</text>`;
}

// 대한민국 한반도 전체 둥글둥글한 카툰 해안선 (북단 DMZ -> 동해안 -> 남해안 -> 서해안)
const MAINLAND_COORDS = [
  [38.58, 128.39], // 고성 북단
  [38.38, 128.51], // 고성 간성
  [38.20, 128.61], // 속초 해변
  [38.10, 128.64], // 양양 낙산
  [38.01, 128.74], // 하조대·서피비치
  [37.89, 128.84], // 주문진
  [37.78, 128.95], // 강릉 경포·안목
  [37.68, 129.05], // 정동진
  [37.54, 129.13], // 동해 묵호
  [37.46, 129.18], // 추암·삼척
  [37.31, 129.27], // 삼척 근덕
  [37.14, 129.37], // 울진 북
  [36.70, 129.45], // 울진·영덕
  [36.32, 129.38], // 영덕 남
  [36.04, 129.55], // 포항 호미곶
  [35.54, 129.43], // 울산
  [35.16, 129.16], // 부산 해운대
  [35.04, 128.90], // 부산 가덕도
  [34.86, 128.43], // 통영·거제
  [34.74, 127.74], // 여수
  [34.58, 127.25], // 고흥
  [34.36, 126.60], // 해남 땅끝
  [34.78, 126.35], // 목포
  [35.38, 126.42], // 영광·고창
  [35.72, 126.52], // 부안 변산
  [36.02, 126.68], // 군산·서천
  [36.42, 126.46], // 보령
  [36.78, 126.15], // 태안 안면도
  [37.02, 126.58], // 당진·아산만
  [37.46, 126.60], // 인천
  [37.75, 126.48], // 강화
  [37.92, 126.75], // 파주·임진각
  [38.22, 127.14], // 철원
  [38.30, 127.60], // 화천 북
  [38.34, 128.05], // 양구 북
];

// 제주도 카툰 실루엣
const JEJU_COORDS = [
  [33.54, 126.53], // 제주시 북
  [33.52, 126.80], // 구좌
  [33.42, 126.93], // 성산
  [33.27, 126.78], // 표선
  [33.22, 126.55], // 서귀포
  [33.23, 126.27], // 대정·모슬포
  [33.35, 126.17], // 한경·협재
  [33.48, 126.32], // 애월
];

// 울릉도 카툰 실루엣
const ULLEUNG_COORDS = [
  [37.54, 130.85],
  [37.51, 130.92],
  [37.46, 130.89],
  [37.47, 130.80],
  [37.52, 130.79],
];

// 강원특별자치도(강원도) 실제 경계 기반 둥글둥글한 카툰 실루엣
const GANGWON_COORDS = [
  [38.33, 127.14], // 철원 서북
  [38.28, 127.55], // 철원·화천 북
  [38.30, 127.98], // 양구 북
  [38.44, 128.28], // 고성 금강산 방면
  [38.55, 128.40], // 고성 해안 북단
  [38.38, 128.51], // 고성
  [38.20, 128.61], // 속초
  [38.10, 128.64], // 양양 낙산
  [38.01, 128.74], // 하조대
  [37.89, 128.84], // 주문진
  [37.78, 128.95], // 강릉
  [37.68, 129.05], // 정동진
  [37.54, 129.13], // 동해
  [37.45, 129.19], // 삼척
  [37.24, 129.30], // 삼척 남단
  [37.06, 129.18], // 태백 동남
  [37.05, 128.86], // 태백산 남단
  [37.11, 128.44], // 영월 남
  [37.19, 128.08], // 영월·원주 경계
  [37.21, 127.78], // 원주 남서
  [37.41, 127.68], // 원주·횡성 서
  [37.62, 127.56], // 홍천 서
  [37.81, 127.54], // 춘천 강촌 서
  [38.04, 127.50], // 화천 서
  [38.18, 127.20], // 철원 서
];

// 겨울 설경 고원 지대 (백두대간·설악·오대·대관령·태백 하이라이트 패치)
const SNOW_HIGHLAND_COORDS = [
  [38.27, 128.34],
  [38.22, 128.50],
  [38.04, 128.55],
  [37.82, 128.68],
  [37.68, 128.81],
  [37.46, 128.94],
  [37.14, 129.02],
  [37.08, 128.84],
  [37.24, 128.72],
  [37.54, 128.52],
  [37.72, 128.48],
  [38.04, 128.31],
];

// 주요 고속도로 파스텔 노선
const YEONGDONG_HWY = [
  [37.33, 127.75], // 원주 진입
  [37.42, 127.95], // 원주·횡성
  [37.51, 128.21], // 둔내
  [37.55, 128.42], // 평창IC
  [37.64, 128.56], // 진부IC
  [37.67, 128.71], // 대관령IC
  [37.76, 128.84], // 강릉JC
];

const SEOUL_YANGYANG_HWY = [
  [37.68, 127.45], // 수도권 진입
  [37.74, 127.68], // 남춘천·홍천
  [37.77, 127.99], // 동홍천IC
  [37.94, 128.22], // 인제
  [38.03, 128.43], // 인제양양터널
  [38.07, 128.62], // 양양JC
];

const DONGHAE_HWY = [
  [38.20, 128.56], // 속초
  [38.07, 128.62], // 양양
  [37.88, 128.79], // 주문진
  [37.76, 128.84], // 강릉JC
  [37.54, 129.07], // 동해
  [37.42, 129.15], // 삼척
];

const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" width="${WIDTH}" height="${HEIGHT}">
  <defs>
    <!-- 부드러운 파스텔 동해 그라데이션 -->
    <linearGradient id="oceanGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#c9eefc" />
      <stop offset="55%" stop-color="#b5e5f8" />
      <stop offset="100%" stop-color="#a2daf2" />
    </linearGradient>

    <!-- 강원도 따뜻한 크림-파스텔연두 내륙 그라데이션 -->
    <linearGradient id="gangwonLandGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#f4f8e8" />
      <stop offset="50%" stop-color="#fbf9ee" />
      <stop offset="100%" stop-color="#eef6e4" />
    </linearGradient>

    <!-- 겨울 백두대간 설원 그라데이션 -->
    <linearGradient id="snowRidgeGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.92" />
      <stop offset="100%" stop-color="#eff8ff" stop-opacity="0.72" />
    </linearGradient>

    <filter id="softShadow" x="-5%" y="-5%" width="110%" height="110%">
      <feDropShadow dx="0" dy="6" stdDeviation="8" flood-color="#5b8ba3" flood-opacity="0.16" />
    </filter>
  </defs>

  <!-- 1. 배경 투명 처리 (지도 컨테이너의 바다/밤하늘 그라데이션과 경계선 없이 자연스럽게 연결) -->

  <!-- 2. 동해·서해·남해 바다 물결 & 아기자기한 돛단배 -->
  ${cuteWave(38.45, 129.15, 0.95)}
  ${cuteWave(38.05, 129.65, 0.95)}
  ${cuteWave(37.48, 129.85, 1.0)}
  ${cuteWave(36.45, 130.15, 0.95)}
  ${cuteWave(34.25, 128.25, 0.95)}
  ${cuteWave(33.75, 127.45, 0.9)}
  ${cuteWave(35.85, 125.45, 0.95)}
  ${cuteWave(37.15, 125.25, 0.9)}
  ${cuteBoat(37.92, 129.42, 1.0)}
  ${cuteBoat(34.05, 127.15, 0.9)}

  <!-- 3. 한반도·제주도·울릉도 해안선 얕은 바다 파스텔 테두리 (Glow) -->
  <path d="${smoothPath(MAINLAND_COORDS, true, 0.22)}" fill="none" stroke="#e4f7ff" stroke-width="26" stroke-linejoin="round" opacity="0.9" />
  <path d="${smoothPath(MAINLAND_COORDS, true, 0.22)}" fill="none" stroke="#93d5ef" stroke-width="6" stroke-linejoin="round" opacity="0.45" />
  <path d="${smoothPath(JEJU_COORDS, true, 0.28)}" fill="none" stroke="#e4f7ff" stroke-width="22" stroke-linejoin="round" opacity="0.9" />
  <path d="${smoothPath(JEJU_COORDS, true, 0.28)}" fill="none" stroke="#93d5ef" stroke-width="5" stroke-linejoin="round" opacity="0.45" />
  <path d="${smoothPath(ULLEUNG_COORDS, true, 0.3)}" fill="none" stroke="#e4f7ff" stroke-width="14" stroke-linejoin="round" opacity="0.85" />

  <!-- 4. 대한민국 본토·제주도·울릉도 따뜻한 크림 육지 -->
  <path d="${smoothPath(MAINLAND_COORDS, true, 0.22)}" fill="#f2efe6" stroke="#d9d4c7" stroke-width="3" />
  <path d="${smoothPath(JEJU_COORDS, true, 0.28)}" fill="url(#gangwonLandGrad)" stroke="#9ac8a7" stroke-width="4" filter="url(#softShadow)" />
  <path d="${smoothPath(ULLEUNG_COORDS, true, 0.3)}" fill="#f2efe6" stroke="#d9d4c7" stroke-width="2.5" />

  <!-- 5. 강원특별자치도 메인 일러스트 실루엣 -->
  <path d="${smoothPath(GANGWON_COORDS, true, 0.25)}" fill="url(#gangwonLandGrad)" stroke="#9ac8a7" stroke-width="5.5" stroke-linejoin="round" filter="url(#softShadow)" />

  <!-- 6. 백두대간 겨울 설경 파스텔 화이트 존 -->
  <path d="${smoothPath(SNOW_HIGHLAND_COORDS, true, 0.3)}" fill="url(#snowRidgeGrad)" stroke="#d8eefc" stroke-width="3" stroke-dasharray="10 8" />

  <!-- 7. 주요 고속도로 (굵고 둥근 파스텔 라인) -->
  <!-- 영동고속도로 (파스텔 코랄/피치) -->
  <g stroke-linecap="round" stroke-linejoin="round" fill="none">
    <path d="${smoothPath(YEONGDONG_HWY, false, 0.25)}" stroke="#ffffff" stroke-width="14" opacity="0.92" />
    <path d="${smoothPath(YEONGDONG_HWY, false, 0.25)}" stroke="#ffb07c" stroke-width="8.5" />
    <path d="${smoothPath(YEONGDONG_HWY, false, 0.25)}" stroke="#fff7ed" stroke-width="2" stroke-dasharray="10 10" />
  </g>

  <!-- 서울양양고속도로 (파스텔 버터 옐로우) -->
  <g stroke-linecap="round" stroke-linejoin="round" fill="none">
    <path d="${smoothPath(SEOUL_YANGYANG_HWY, false, 0.25)}" stroke="#ffffff" stroke-width="14" opacity="0.92" />
    <path d="${smoothPath(SEOUL_YANGYANG_HWY, false, 0.25)}" stroke="#ffd166" stroke-width="8.5" />
    <path d="${smoothPath(SEOUL_YANGYANG_HWY, false, 0.25)}" stroke="#fefce8" stroke-width="2" stroke-dasharray="10 10" />
  </g>

  <!-- 동해고속도로 (파스텔 스카이 블루) -->
  <g stroke-linecap="round" stroke-linejoin="round" fill="none">
    <path d="${smoothPath(DONGHAE_HWY, false, 0.25)}" stroke="#ffffff" stroke-width="12" opacity="0.9" />
    <path d="${smoothPath(DONGHAE_HWY, false, 0.25)}" stroke="#93c5fd" stroke-width="7" />
    <path d="${smoothPath(DONGHAE_HWY, false, 0.25)}" stroke="#eff6ff" stroke-width="1.8" stroke-dasharray="9 9" />
  </g>

  <!-- 8. 귀여운 눈 덮인 산 일러스트 (강원 + 전국 별보기 성지: 소백산·영양·덕유산·황매산·한라산) -->
  ${cuteMountain(38.15, 128.43, 0.88, '#86c5a3')}
  ${cuteMountain(37.79, 128.54, 0.78, '#8ec9a8')}
  ${cuteMountain(37.65, 128.73, 0.82, '#81bfa0')}
  ${cuteMountain(37.13, 128.88, 0.85, '#87c4a5')}
  ${cuteMountain(36.95, 128.46, 0.76, '#8ec9a8')}
  ${cuteMountain(36.68, 129.15, 0.72, '#9ad0b3')}
  ${cuteMountain(35.86, 127.75, 0.82, '#86c5a3')}
  ${cuteMountain(35.50, 127.97, 0.78, '#8ec9a8')}
  ${cuteMountain(33.38, 126.53, 0.82, '#81bfa0')}

  <!-- 9. 스키장·고원 주변 아기자기한 침엽수 & 눈송이 -->
  ${cutePine(37.82, 127.64, 0.95)}
  ${cutePine(37.67, 127.72, 0.95)}
  ${cutePine(37.50, 128.29, 0.9)}
  ${cutePine(37.60, 128.37, 1.0)}
  ${cutePine(37.62, 128.64, 0.95)}
  ${cutePine(37.71, 128.64, 0.85)}
  ${cutePine(37.24, 128.78, 0.95)}
  ${cutePine(38.05, 128.35, 0.9)}
  ${cutePine(38.26, 128.31, 0.85)}

  ${cuteSnowflake(38.21, 128.35, 0.95)}
  ${cuteSnowflake(37.72, 128.78, 1.0)}
  ${cuteSnowflake(37.58, 128.63, 0.85)}
  ${cuteSnowflake(37.23, 128.94, 0.9)}
  ${cuteSnowflake(37.86, 128.48, 0.8)}

  <!-- 10. 부드러운 파스텔 지역 라벨 (강원 + 전국 주요 도시/바다) -->
  ${cuteLabel(37.90, 127.73, '춘천', 18, '#6b7280')}
  ${cuteLabel(37.34, 127.92, '원주', 18, '#6b7280')}
  ${cuteLabel(37.48, 128.46, '평창', 18, '#52796f')}
  ${cuteLabel(37.76, 128.90, '강릉', 18, '#0369a1')}
  ${cuteLabel(38.22, 128.57, '속초', 17, '#0369a1')}
  ${cuteLabel(37.18, 128.98, '태백', 17, '#52796f')}
  ${cuteLabel(37.56, 126.98, '서울', 22, '#6b7280')}
  ${cuteLabel(36.35, 127.38, '대전', 20, '#6b7280')}
  ${cuteLabel(35.87, 128.60, '대구', 20, '#6b7280')}
  ${cuteLabel(35.16, 126.85, '광주', 20, '#6b7280')}
  ${cuteLabel(35.18, 129.07, '부산', 21, '#0369a1')}
  ${cuteLabel(33.12, 126.53, '제주 · 한라산', 20, '#52796f')}
  ${cuteLabel(37.55, 130.05, '동 해 · East Sea', 22, '#0284c7')}
  ${cuteLabel(36.15, 125.15, '서 해 · West Sea', 21, '#0284c7')}
  ${cuteLabel(34.10, 128.15, '남 해 · South Sea', 21, '#0284c7')}
</svg>
`;

await fs.mkdir(path.dirname(OUT_PATH), { recursive: true });
await fs.writeFile(OUT_PATH, svg, 'utf8');

// 전용 밤하늘 다크 네이비/인디고 카툰 SVG 생성 (별보기 모드 전용)
const nightSvg = svg
  .replace('#c9eefc', '#0b1936')
  .replace('#b5e5f8', '#081228')
  .replace('#a2daf2', '#050b1a')
  .replace('#f4f8e8', '#172544')
  .replace('#fbf9ee', '#1b2b4d')
  .replace('#eef6e4', '#14223e')
  .replace('stop-color="#ffffff" stop-opacity="0.92"', 'stop-color="#314a7c" stop-opacity="0.72"')
  .replace('stop-color="#eff8ff" stop-opacity="0.72"', 'stop-color="#1e345c" stop-opacity="0.55"')
  .replace(/fill="#f2efe6" stroke="#d9d4c7"/g, 'fill="#101a32" stroke="#223254"')
  .replace(/stroke="#e4f7ff"/g, 'stroke="#1e3a6d"')
  .replace(/stroke="#93d5ef"/g, 'stroke="#38bdf8"')
  .replace(/stroke="#9ac8a7"/g, 'stroke="#4f6da8"')
  .replace(/stroke="#d8eefc"/g, 'stroke="#60a5fa"')
  .replace(/fill="#86c5a3"/g, 'fill="#263d66"')
  .replace(/fill="#8ec9a8"/g, 'fill="#2a436e"')
  .replace(/fill="#81bfa0"/g, 'fill="#23395e"')
  .replace(/fill="#87c4a5"/g, 'fill="#263d66"')
  .replace(/fill="#9ad0b3"/g, 'fill="#2c4673"')
  .replace(/fill="#a8d5ba"/g, 'fill="#213559"')
  .replace(/stroke="#5f9379"/g, 'stroke="#60a5fa"')
  .replace(/stroke="#6fa388"/g, 'stroke="#476699"')
  .replace(/fill="#d9e5d6"/g, 'fill="#091124"')
  .replace(/fill="#cbd5c0"/g, 'fill="#091124"')
  .replace(/fill="#74b88d"/g, 'fill="#1f3b5c"')
  .replace(/fill="#89cc9f"/g, 'fill="#284c73"')
  .replace(/fill="#a4dcb7"/g, 'fill="#335f8c"')
  .replace(/stroke="#538f6a"/g, 'stroke="#4e7bb0"')
  .replace(/stroke="#ffffff" stroke-width="14"/g, 'stroke="#0f172a" stroke-width="13"')
  .replace(/stroke="#ffffff" stroke-width="12"/g, 'stroke="#0f172a" stroke-width="11"')
  .replace(/stroke="#ffb07c"/g, 'stroke="#6366f1"')
  .replace(/stroke="#ffd166"/g, 'stroke="#818cf8"')
  .replace(/stroke="#93c5fd"/g, 'stroke="#38bdf8"')
  .replace(/stroke="#ffffff" stroke-width="5"/g, 'stroke="#0b132b" stroke-width="5"')
  .replace(/fill="#6b7280"/g, 'fill="#94a3b8"')
  .replace(/fill="#52796f"/g, 'fill="#cbd5e1"')
  .replace(/fill="#0369a1"/g, 'fill="#7dd3fc"')
  .replace(/fill="#0284c7"/g, 'fill="#38bdf8"');

await fs.writeFile(NIGHT_OUT_PATH, nightSvg, 'utf8');
console.log(`[cartoon-map] 생성 완료: ${OUT_PATH} & ${NIGHT_OUT_PATH} (${WIDTH}x${HEIGHT})`);
