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
const BUSAN_DETAIL_OUT_PATH = path.resolve(__dirname, '..', 'src', 'assets', 'busan-cartoon-detail.svg');
const BUSAN_DETAIL_NIGHT_OUT_PATH = path.resolve(__dirname, '..', 'src', 'assets', 'busan-cartoon-detail-night.svg');
const SEOUL_DETAIL_OUT_PATH = path.resolve(__dirname, '..', 'src', 'assets', 'seoul-cartoon-detail.svg');
const SEOUL_DETAIL_NIGHT_OUT_PATH = path.resolve(__dirname, '..', 'src', 'assets', 'seoul-cartoon-detail-night.svg');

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

// 서울 권역 강조 실루엣 (김포 - 북한산 - 노원/구리 - 강동/송파 - 서초/관악 - 구로/신월)
const SEOUL_COORDS = [
  [37.68, 127.04],
  [37.65, 127.12],
  [37.56, 127.17],
  [37.47, 127.14],
  [37.44, 127.03],
  [37.45, 126.90],
  [37.50, 126.82],
  [37.58, 126.80],
  [37.64, 126.92],
];

// 부산 권역 강조 실루엣 (다대포 - 영도 - 광안리 - 해운대 - 기장 - 금정)
const BUSAN_COORDS = [
  [35.33, 129.26], // 기장 북동
  [35.24, 129.24], // 일광·오시리아
  [35.16, 129.20], // 청사포·해운대
  [35.14, 129.12], // 광안리
  [35.06, 129.09], // 영도·태종대
  [35.05, 128.96], // 다대포
  [35.14, 128.89], // 낙동강 하구
  [35.24, 128.96], // 북구·사상
  [35.31, 129.11], // 금정·노포
];

function cuteGwanganBridge(lat, lng, scale = 0.72) {
  const [x, y] = project(lat, lng);
  return `
  <g transform="translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${scale})">
    <path d="M -38 8 L 38 8" stroke="#60a5fa" stroke-width="5" stroke-linecap="round" />
    <path d="M -20 12 L -20 -16 M 20 12 L 20 -16" stroke="#3b82f6" stroke-width="4.5" stroke-linecap="round" />
    <path d="M -36 8 Q -20 -14 0 2 Q 20 -14 36 8" fill="none" stroke="#93c5fd" stroke-width="2.8" />
    <circle cx="-20" cy="-16" r="3" fill="#fde047" />
    <circle cx="20" cy="-16" r="3" fill="#fde047" />
  </g>`;
}

function cuteParasol(lat, lng, scale = 0.75) {
  const [x, y] = project(lat, lng);
  return `
  <g transform="translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${scale})">
    <line x1="0" y1="-2" x2="0" y2="14" stroke="#92400e" stroke-width="2.5" stroke-linecap="round" />
    <path d="M -16 0 Q 0 -16 16 0 Z" fill="#fb7185" stroke="#e11d48" stroke-width="1.8" />
    <path d="M -6 0 Q 0 -14 6 0 Z" fill="#fef08a" />
  </g>`;
}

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

    <!-- 부산 오션 크림-파스텔민트 그라데이션 -->
    <linearGradient id="busanLandGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fef7ec" />
      <stop offset="55%" stop-color="#f0fdf4" />
      <stop offset="100%" stop-color="#e0f7fa" />
    </linearGradient>

    <!-- 서울 따뜻한 크림-파스텔라벤더 그라데이션 -->
    <linearGradient id="seoulLandGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#faf5ff" />
      <stop offset="55%" stop-color="#fefce8" />
      <stop offset="100%" stop-color="#eff6ff" />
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

  <!-- 5. 강원특별자치도 · 서울특별시 · 부산광역시 메인 일러스트 실루엣 -->
  <path d="${smoothPath(GANGWON_COORDS, true, 0.25)}" fill="url(#gangwonLandGrad)" stroke="#9ac8a7" stroke-width="5.5" stroke-linejoin="round" filter="url(#softShadow)" />
  <path d="${smoothPath(SEOUL_COORDS, true, 0.28)}" fill="url(#seoulLandGrad)" stroke="#a78bfa" stroke-width="5" stroke-linejoin="round" filter="url(#softShadow)" />
  <path d="${smoothPath(BUSAN_COORDS, true, 0.28)}" fill="url(#busanLandGrad)" stroke="#5bb5c9" stroke-width="5" stroke-linejoin="round" filter="url(#softShadow)" />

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

  <!-- 9-B. 부산 권역은 zoom >= 10 상세 오버레이에서 선명하게 표시 (이중 겹침 방지) -->

  <!-- 10. 부드러운 파스텔 지역 라벨 (강원 + 전국 주요 도시/바다) -->
  ${cuteLabel(37.90, 127.73, '춘천', 18, '#6b7280')}
  ${cuteLabel(37.34, 127.92, '원주', 18, '#6b7280')}
  ${cuteLabel(37.48, 128.46, '평창', 18, '#52796f')}
  ${cuteLabel(37.76, 128.90, '강릉', 18, '#0369a1')}
  ${cuteLabel(38.22, 128.57, '속초', 17, '#0369a1')}
  ${cuteLabel(37.18, 128.98, '태백', 17, '#52796f')}
  ${cuteLabel(37.41, 126.90, '서울 · Seoul', 21, '#6d28d9')}
  ${cuteLabel(36.35, 127.38, '대전', 20, '#6b7280')}
  ${cuteLabel(35.87, 128.60, '대구', 20, '#6b7280')}
  ${cuteLabel(35.16, 126.85, '광주', 20, '#6b7280')}
  ${cuteLabel(34.86, 129.28, '부산 · Busan', 21, '#0369a1')}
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
  .replace('#fef7ec', '#1a2748')
  .replace('#f0fdf4', '#152442')
  .replace('#e0f7fa', '#132a4a')
  .replace('#faf5ff', '#1e1b4b')
  .replace('#fefce8', '#172544')
  .replace('#eff6ff', '#142648')
  .replace(/stroke="#a78bfa"/g, 'stroke="#818cf8"')
  .replace(/fill="#6d28d9"/g, 'fill="#c4b5fd"')
  .replace(/stroke="#5bb5c9"/g, 'stroke="#38bdf8"')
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

// ============================================================================
// 2. 부산 권역 고해상도 줌인 상세 SVG 오버레이 (zoom >= 10 자동 표시)
// ============================================================================
const BUSAN_BOUNDS = {
  south: 34.94,
  north: 35.36,
  west: 128.86,
  east: 129.34,
};
const B_WIDTH = 1800;
const B_HEIGHT = 1600;
const bMercNorth = mercY(BUSAN_BOUNDS.north);
const bMercSouth = mercY(BUSAN_BOUNDS.south);

function bProject(lat, lng) {
  const x = ((lng - BUSAN_BOUNDS.west) / (BUSAN_BOUNDS.east - BUSAN_BOUNDS.west)) * B_WIDTH;
  const y = ((bMercNorth - mercY(lat)) / (bMercNorth - bMercSouth)) * B_HEIGHT;
  return [x, y];
}

function bSmoothPath(points, close = false, tension = 0.24) {
  const pts = points.map(([lat, lng]) => bProject(lat, lng));
  if (pts.length < 2) return '';
  let d = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  const n = pts.length;
  for (let i = 0; i < (close ? n : n - 1); i++) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i % n];
    const p2 = pts[(i + 1) % n];
    const p3 = pts[(i + 2) % n];
    const cp1x = p1[0] + (p2[0] - p0[0]) * tension;
    const cp1y = p1[1] + (p2[1] - p0[1]) * tension;
    const cp2x = p2[0] - (p3[0] - p1[0]) * tension;
    const cp2y = p2[1] - (p3[1] - p1[1]) * tension;
    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  if (close) d += ' Z';
  return d;
}

// 부산 본토 정밀 해안선 (북서 낙동강 → 다대포 → 암남/송도 → 남포/부산항 → 용호/이기대 → 광안리 → 해운대 → 청사포 → 송정 → 기장/일광)
const BUSAN_MAIN_COAST = [
  [35.36, 128.86],
  [35.36, 129.27],
  [35.31, 129.27], // 일광 북
  [35.26, 129.245], // 일광 해변
  [35.215, 129.228], // 대변항
  [35.190, 129.224], // 오시리아·용궁사
  [35.176, 129.205], // 송정해변
  [35.161, 129.193], // 청사포
  [35.158, 129.168], // 해운대 미포·동백
  [35.156, 129.146], // 마린시티·수영만
  [35.154, 129.119], // 광안리 해변
  [35.129, 129.124], // 이기대
  [35.102, 129.116], // 오륙도 방면
  [35.106, 129.082], // 신선대·북항 동
  [35.118, 129.048], // 부산역·북항
  [35.095, 129.035], // 자갈치·남포
  [35.075, 129.024], // 송도 해변
  [35.056, 129.018], // 암남공원 끝
  [35.078, 128.998], // 감천항
  [35.046, 128.968], // 다대포 몰운대
  [35.058, 128.952], // 다대포 서쪽
  [35.112, 128.955], // 을숙도·하단
  [35.085, 128.918], // 명지
  [35.080, 128.860], // 녹산·서부산 경계
];

// 영도 (태종대 포함) 별도 섬 폴리곤
const YEONGDO_ISLAND = [
  [35.094, 129.044],
  [35.092, 129.064],
  [35.074, 129.088],
  [35.050, 129.092], // 태종대 절벽
  [35.056, 129.068],
  [35.072, 129.048],
];

// 낙동강 하구 파스텔 리버 패스
const NAKDONG_RIVER = [
  [35.36, 128.99],
  [35.27, 128.995],
  [35.20, 128.98],
  [35.15, 128.965],
  [35.10, 128.948],
  [35.05, 128.938],
];

// 부산 주요 고속도로·해안도로 파스텔 노선
const BUSAN_ULSAN_HWY = [
  [35.172, 129.170], // 해운대IC
  [35.195, 129.190], // 송정
  [35.224, 129.209], // 기장·오시리아
  [35.285, 129.228], // 일광
  [35.355, 129.245], // 울산 방면
];

const GYEONGBU_BUSAN_HWY = [
  [35.355, 129.115], // 양산 방면
  [35.278, 129.107], // 부산요금소
  [35.257, 129.102], // 구서IC
  [35.195, 129.085], // 도심 연결
];

const NAMHAE_BUSAN_HWY = [
  [35.165, 128.865], // 김해·서부산 방면
  [35.153, 128.972], // 낙동강교
  [35.150, 129.012], // 사상
];

// 광안대교 실제 해안 연결 경로
const GWANGAN_BRIDGE_PATH = [
  [35.134, 129.114], // 남천동 진입
  [35.145, 129.131], // 주탑 중앙
  [35.157, 129.148], // 해운대 마린시티
];

function bWave(lat, lng, scale = 1) {
  const [x, y] = bProject(lat, lng);
  return `
  <g transform="translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${scale})" opacity="0.72">
    <path d="M -28 0 Q -14 -9 0 0 T 28 0" fill="none" stroke="#ffffff" stroke-width="3.6" stroke-linecap="round" />
    <path d="M -18 11 Q -7 4 4 11 T 24 11" fill="none" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" opacity="0.7" />
  </g>`;
}

function bBoat(lat, lng, scale = 1) {
  const [x, y] = bProject(lat, lng);
  return `
  <g transform="translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${scale})">
    <path d="M -14 5 L 14 5 L 9 12 L -9 12 Z" fill="#ffffff" stroke="#0284c7" stroke-width="2" stroke-linejoin="round" />
    <path d="M -2 5 L -2 -16 L 12 3 Z" fill="#fb7185" />
    <path d="M -3 5 L -3 -12 L -13 3 Z" fill="#fde047" />
  </g>`;
}

function bGwanganBridgeIcon(lat, lng, scale = 1.15) {
  const [x, y] = bProject(lat, lng);
  return `
  <g transform="translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(-26) scale(${scale})">
    <!-- 상판 -->
    <path d="M -72 10 L 72 10" stroke="#ffffff" stroke-width="9" stroke-linecap="round" opacity="0.92" />
    <path d="M -70 10 L 70 10" stroke="#3b82f6" stroke-width="5" stroke-linecap="round" />
    <!-- 2개의 다이아몬드 주탑 -->
    <path d="M -30 16 L -30 -28 M 30 16 L 30 -28" stroke="#1d4ed8" stroke-width="5.5" stroke-linecap="round" />
    <path d="M -36 -6 L -24 -6 M 24 -6 L 36 -6" stroke="#60a5fa" stroke-width="3" stroke-linecap="round" />
    <!-- 현수 케이블 -->
    <path d="M -68 10 Q -48 -10 -30 -26 Q 0 2 30 -26 Q 48 -10 68 10" fill="none" stroke="#93c5fd" stroke-width="3.2" />
    <!-- 주탑 조명 -->
    <circle cx="-30" cy="-28" r="4" fill="#fde047" />
    <circle cx="30" cy="-28" r="4" fill="#fde047" />
  </g>`;
}

function bSkyCapsuleIcon(lat, lng, scale = 1) {
  const [x, y] = bProject(lat, lng);
  return `
  <g transform="translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${scale})">
    <path d="M -34 10 Q 0 4 34 10" fill="none" stroke="#94a3b8" stroke-width="3.5" stroke-linecap="round" />
    <rect x="-28" y="-6" width="16" height="13" rx="4" fill="#fb7185" stroke="#ffffff" stroke-width="1.8" />
    <rect x="-8" y="-8" width="16" height="13" rx="4" fill="#fbbf24" stroke="#ffffff" stroke-width="1.8" />
    <rect x="12" y="-6" width="16" height="13" rx="4" fill="#38bdf8" stroke="#ffffff" stroke-width="1.8" />
  </g>`;
}

function bHaeundaeIcon(lat, lng, scale = 1) {
  const [x, y] = bProject(lat, lng);
  return `
  <g transform="translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${scale})">
    <!-- 미니 스카이라인(엑스더스카이) -->
    <rect x="-26" y="-26" width="12" height="34" rx="3" fill="#93c5fd" stroke="#3b82f6" stroke-width="2" />
    <rect x="-11" y="-36" width="14" height="44" rx="3" fill="#bfdbfe" stroke="#2563eb" stroke-width="2" />
    <!-- 해변 파라솔 -->
    <line x1="18" y1="-2" x2="18" y2="10" stroke="#92400e" stroke-width="2.5" stroke-linecap="round" />
    <path d="M 4 0 Q 18 -14 32 0 Z" fill="#fb7185" stroke="#e11d48" stroke-width="1.8" />
    <path d="M 12 0 Q 18 -12 24 0 Z" fill="#fef08a" />
  </g>`;
}

function bCableCarIcon(lat, lng, scale = 1) {
  const [x, y] = bProject(lat, lng);
  return `
  <g transform="translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${scale})">
    <path d="M -32 -14 L 32 8" stroke="#475569" stroke-width="2.6" stroke-linecap="round" />
    <line x1="-10" y1="-6" x2="-10" y2="2" stroke="#475569" stroke-width="2" />
    <rect x="-18" y="2" width="16" height="12" rx="4" fill="#38bdf8" stroke="#ffffff" stroke-width="2" />
    <line x1="14" y1="2" x2="14" y2="10" stroke="#475569" stroke-width="2" />
    <rect x="6" y="10" width="16" height="12" rx="4" fill="#f97316" stroke="#ffffff" stroke-width="2" />
  </g>`;
}

function bLighthouseIcon(lat, lng, scale = 1) {
  const [x, y] = bProject(lat, lng);
  return `
  <g transform="translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${scale})">
    <path d="M 6 -16 L 34 -24 L 34 -8 Z" fill="#fef08a" opacity="0.65" />
    <path d="M -9 14 L -6 -12 L 6 -12 L 9 14 Z" fill="#ffffff" stroke="#dc2626" stroke-width="2.2" stroke-linejoin="round" />
    <rect x="-7" y="-2" width="14" height="6" fill="#ef4444" />
    <path d="M -8 -12 L 0 -22 L 8 -12 Z" fill="#ef4444" />
    <circle cx="0" cy="-14" r="3" fill="#fde047" />
  </g>`;
}

function bSunsetIcon(lat, lng, scale = 1) {
  const [x, y] = bProject(lat, lng);
  return `
  <g transform="translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${scale})">
    <path d="M -16 4 A 16 16 0 0 1 16 4 Z" fill="#fb923c" />
    <path d="M -10 4 A 10 10 0 0 1 10 4 Z" fill="#fde047" />
    <path d="M -22 8 L 22 8" stroke="#f97316" stroke-width="2.6" stroke-linecap="round" />
    <path d="M -14 14 L 14 14" stroke="#fb923c" stroke-width="2.2" stroke-linecap="round" opacity="0.8" />
  </g>`;
}

function bLabel(lat, lng, text, fontSize = 20, color = '#334155') {
  const [x, y] = bProject(lat, lng);
  return `
  <g transform="translate(${x.toFixed(1)}, ${y.toFixed(1)})">
    <text x="0" y="0" text-anchor="middle" font-family="'Pretendard', 'Apple SD Gothic Neo', sans-serif" font-size="${fontSize}" font-weight="800" fill="#ffffff" stroke="#ffffff" stroke-width="6" stroke-linejoin="round" opacity="0.92">${text}</text>
    <text x="0" y="0" text-anchor="middle" font-family="'Pretendard', 'Apple SD Gothic Neo', sans-serif" font-size="${fontSize}" font-weight="800" fill="${color}">${text}</text>
  </g>`;
}

const busanDetailSvg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${B_WIDTH} ${B_HEIGHT}" width="${B_WIDTH}" height="${B_HEIGHT}">
  <defs>
    <linearGradient id="bSandGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#fde68a" />
      <stop offset="100%" stop-color="#fef3c7" />
    </linearGradient>
  </defs>

  <!-- 1. 투명 배경 위 부산 해상 물결 & 요트 (전국 지도 해안선을 그대로 공유해 사각형 절단선 0건) -->
  ${bWave(35.02, 129.18, 1.05)}
  ${bWave(35.10, 129.26, 1.0)}
  ${bWave(35.22, 129.29, 0.95)}
  ${bWave(34.99, 129.01, 0.95)}
  ${bBoat(35.08, 129.19, 1.0)}
  ${bBoat(35.01, 129.08, 0.9)}

  <!-- 2. 낙동강 하구 파스텔 리버 -->
  <path d="${bSmoothPath(NAKDONG_RIVER, false, 0.26)}" fill="none" stroke="#bae6fd" stroke-width="20" stroke-linecap="round" opacity="0.72" />
  <path d="${bSmoothPath(NAKDONG_RIVER, false, 0.26)}" fill="none" stroke="#e0f2fe" stroke-width="6" stroke-linecap="round" stroke-dasharray="14 14" opacity="0.75" />

  <!-- 3. 해운대 · 광안리 · 다대포 백사장 파스텔 샌드 라인 -->
  <path d="${bSmoothPath([[35.158, 129.152], [35.159, 129.163], [35.160, 129.172]], false, 0.25)}" fill="none" stroke="url(#bSandGrad)" stroke-width="11" stroke-linecap="round" />
  <path d="${bSmoothPath([[35.151, 129.115], [35.153, 129.120], [35.155, 129.126]], false, 0.25)}" fill="none" stroke="url(#bSandGrad)" stroke-width="10" stroke-linecap="round" />
  <path d="${bSmoothPath([[35.048, 128.960], [35.046, 128.966], [35.047, 128.972]], false, 0.25)}" fill="none" stroke="url(#bSandGrad)" stroke-width="10" stroke-linecap="round" />

  <!-- 4. 부산 주요 고속도로 (부산울산 · 경부 · 남해2지선) -->
  <g stroke-linecap="round" stroke-linejoin="round" fill="none">
    <path d="${bSmoothPath(BUSAN_ULSAN_HWY, false, 0.24)}" stroke="#ffffff" stroke-width="12" opacity="0.9" />
    <path d="${bSmoothPath(BUSAN_ULSAN_HWY, false, 0.24)}" stroke="#93c5fd" stroke-width="7" />
    <path d="${bSmoothPath(BUSAN_ULSAN_HWY, false, 0.24)}" stroke="#eff6ff" stroke-width="1.8" stroke-dasharray="9 9" />

    <path d="${bSmoothPath(GYEONGBU_BUSAN_HWY, false, 0.24)}" stroke="#ffffff" stroke-width="12" opacity="0.9" />
    <path d="${bSmoothPath(GYEONGBU_BUSAN_HWY, false, 0.24)}" stroke="#ffb07c" stroke-width="7" />
    <path d="${bSmoothPath(GYEONGBU_BUSAN_HWY, false, 0.24)}" stroke="#fff7ed" stroke-width="1.8" stroke-dasharray="9 9" />

    <path d="${bSmoothPath(NAMHAE_BUSAN_HWY, false, 0.24)}" stroke="#ffffff" stroke-width="11" opacity="0.9" />
    <path d="${bSmoothPath(NAMHAE_BUSAN_HWY, false, 0.24)}" stroke="#ffd166" stroke-width="6.5" />
    <path d="${bSmoothPath(NAMHAE_BUSAN_HWY, false, 0.24)}" stroke="#fefce8" stroke-width="1.6" stroke-dasharray="8 8" />
  </g>

  <!-- 5. 광안대교 해상 라인 + 부산 6대 랜드마크 일러스트 -->
  <path d="${bSmoothPath(GWANGAN_BRIDGE_PATH, false, 0.25)}" fill="none" stroke="#60a5fa" stroke-width="5.5" stroke-linecap="round" stroke-dasharray="6 4" opacity="0.85" />
  ${bGwanganBridgeIcon(35.134, 129.146, 1.05)}
  ${bHaeundaeIcon(35.166, 129.152, 0.95)}
  ${bSkyCapsuleIcon(35.156, 129.218, 0.95)}
  ${bCableCarIcon(35.066, 129.038, 0.95)}
  ${bLighthouseIcon(35.043, 129.104, 0.95)}
  ${bSunsetIcon(35.034, 128.948, 0.95)}

  <!-- 6. 마커와 겹치지 않는 여백 배치 지명 라벨 -->
  ${bLabel(35.012, 128.952, '다대포 일몰', 18, '#c2410c')}
  ${bLabel(35.052, 129.026, '송도 케이블카', 17, '#0369a1')}
  ${bLabel(35.028, 129.106, '태종대 · 영도', 18, '#0f766e')}
  ${bLabel(35.118, 129.155, '광안대교', 19, '#1d4ed8')}
  ${bLabel(35.140, 129.198, '해운대 · 청사포', 18, '#0369a1')}
  ${bLabel(35.202, 129.258, '기장 · 오시리아', 17, '#0f766e')}
  ${bLabel(34.978, 129.225, '부산 앞바다 · Busan Sea', 22, '#0284c7')}
</svg>
`;

await fs.writeFile(BUSAN_DETAIL_OUT_PATH, busanDetailSvg, 'utf8');

const busanDetailNightSvg = busanDetailSvg
  .replace('#f7f9ef', '#172544')
  .replace('#fefaf0', '#1b2b4d')
  .replace('#ecf9f6', '#132440')
  .replace('#fde68a', '#475569')
  .replace('#fef3c7', '#334155')
  .replace(/stroke="#e0f7ff"/g, 'stroke="#1e3a6d"')
  .replace(/stroke="#7dd3fc"/g, 'stroke="#38bdf8"')
  .replace(/stroke="#5bb5c9"/g, 'stroke="#4f6da8"')
  .replace(/stroke="#bae6fd"/g, 'stroke="#1d4ed8"')
  .replace(/stroke="#e0f2fe"/g, 'stroke="#60a5fa"')
  .replace(/stroke="#ffffff" stroke-width="12"/g, 'stroke="#0f172a" stroke-width="11"')
  .replace(/stroke="#ffffff" stroke-width="11"/g, 'stroke="#0f172a" stroke-width="10"')
  .replace(/stroke="#ffb07c"/g, 'stroke="#6366f1"')
  .replace(/stroke="#ffd166"/g, 'stroke="#818cf8"')
  .replace(/stroke="#93c5fd"/g, 'stroke="#38bdf8"')
  .replace(/stroke="#ffffff" stroke-width="6"/g, 'stroke="#0b132b" stroke-width="6"')
  .replace(/fill="#c2410c"/g, 'fill="#fdba74"')
  .replace(/fill="#0369a1"/g, 'fill="#7dd3fc"')
  .replace(/fill="#0f766e"/g, 'fill="#5eead4"')
  .replace(/fill="#1d4ed8"/g, 'fill="#93c5fd"')
  .replace(/fill="#0284c7"/g, 'fill="#38bdf8"');

await fs.writeFile(BUSAN_DETAIL_NIGHT_OUT_PATH, busanDetailNightSvg, 'utf8');
console.log(
  `[cartoon-map] 부산 상세 생성 완료: ${BUSAN_DETAIL_OUT_PATH} & ${BUSAN_DETAIL_NIGHT_OUT_PATH} (${B_WIDTH}x${B_HEIGHT})`
);

// ============================================================================
// 3. 서울 권역 고해상도 줌인 상세 SVG 오버레이 (zoom >= 10 자동 표시, 무절단 투명 배경)
// ============================================================================
const SEOUL_BOUNDS = {
  south: 37.41,
  north: 37.71,
  west: 126.74,
  east: 127.21,
};
const S_WIDTH = 1800;
const S_HEIGHT = 1500;
const sMercNorth = mercY(SEOUL_BOUNDS.north);
const sMercSouth = mercY(SEOUL_BOUNDS.south);

function sProject(lat, lng) {
  const x = ((lng - SEOUL_BOUNDS.west) / (SEOUL_BOUNDS.east - SEOUL_BOUNDS.west)) * S_WIDTH;
  const y = ((sMercNorth - mercY(lat)) / (sMercNorth - sMercSouth)) * S_HEIGHT;
  return [x, y];
}

function sSmoothPath(points, close = false, tension = 0.24) {
  const pts = points.map(([lat, lng]) => sProject(lat, lng));
  if (pts.length < 2) return '';
  let d = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  const n = pts.length;
  for (let i = 0; i < (close ? n : n - 1); i++) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i % n];
    const p2 = pts[(i + 1) % n];
    const p3 = pts[(i + 2) % n];
    const cp1x = p1[0] + (p2[0] - p0[0]) * tension;
    const cp1y = p1[1] + (p2[1] - p0[1]) * tension;
    const cp2x = p2[0] - (p3[0] - p1[0]) * tension;
    const cp2y = p2[1] - (p3[1] - p1[1]) * tension;
    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  if (close) d += ' Z';
  return d;
}

// 한강 파스텔 리버 (김포 → 행주 → 여의도 → 반포 → 잠실 → 강일/팔당)
const HAN_RIVER = [
  [37.625, 126.765],
  [37.595, 126.815],
  [37.558, 126.875],
  [37.536, 126.925], // 여의도
  [37.516, 126.968], // 동작·한강대교
  [37.515, 126.998], // 반포대교
  [37.535, 127.048], // 성수·뚝섬
  [37.526, 127.098], // 잠실
  [37.562, 127.142], // 암사·구리
  [37.575, 127.195], // 강일·미사
];

// 여의도 섬 실루엣
const YEOUIDO_ISLAND = [
  [37.532, 126.912],
  [37.535, 126.927],
  [37.522, 126.938],
  [37.518, 126.922],
];

// 서울 주요 고속도로·순환선 파스텔 노선
const SEOUL_RING_EAST = [
  [37.674, 126.887], // 통일로IC
  [37.658, 126.978], // 북한산 북
  [37.649, 127.125], // 불암산TG
  [37.616, 127.141], // 구리
  [37.573, 127.166], // 강일
  [37.546, 127.181], // 상일
  [37.506, 127.146], // 서하남
  [37.482, 127.135], // 송파·위례
];

const SEOUL_RING_WEST = [
  [37.674, 126.887], // 통일로
  [37.618, 126.800], // 자유로분기점
  [37.597, 126.774], // 김포
  [37.523, 126.816], // 신월
  [37.459, 126.891], // 금천
];

const SEOUL_GYEONGBU = [
  [37.515, 127.008], // 한남·반포
  [37.483, 127.026], // 서초
  [37.462, 127.042], // 양재
  [37.425, 127.065], // 판교 방면
];

function sNamsanTower(lat, lng, scale = 1.05) {
  const [x, y] = sProject(lat, lng);
  return `
  <g transform="translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${scale})">
    <ellipse cx="0" cy="18" rx="22" ry="9" fill="#a7f3d0" opacity="0.85" />
    <line x1="0" y1="16" x2="0" y2="-32" stroke="#64748b" stroke-width="5" stroke-linecap="round" />
    <line x1="0" y1="-32" x2="0" y2="-46" stroke="#ef4444" stroke-width="2.5" stroke-linecap="round" />
    <rect x="-11" y="-26" width="22" height="10" rx="4" fill="#ffffff" stroke="#ef4444" stroke-width="2.2" />
    <circle cx="0" cy="-46" r="3" fill="#fde047" />
  </g>`;
}

function sLotteTower(lat, lng, scale = 1.0) {
  const [x, y] = sProject(lat, lng);
  return `
  <g transform="translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${scale})">
    <ellipse cx="-16" cy="16" rx="18" ry="8" fill="#bae6fd" stroke="#38bdf8" stroke-width="2" />
    <path d="M -6 16 L -1 -44 L 3 -44 L 8 16 Z" fill="#e0f2fe" stroke="#0284c7" stroke-width="2.2" stroke-linejoin="round" />
    <line x1="1" y1="-36" x2="1" y2="12" stroke="#7dd3fc" stroke-width="1.5" />
  </g>`;
}

function sPalace(lat, lng, scale = 0.95) {
  const [x, y] = sProject(lat, lng);
  return `
  <g transform="translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${scale})">
    <rect x="-20" y="0" width="40" height="14" rx="2" fill="#fef3c7" stroke="#d97706" stroke-width="2" />
    <path d="M -26 2 Q 0 -14 26 2 L 22 6 L -22 6 Z" fill="#475569" stroke="#1e293b" stroke-width="1.8" />
    <path d="M -18 -7 Q 0 -20 18 -7 L 15 -3 L -15 -3 Z" fill="#64748b" stroke="#1e293b" stroke-width="1.6" />
    <rect x="-5" y="5" width="10" height="9" rx="2" fill="#b45309" />
  </g>`;
}

function sMountain(lat, lng, scale = 1.0) {
  const [x, y] = sProject(lat, lng);
  return `
  <g transform="translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${scale})">
    <path d="M -32 14 L -6 -24 L 18 14 Z" fill="#86efac" stroke="#15803d" stroke-width="2.2" stroke-linejoin="round" />
    <path d="M -6 14 L 14 -16 L 34 14 Z" fill="#6ee7b7" stroke="#15803d" stroke-width="2" stroke-linejoin="round" />
    <path d="M -13 -12 L -6 -24 L 1 -12 Q -6 -8 -13 -12 Z" fill="#ffffff" />
  </g>`;
}

function sRainbowBridge(lat, lng, scale = 0.95) {
  const [x, y] = sProject(lat, lng);
  return `
  <g transform="translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${scale})">
    <path d="M -22 6 A 22 18 0 0 1 22 6" fill="none" stroke="#f472b6" stroke-width="3" stroke-linecap="round" />
    <path d="M -17 6 A 17 14 0 0 1 17 6" fill="none" stroke="#fbbf24" stroke-width="3" stroke-linecap="round" />
    <path d="M -12 6 A 12 10 0 0 1 12 6" fill="none" stroke="#38bdf8" stroke-width="3" stroke-linecap="round" />
    <line x1="-26" y1="8" x2="26" y2="8" stroke="#64748b" stroke-width="3.5" stroke-linecap="round" />
  </g>`;
}

function sLabel(lat, lng, text, fontSize = 18, color = '#334155') {
  const [x, y] = sProject(lat, lng);
  return `
  <g transform="translate(${x.toFixed(1)}, ${y.toFixed(1)})">
    <text x="0" y="0" text-anchor="middle" font-family="'Pretendard', 'Apple SD Gothic Neo', sans-serif" font-size="${fontSize}" font-weight="800" fill="#ffffff" stroke="#ffffff" stroke-width="6" stroke-linejoin="round" opacity="0.92">${text}</text>
    <text x="0" y="0" text-anchor="middle" font-family="'Pretendard', 'Apple SD Gothic Neo', sans-serif" font-size="${fontSize}" font-weight="800" fill="${color}">${text}</text>
  </g>`;
}

const seoulDetailSvg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${S_WIDTH} ${S_HEIGHT}" width="${S_WIDTH}" height="${S_HEIGHT}">
  <!-- 1. 한강 파스텔 리버 & 여의도 (무절단 투명 배경) -->
  <path d="${sSmoothPath(HAN_RIVER, false, 0.26)}" fill="none" stroke="#bae6fd" stroke-width="34" stroke-linecap="round" opacity="0.9" />
  <path d="${sSmoothPath(HAN_RIVER, false, 0.26)}" fill="none" stroke="#7dd3fc" stroke-width="18" stroke-linecap="round" opacity="0.72" />
  <path d="${sSmoothPath(HAN_RIVER, false, 0.26)}" fill="none" stroke="#e0f2fe" stroke-width="5" stroke-linecap="round" stroke-dasharray="16 14" opacity="0.85" />
  <path d="${sSmoothPath(YEOUIDO_ISLAND, true, 0.28)}" fill="#fef9c3" stroke="#eab308" stroke-width="2.5" />

  <!-- 2. 서울 주요 고속도로·순환선 파스텔 라인 -->
  <g stroke-linecap="round" stroke-linejoin="round" fill="none">
    <path d="${sSmoothPath(SEOUL_RING_EAST, false, 0.24)}" stroke="#ffffff" stroke-width="11" opacity="0.9" />
    <path d="${sSmoothPath(SEOUL_RING_EAST, false, 0.24)}" stroke="#a78bfa" stroke-width="6.5" />
    <path d="${sSmoothPath(SEOUL_RING_EAST, false, 0.24)}" stroke="#f5f3ff" stroke-width="1.6" stroke-dasharray="8 8" />

    <path d="${sSmoothPath(SEOUL_RING_WEST, false, 0.24)}" stroke="#ffffff" stroke-width="11" opacity="0.9" />
    <path d="${sSmoothPath(SEOUL_RING_WEST, false, 0.24)}" stroke="#93c5fd" stroke-width="6.5" />
    <path d="${sSmoothPath(SEOUL_RING_WEST, false, 0.24)}" stroke="#eff6ff" stroke-width="1.6" stroke-dasharray="8 8" />

    <path d="${sSmoothPath(SEOUL_GYEONGBU, false, 0.24)}" stroke="#ffffff" stroke-width="11" opacity="0.9" />
    <path d="${sSmoothPath(SEOUL_GYEONGBU, false, 0.24)}" stroke="#ffb07c" stroke-width="6.5" />
    <path d="${sSmoothPath(SEOUL_GYEONGBU, false, 0.24)}" stroke="#fff7ed" stroke-width="1.6" stroke-dasharray="8 8" />
  </g>

  <!-- 3. 서울 대표 랜드마크 카툰 일러스트 -->
  ${sMountain(37.664, 126.996, 1.05)}
  ${sPalace(37.586, 126.956, 0.95)}
  ${sNamsanTower(37.548, 127.008, 1.05)}
  ${sRainbowBridge(37.516, 126.976, 0.95)}
  ${sLotteTower(37.515, 127.118, 1.0)}

  <!-- 4. 마커와 겹치지 않는 여백 라벨 -->
  ${sLabel(37.544, 126.912, '여의도 · 한강', 18, '#0284c7')}
  ${sLabel(37.558, 127.058, '한강 · Han River', 20, '#0284c7')}
  ${sLabel(37.684, 126.996, '북한산', 18, '#15803d')}
  ${sLabel(37.598, 126.942, '경복궁 · 광화문', 17, '#b45309')}
  ${sLabel(37.532, 127.022, '남산타워', 17, '#dc2626')}
  ${sLabel(37.495, 127.114, '잠실 · 롯데타워', 17, '#0369a1')}
  ${sLabel(37.575, 126.788, '김포 · 서서울', 17, '#475569')}
  ${sLabel(37.562, 127.185, '강동 · 하남', 17, '#6d28d9')}
</svg>
`;

await fs.writeFile(SEOUL_DETAIL_OUT_PATH, seoulDetailSvg, 'utf8');

const seoulDetailNightSvg = seoulDetailSvg
  .replace(/stroke="#bae6fd"/g, 'stroke="#1e3a8a"')
  .replace(/stroke="#7dd3fc"/g, 'stroke="#1d4ed8"')
  .replace(/stroke="#e0f2fe"/g, 'stroke="#60a5fa"')
  .replace(/fill="#fef9c3"/g, 'fill="#334155"')
  .replace(/stroke="#ffffff" stroke-width="11"/g, 'stroke="#0f172a" stroke-width="10"')
  .replace(/stroke="#a78bfa"/g, 'stroke="#818cf8"')
  .replace(/stroke="#93c5fd"/g, 'stroke="#38bdf8"')
  .replace(/stroke="#ffb07c"/g, 'stroke="#6366f1"')
  .replace(/stroke="#ffffff" stroke-width="6"/g, 'stroke="#0b132b" stroke-width="6"')
  .replace(/fill="#0284c7"/g, 'fill="#7dd3fc"')
  .replace(/fill="#15803d"/g, 'fill="#86efac"')
  .replace(/fill="#b45309"/g, 'fill="#fcd34d"')
  .replace(/fill="#dc2626"/g, 'fill="#fda4af"')
  .replace(/fill="#0369a1"/g, 'fill="#7dd3fc"')
  .replace(/fill="#475569"/g, 'fill="#cbd5e1"')
  .replace(/fill="#6d28d9"/g, 'fill="#c4b5fd"');

await fs.writeFile(SEOUL_DETAIL_NIGHT_OUT_PATH, seoulDetailNightSvg, 'utf8');
console.log(
  `[cartoon-map] 서울 상세 생성 완료: ${SEOUL_DETAIL_OUT_PATH} & ${SEOUL_DETAIL_NIGHT_OUT_PATH} (${S_WIDTH}x${S_HEIGHT})`
);
