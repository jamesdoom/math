import type { GraphSpec, Point } from '../types/practice';
export type Inequality = NonNullable<GraphSpec['inequalities']>[number];
export function accepts(row: Inequality, p: Point): boolean {
  const value = row.a * p.x + row.b * p.y;
  switch (row.relation) {
    case '<': return value < row.c;
    case '<=': return value <= row.c;
    case '>': return value > row.c;
    case '>=': return value >= row.c;
  }
}
// Clip a convex polygon to one closed half-plane. Strictness affects the drawn
// boundary, not the area of the polygon; the boundary is excluded by accepts().
export function clipRegion(polygon: Point[], row: Inequality): Point[] {
  const sign = row.relation.startsWith('<') ? 1 : -1;
  const distance = (p: Point) => sign * (row.a * p.x + row.b * p.y - row.c);
  const result: Point[] = [];
  polygon.forEach((p, i) => {
    const next = polygon[(i + 1) % polygon.length];
    const dp = distance(p), dn = distance(next);
    if (dp <= 0) result.push(p);
    if ((dp <= 0) !== (dn <= 0)) {
      const t = dp / (dp - dn);
      result.push({ x: p.x + t * (next.x - p.x), y: p.y + t * (next.y - p.y) });
    }
  });
  return result;
}
