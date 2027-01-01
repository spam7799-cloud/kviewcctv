# Kviewmap (`kviewmap.com`) 핵심 규칙

대한민국 실시간 CCTV·날씨·별보기 지도(KO/EN/ZH-TW) 프로젝트의 상시 준수 원칙입니다.

- **월 0원 무료 인프라**: Cloudflare Workers/Pages + GitHub Actions + Node.js 20+ 내장 ESM 정적 빌드(`dist/`)만 사용한다.
- **구현 금지**: 자체 비디오 프록시/리트랜스코딩, 백엔드 DB·로그인, 유료 지도 API(카카오/네이버), OSM·VWorld 타일 서버 프록시/대량 캐싱을 금지한다.
- **핵심 파이프라인 보존**: 기존 2시간 GitHub Actions 자동화(수집·빌드·배포·스모크 테스트)와 `/api/live-streams` Worker 계약을 깨뜨리지 않는다.
- **보안·프라이버시**: `.env`, API 키(`VWORLD_API_KEY`, `KMA_API_KEY`, `ITS_API_KEY`, `CLOUDFLARE_ANALYTICS_TOKEN`), 운영자 개인 이메일 주소는 코드·문서·`dist/`에 절대 노출하지 않는다. 공식 문의는 `contact@kviewmap.com`만 사용한다.
- **버전 관리 & 완료 게이트**: 기능/수정 반영 시 `CHANGELOG.md`를 한글로 먼저 갱신하고 한글 커밋 메시지(`feat:`, `fix:`, `chore:`, `docs:`)를 사용한다. 완료 전 `npm run build` 성공과 `dist/` 민감 키·다국어 혼입 0건을 검증한다.
- **상세 규칙**: 영상·헬스체크 및 SEO·배포·롤백 규칙은 `.agents/rules/`의 조건부 규칙을 따른다.
