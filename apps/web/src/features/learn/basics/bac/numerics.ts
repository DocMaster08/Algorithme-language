export const functions = {
  quadratic: (x: number) => x * x - 3 * x + 4,
  sine: (x: number) => 1 - Math.sin(x),
  cosine: Math.cos,
  area: (x: number) => 1 / (1 + x * x),
  metal: (x: number) => x + ((Math.sqrt(3) - 4) * x * x) / 2,
};
export type Chart = {
  curve: keyof typeof functions;
  x?: number;
  strips?: number;
  trapezoids?: boolean;
};
export function integrate(n: number, trapezoids: boolean) {
  const h = 2 / n;
  return Array.from({ length: n }, (_, i) => {
    const left = functions.area(i * h);
    return h * (trapezoids ? (left + functions.area((i + 1) * h)) / 2 : left);
  }).reduce((a, b) => a + b, 0);
}
export function iterate(f: (x: number) => number, x: number, epsilon: number) {
  let previous = x;
  for (let i = 1; i <= 10000; i++) {
    const value = f(previous);
    if (Math.abs(value - previous) <= epsilon) return { i, value, previous };
    previous = value;
  }
  throw new Error("Iteration limit exceeded");
}
export function euler(n: number) {
  let s = 0;
  for (let i = 1; i <= n; i++) s += 1 / (i * i);
  return Math.sqrt(6 * s);
}
