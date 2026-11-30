// 새 버전 올리기: package.json version을 올린 뒤 `npm run release`
// dist의 설치 파일 + latest.yml을 GitHub Release(vX.Y.Z)로 올려요. 친구들 앱이 이걸 보고 자동 업데이트해요.
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const { version } = require('../package.json');
const gh = process.platform === 'win32' ? 'C:/Program Files/GitHub CLI/gh.exe' : 'gh';
const dist = path.join(__dirname, '..', 'dist');
const files = [`ToegeunMate-Setup-${version}.exe`, `ToegeunMate-Setup-${version}.exe.blockmap`, 'latest.yml']
  .map((f) => path.join(dist, f));
for (const f of files) if (!fs.existsSync(f)) throw new Error('없는 파일: ' + f);
const notes = process.env.NOTES || `퇴근메이트 v${version}`;
execFileSync(gh, ['release', 'create', `v${version}`, ...files, '--repo', 'yoonrosa/toegeun-mate', '--title', `v${version}`, '--notes', notes], { stdio: 'inherit' });
