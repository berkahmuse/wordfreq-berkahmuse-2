// Top-10 word frequency sprint.
//
// Approach: read the single input file as latin1 (input is ASCII, so one
// byte maps to one char and no UTF-8 decoding work is done), tokenise by
// splitting on runs of non-letters with /[^a-z]+/, and count words in a
// Map. A Map (unlike a plain object) counts the word "constructor"
// correctly and never merges distinct long words.
//
// Selection never sorts every distinct word: candidates are inserted
// into a tiny array of at most 10 entries kept in answer order (count
// descending, then word ascending in byte order -- plain string "<" is
// byte order for lowercase a-z, with a shorter prefix coming first).
// Once the array is full, its last count is a threshold: anything below
// it is skipped without any insertion work.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const inputDir = process.env.MAKEFUN_INPUT_DIR ?? "/input";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// The input directory holds exactly one file, <id>.in.
const name = readdirSync(inputDir).find((n) => n.endsWith(".in")) ?? "";
const id = name.slice(0, -3);
const text = readFileSync(join(inputDir, name), "latin1");

// Split on whitespace runs. Only the first/last piece can be empty
// (leading/trailing whitespace), so trim the loop bounds once instead
// of testing every token for "".
const parts = text.split(/[^a-z]+/);
const counts = new Map();
const lo = parts[0] === "" ? 1 : 0;
const hi = parts[parts.length - 1] === "" ? parts.length - 1 : parts.length;
for (let i = lo; i < hi; i++) {
  const w = parts[i];
  const c = counts.get(w);
  counts.set(w, c === undefined ? 1 : c + 1);
}

// Insertion selection into two parallel small arrays (best first).
// Parallel arrays + manual shifting avoid allocating an entry array
// per candidate and avoid splice. Map.forEach avoids the [key, value]
// array the Map iterator allocates for every distinct word.
// Threshold: once 10 places are filled, a candidate must beat the
// 10th entry outright -- a higher count, or the same count with a
// lexicographically smaller word -- or it is skipped in O(1). That
// matters when tens of thousands of words tie at the threshold count.
const bestW = [];
const bestC = [];
counts.forEach((c, w) => {
  const n = bestW.length;
  if (n === 10 && (c < bestC[9] || (c === bestC[9] && w > bestW[9]))) return;
  let pos = n < 10 ? n : 9;
  while (pos > 0) {
    const bc = bestC[pos - 1];
    if (bc > c || (bc === c && bestW[pos - 1] < w)) break;
    bestW[pos] = bestW[pos - 1];
    bestC[pos] = bc;
    pos--;
  }
  bestW[pos] = w;
  bestC[pos] = c;
});

mkdirSync(outputDir, { recursive: true });
const lines = [];
for (let i = 0; i < bestW.length; i++) lines.push(bestW[i] + " " + bestC[i]);
writeFileSync(join(outputDir, id + ".out"), lines.length ? lines.join("\n") + "\n" : "");
