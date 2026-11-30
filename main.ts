import { readFileSync, writeFileSync, readdirSync } from 'node:fs';

// make.fun entry: fastest top-10 ASCII word counter.
// Reads the single file in /input/<id>.in, writes /output/<id>.out.

const INPUT_DIR = process.env.MAKEFUN_INPUT_DIR || '/input';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR || '/output';

function asciiLower(c: number): number {
  // A-Z (65..90) -> a-z (97..122), everything else unchanged.
  return c >= 65 && c <= 90 ? c + 32 : c;
}

function run(): void {
  let inFile: string;
  try {
    inFile = readdirSync(INPUT_DIR)[0];
  } catch {
    return;
  }
  if (!inFile) return;

  const buf: Buffer = readFileSync(`${INPUT_DIR}/${inFile}`);
  const len = buf.length;
  const counts = new Map<string, number>();

  let i = 0;
  while (i < len) {
    // Skip until an ASCII letter.
    let c = buf[i];
    while (i < len && !((c >= 65 && c <= 90) || (c >= 97 && c <= 122))) {
      i++;
      c = buf[i];
    }
    if (i >= len) break;

    // Collect a maximal run of ASCII letters, folding to lowercase.
    const start = i;
    let bytes = '';
    while (i < len) {
      c = buf[i];
      if ((c >= 65 && c <= 90) || (c >= 97 && c <= 122)) {
        bytes += String.fromCharCode(asciiLower(c));
        i++;
      } else {
        break;
      }
    }
    const w = bytes;
    const prev = counts.get(w);
    counts.set(w, prev === undefined ? 1 : prev + 1);
    void start;
  }

  // Build top 10: sort by count desc, then word byte order asc.
  const arr: Array<[string, number]> = [];
  for (const [w, n] of counts) arr.push([w, n]);
  arr.sort((a, b) => (b[1] - a[1]) || (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));

  const top = arr.slice(0, 10);
  let out = '';
  for (const [w, n] of top) out += `${w} ${n}\n`;

  const id = inFile.endsWith('.in') ? inFile.slice(0, -3) : inFile;
  writeFileSync(`${OUTPUT_DIR}/${id}.out`, out);
}

run();
