---
trigger: model_decision
description: Rules for Kviewmap multilingual SEO (KO/EN/ZH-TW), URL preservation, site monitoring, and safe git rollback.
---

# SEO·다국어·운영 감시·롤백 규칙

- **기존 색인 URL 보존**: 이미 색인된 모든 URL(`/cam/{slug}/`, `/en/cam/{slug}/`, `/zh-tw/cam/{slug}/`)은 임의로 변경하지 않는다. 불가피한 이전 시 반드시 `301` 리다이렉트를 구성한다.
- **정적 HTML & CLS 방어**: 모든 거점·가이드 `<a>` 링크는 초기 정적 HTML에 렌더링하며, `localStorage` 등 클라이언트 동적 UI는 첫 화면(Above-the-fold) 레이아웃 밀림(CLS)을 유발하지 않게 배치한다.
- **다국어·기술 SEO**: `canonical`, 상호 `hreflang`(KO/EN/ZH-TW), JSON-LD(`Place`, `FAQPage`, `WebSite`), `sitemap.xml`, `robots.txt`를 유지하며, `dist/en/` 한글 0건(내부 lookup 속성 제외), `dist/zh-tw/` 한글·간체자 0건을 검증한다.
- **무인 운영 감시 & 분석**: `NAVER_SITE_VERIFICATION` 등 소유 확인 메타태그는 환경변수로 유지하고, 배포 직후 `scripts/site-monitor.mjs` 스모크 테스트(이상 시 `site-alert` 이슈 생성·복구 시 자동 종료)와 `npm run analytics`(`scripts/cf-analytics.mjs`) 체계를 보존한다.
- **안전한 롤백**: 이전 버전 복원 시 히스토리를 삭제하는 `git reset --hard` 대신 `git revert` 또는 태그 기준 복원 후 새 커밋을 우선 사용하며, 실행 전 대상 태그와 변경 범위를 먼저 요약 보고한다.
- **커밋 전 점검**: `git status`와 `git diff --cached`로 `.env`, `dist/`, 민감 키 문자열이 스테이징되지 않았는지 반드시 확인한다.
