/**
 * src/data/corridors.mjs
 *
 * Kviewmap v2.0 '구간별 CCTV 모아보기' MVP 노선 정의
 * - 기존 등록 거점(cameras.json)을 주요 고속도로·산악 고갯길·해안/도심 축별로 그룹화
 * - 향후 실시간 경로 탐색(출발지→도착지 경로상 CCTV 자동 매칭)으로 확장하기 쉬운 모듈 구조
 */

export const CORRIDOR_SPECS = [
  {
    id: 'yeongdong-expy',
    badgeKo: '🛣️ 영동고속도로',
    badgeEn: '🛣️ Yeongdong Expy',
    titleKo: '영동고속도로 (원주 → 평창·대관령 → 강릉)',
    titleEn: 'Yeongdong Expressway (Wonju → Pyeongchang & Daegwallyeong → Gangneung)',
    descKo: '수도권에서 평창 스키장·대관령·강릉으로 이동할 때 결빙과 폭설을 가장 먼저 확인하는 핵심 동서 구간입니다.',
    descEn: 'Primary east-west highway linking Seoul/Wonju to Pyeongchang ski resorts, Daegwallyeong Pass, and Gangneung.',
    sortBy: 'lngAsc',
    match: (c) =>
      c.region === 'gangwon' &&
      (String(c.titleKo || '').includes('영동') ||
        String(c.slug || '').startsWith('yeongdong-') ||
        c.slug === 'daegwallyeong-pass'),
  },
  {
    id: 'seoul-yangyang-expy',
    badgeKo: '🛣️ 서울양양고속도로',
    badgeEn: '🛣️ Seoul–Yangyang Expy',
    titleKo: '서울양양고속도로 (춘천·홍천 → 인제양양터널 → 양양)',
    titleEn: 'Seoul–Yangyang Expressway (Chuncheon/Hongcheon → Inje Tunnel → Yangyang)',
    descKo: '홍천·인제 구간과 11km 인제양양터널 전후의 영서·영동 날씨 급변 여부를 순서대로 확인할 수 있습니다.',
    descEn: 'Check west-to-east weather shifts across Chuncheon, Hongcheon, and the 11 km Inje–Yangyang Tunnel.',
    sortBy: 'lngAsc',
    match: (c) =>
      c.region === 'gangwon' &&
      (String(c.titleKo || '').includes('서울양양') ||
        String(c.slug || '').startsWith('seoul-yangyang-') ||
        c.slug === 'jc'),
  },
  {
    id: 'donghae-coast',
    badgeKo: '🌊 동해안·동해선 축',
    badgeEn: '🌊 East Coast & Donghae Expy',
    titleKo: '동해안 고속도로·해변 축 (속초·양양 → 강릉 → 동해)',
    titleEn: 'East Coast Highway & Beaches (Sokcho/Yangyang → Gangneung → Donghae)',
    descKo: '동해안 일출·서핑·해변 드라이브 전 도로 노면과 해안 날씨를 북→남 순서로 한눈에 비교합니다.',
    descEn: 'North-to-south coastal corridor covering Yangyang surf beaches, Gangneung, and Donghae.',
    sortBy: 'latDesc',
    match: (c) =>
      c.region === 'gangwon' &&
      (String(c.titleKo || '').includes('[동해선]') || c.category === 'coast'),
  },
  {
    id: 'gangwon-passes-ski',
    badgeKo: '⛰️ 고갯길·스키장',
    badgeEn: '⛰️ Mountain Passes & Ski',
    titleKo: '강원 주요 고갯길 · 스키장 접근 구간',
    titleEn: 'Gangwon Mountain Passes & Ski Resort Access',
    descKo: '미시령·한계령·진부령·싸리재 등 국도 고갯길과 발왕산·용평·하이원·휘닉스 등 스키 거점을 묶어 확인합니다.',
    descEn: 'Key mountain passes (Misiryeong, Hangyeryeong, Jinburyeong) paired with major Gangwon ski resorts.',
    sortBy: 'latDesc',
    match: (c) =>
      c.region === 'gangwon' &&
      (c.category === 'ski' ||
        /misiryeong|hangyeryeong|jinburyeong|ssarijae/.test(String(c.slug || ''))),
  },
  {
    id: 'busan-corridor',
    badgeKo: '🌊 부산 권역',
    badgeEn: '🌊 Busan Corridor',
    titleKo: '부산 해안 관광지 · 진입 고속도로 CCTV',
    titleEn: 'Busan Coast & Highway Approach CCTVs',
    descKo: '해운대·광안리·청사포·송도·다대포 해안 풍속과 부산울산·경부·남해 진입 도로 CCTV를 함께 확인합니다.',
    descEn: 'Combine Haeundae, Gwangalli, and Songdo coastal wind checks with Busan expressway CCTVs.',
    sortBy: 'lngDesc',
    match: (c) => c.region === 'busan',
  },
  {
    id: 'seoul-corridor',
    badgeKo: '🏙️ 서울 권역',
    badgeEn: '🏙️ Seoul Corridor',
    titleKo: '서울 한강·남산·도심 진입 구간',
    titleEn: 'Seoul Hangang, Namsan & Highway Gateways',
    descKo: '남산·반포 한강공원·경복궁·북한산 시정과 수도권 주요 고속도로 진입 CCTV를 한 화면에서 확인합니다.',
    descEn: 'Check Hangang & Namsan live streams alongside major Seoul expressway gateway CCTVs.',
    sortBy: 'lngAsc',
    match: (c) => c.region === 'seoul',
  },
];

export function buildCorridorGroups(cameras = []) {
  return CORRIDOR_SPECS.map((spec) => {
    const items = cameras.filter(spec.match).sort((a, b) => {
      if (spec.sortBy === 'lngAsc') return Number(a.lng) - Number(b.lng);
      if (spec.sortBy === 'lngDesc') return Number(b.lng) - Number(a.lng);
      return Number(b.lat) - Number(a.lat);
    });
    return { ...spec, items };
  }).filter((g) => g.items.length > 0);
}
