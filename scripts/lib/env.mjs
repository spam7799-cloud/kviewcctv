import fs from 'node:fs';
import path from 'node:path';

/**
 * 외부 의존성 없이 프로젝트 루트의 .env 및 .env.local 파일을 process.env에 병합한다.
 * - Windows 메모장/PowerShell의 UTF-8 BOM(\uFEFF) 자동 제거
 * - 이미 주입된 시스템/CI 환경변수(Cloudflare Pages, GitHub Actions 등)는 덮어쓰지 않음
 */
export function loadEnv(rootDir = process.cwd()) {
  const preExistingKeys = new Set(
    Object.keys(process.env).filter((k) => process.env[k] !== undefined && process.env[k] !== '')
  );

  for (const filename of ['.env', '.env.local']) {
    const envPath = path.join(rootDir, filename);
    if (!fs.existsSync(envPath)) continue;

    const raw = fs.readFileSync(envPath, 'utf8').replace(/^\uFEFF/, '');
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eqIndex = trimmed.indexOf('=');
      if (eqIndex <= 0) continue;

      const key = trimmed.slice(0, eqIndex).trim().replace(/^export\s+/, '');
      let value = trimmed.slice(eqIndex + 1).trim();

      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1);
      }

      if (!preExistingKeys.has(key)) {
        process.env[key] = value;
      }
    }
  }
}
