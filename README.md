# Algebra Lab — Exam review

A React + strict TypeScript + Vite learning app based on the supplied 22-page exam packet: systems by graphing, elimination and substitution; systems word problems; single linear inequalities; overlapping inequality regions; real-world constraints.

See [the packet coverage and corrections](docs/exam-packet-source-map.md). Private photos and PDFs are not committed or published. The earlier seven-page source map remains historical documentation.

## Run

```sh
npm ci
npm run dev
npm run typecheck
npm test
npm run build
```

Vercel uses the Vite preset, root `./`, install `npm ci`, build `npm run build`, output `dist`, no environment variables. `vercel.json` rewrites browser routes to `index.html`.

## Learning experience

17 bite-size lessons, 102 independent questions, and 40 three-move session sets. Each lesson explains one idea, reveals a worked example one move at a time, offers guided practice, then gives three short checks. Focus rounds have three questions; mixed rounds sample six different skills. Existing saved six- and nine-question rounds retain their original questions and length.

The home screen offers one clear Start with help action. Other activities are behind Choose another activity. Sessions have a clear ending, no timer or streak pressure, and can be paused. Hints, a worked move, and an easier example remain available. Using help does not count as independent mastery; refreshes and retries cannot inflate first-answer evidence.

Graphs include textual equivalents, solid/dashed boundaries, accessible point targets where appropriate, and shaded half-planes or shared regions. Context graphs show nonnegative domains; whole-item feasibility requires integer coordinates. Students interpret graph features through choices rather than drawing freehand.

Light/dark themes, reduced motion, and optional extra explanations persist separately from progress. No backend, sign-in, AI service, or chart library is needed.

## Progress

Existing Chapter 5 saves upgrade in place with zeroed new skill rows. Stable foundational lesson/problem IDs, earlier scores, positions, XP, evidence, and paused sessions remain. Earlier chapter storage keys stay separate and untouched. Progress is stored only in the current browser; it does not sync across devices.
