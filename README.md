# Fastest Top-10 Word Frequency Sprint — @berkahmuse-2

![make.fun bounty](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636.svg)
![rank](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/berkahmuse/wordfreq-berkahmuse-2/rank.svg)
![reward](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/berkahmuse/wordfreq-berkahmuse-2/reward.svg)

Entry for the make.fun bounty
[u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636):
read the single `<id>.in` file from the input directory
(`MAKEFUN_INPUT_DIR`, default `/input`), find the ten most frequent
lowercase words, and write `<id>.out` to the output directory
(`MAKEFUN_OUTPUT_DIR`, default `/output`) as `<word> <count>` lines,
count descending, ties in ascending lexicographic (byte) order.

## Approach

- **latin1 read** — the input is ASCII, so reading as latin1 maps one
  byte to one char and skips UTF-8 decoding work entirely.
- **Regex split tokenisation** — `text.split(/[^a-z]+/)` cuts the text
  into words at every run of non-letters, which handles spaces, tabs,
  LFs, CRs and CRLFs in any mixture or run length, including leading
  and trailing whitespace and a missing final newline. Only the first
  and last pieces can be empty, so the counting loop trims its bounds
  once instead of testing every token.
- **Map counting** — words are counted in a `Map`, so `constructor`
  counts correctly (a plain object would not) and distinct long words
  (up to 3,000 letters) are never merged.
- **Insertion top-10, no full sort** — distinct words are never all
  sorted. Each candidate is insertion-placed into two parallel arrays
  of at most 10 entries kept in answer order, with manual shifting
  instead of `splice`. Once 10 places are filled, the 10th entry is a
  threshold: a candidate must beat it outright (higher count, or equal
  count with a lexicographically smaller word) or it is skipped in
  O(1) — important when tens of thousands of words tie at the
  threshold count. `Map.forEach` avoids the `[key, value]` array the
  Map iterator allocates per distinct word.

Plain JavaScript in `main.ts`, Node.js standard library only.

## Local benchmark

Input: the kit's 1.37 MB practice text concatenated 3× =
4,102,572 bytes (~629k words, 20,001 distinct), run end-to-end as
`node main.ts` (interpreter start included) on a shared VM under load
(load average ≈ 2.5), 7 runs:

| best | median | average |
| ---: | ---: | ---: |
| 692 ms | 747 ms | 801 ms |

Absolute numbers on this contended VM are not comparable to the
grader; they are recorded only as a local sanity check that the entry
runs comfortably inside the 1.5 s per-test cap even at ~4 MB.

Correctness was checked against all 4 kit examples
(`ex1-brief`, `ex2-edges`, `ex3-few`, `p1-practice`, byte-exact) plus
10 hand-made cases: fewer than 10 distinct words, lexicographic ties
including prefixes (`ab`/`aba`/`abb`/`b`), a tie cut at 10th place,
3,000-letter words differing in the last letter, repeated
`constructor`, mixed tab/CR/CRLF whitespace runs, no trailing newline,
whitespace-only and empty input, and counts past 65,535 — 14/14 pass.

## License

MIT — see [LICENSE](LICENSE).
