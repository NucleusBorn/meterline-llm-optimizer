// Vercel treats every file in api/ as a serverless function, so a
// handlers.ts next to handlers.js conflicts ("two files with the same
// name"). TypeScript source therefore lives in src/api/; this copies the
// compiled JS into api/ where Vercel expects the functions, rewriting
// ../<module>.js imports (valid in src/api/) to ../src/<module>.js.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
mkdirSync('api', { recursive: true });
for (const f of ['handlers.js', 'intake.js', 'lead.js']) {
  const js = readFileSync(`src/api/${f}`, 'utf8')
    .replaceAll("from '../", "from '../src/");
  writeFileSync(`api/${f}`, js);
}
