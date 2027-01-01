---
trigger: model_decision
description: Rules for Kviewmap live video playback, Click-to-Load lazy loading, stream healthcheck, and Soft-Fail fallback when modifying players, map UI, workers, or healthcheck scripts.
---

# 영상 재생·헬스체크·폴백 규칙

- **클릭 시 지연 로드(Click-to-Load)**: 지도 진입 및 상세 페이지 최초 로드 시 자동 재생을 금지한다. 사용자가 클릭했을 때만 `hls.js`를 동적 로드하거나 YouTube 공식 `iframe`을 마운트하고, 닫힐 때 즉시 해제한다.
- **LIVE 판정 분리**: `LIVE` 배지 ON/OFF는 클라이언트 재생 여부와 분리해 헬스체크 결과 기준으로 표시하며, 영상 미제공·오프라인 시 `영상 없음` + 가까운 정상 CCTV 및 기상 카드로 폴백한다.
- **표준 출처 & 약관 준수**: 모든 영상 하단에 공식 출처와 원문 링크를 언어별(KO/EN/ZH-TW)로 노출한다. `X-Frame-Options`/`CSP`로 임베드가 차단된 공공·리조트 웹캠은 우회하지 않고 외부 링크로만 연결한다.
- **Soft-Fail 헬스체크**: HLS(`#EXTM3U` + 세그먼트), YouTube(`oEmbed 200`), 공식 웹캠 타임아웃을 경량 점검한다. 일부 스트림 장애가 빌드·배포를 중단시키지 않게 Soft-Fail 처리하고, `consecutiveFailures` 3회 연속 실패 시에만 알림을 보낸다.
- **외부 API 캐시 폴백**: 클라이언트 기상·목록 호출 실패 시 빈 화면 대신 `localStorage` 마지막 정상 캐시와 갱신 시각을 표시한다.
- **수동 큐레이션 보존**: `npm run collect` 실행 시 수동 등록한 YouTube 라이브·공식 웹캠·시청 길잡이(`viewerHint`) 데이터가 덮어쓰이지 않도록 보존한다.
