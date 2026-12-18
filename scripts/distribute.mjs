// Builds the release APK on EAS and sends it to Firebase App Distribution (ADR 0010).
//
//   npm run distribute -- "What changed in this version"
//
// Needs `npx eas-cli login` and `npx firebase login` once. Testers come from the
// App Distribution group in FIREBASE_TESTER_GROUP (default "owner").
import { Buffer } from 'node:buffer';
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';

const FIREBASE_PROJECT = 'meu-mercadim';
/** Firebase app of the production variant (`com.meumercadim.app`). */
const FIREBASE_APP_ID = '1:635619593049:android:a4d09695f3003f6f095a48';
const TESTER_GROUP = process.env.FIREBASE_TESTER_GROUP ?? 'owner';

const run = (args, options = {}) =>
  execFileSync('npx', args, { encoding: 'utf8', shell: true, ...options });

const notes =
  process.argv.slice(2).join(' ').trim() ||
  execFileSync('git', ['log', '-1', '--format=%s'], { encoding: 'utf8' }).trim();

console.log('Building the release APK on EAS (this waits for the build)…');
const builds = JSON.parse(
  run(
    [
      'eas-cli',
      'build',
      '--platform',
      'android',
      '--profile',
      'production',
      '--non-interactive',
      '--wait',
      '--json',
    ],
    { stdio: ['inherit', 'pipe', 'inherit'] },
  ),
);
const build = builds[0];
const url = build?.artifacts?.buildUrl ?? build?.artifacts?.applicationArchiveUrl;
if (!url) throw new Error('The EAS build finished without an APK URL.');

const file = `dist/meu-mercadim-${build.appVersion}-${build.appBuildVersion}.apk`;
console.log(`Downloading ${file}…`);
const response = await fetch(url);
if (!response.ok) throw new Error(`Download failed: HTTP ${response.status}`);
mkdirSync('dist', { recursive: true });
writeFileSync(file, Buffer.from(await response.arrayBuffer()));
const notesFile = 'dist/release-notes.txt';
writeFileSync(notesFile, notes);

console.log('Sending it to Firebase App Distribution…');
run(
  [
    'firebase',
    'appdistribution:distribute',
    file,
    '--app',
    FIREBASE_APP_ID,
    '--project',
    FIREBASE_PROJECT,
    '--groups',
    TESTER_GROUP,
    '--release-notes-file',
    notesFile,
  ],
  { stdio: 'inherit' },
);
console.log('Done: testers in the group get an e-mail / App Tester notification.');
