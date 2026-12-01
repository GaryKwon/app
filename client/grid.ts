export function isoPos(x: number, y: number) {
  return { left: 50 + (x - y) * 3.4, top: 52 + (x + y) * 2 };
}
export function gridPoint(left: number, top: number) {
  const diagonal = (left - 50) / 3.4,
    depth = (top - 52) / 2,
    clamp = (n: number) => Math.min(8, Math.max(0, Math.round(n)));
  return { x: clamp((depth + diagonal) / 2), y: clamp((depth - diagonal) / 2) };
}
